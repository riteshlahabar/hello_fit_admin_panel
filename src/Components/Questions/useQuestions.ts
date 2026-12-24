// The list's state: one server page -- stage, active, search, sort and page
// all go to the API -- and the two row writes that are not the dialog, delete
// and move.

import { useCallback, useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import type { PageMeta } from '../../Services/masters.api';
import {
  questionsApi,
  type Question,
  type QuestionQuery,
  type QuestionSort,
  type QuestionStage,
} from '../../Services/questions.api';

export type ActiveFilter = '' | 'active' | 'inactive';
export interface QuestionFilters {
  stage: QuestionStage | '';
  active: ActiveFilter;
  search: string;
}

const PAGE_SIZE = 25;

export function useQuestions() {
  const [filters, setFilters] = useState<QuestionFilters>({ stage: '', active: '', search: '' });
  const [sortBy, setSortBy] = useState<QuestionSort>('sortOrder');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<Question[]>([]);
  const [meta, setMeta] = useState<PageMeta>({ page: 1, limit: PAGE_SIZE, total: 0, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /** The filters as the API spells them -- the export reuses this. */
  const query: QuestionQuery = {
    stage: filters.stage || undefined,
    q: filters.search.trim() || undefined,
    isActive: filters.active === '' ? undefined : filters.active === 'active' ? 'true' : 'false',
    sortBy,
    sortDir,
  };
  const queryKey = JSON.stringify(query);

  const refresh = useCallback(async () => {
    setLoading(true);
    const result = await questionsApi.list({ ...JSON.parse(queryKey), page, limit: PAGE_SIZE });
    if (result.ok) {
      // The last row of the last page is gone: show the page before it.
      if (result.value.rows.length === 0 && page > result.value.meta.pages) {
        setPage(Math.max(1, result.value.meta.pages));
        return;
      }
      setRows(result.value.rows);
      setMeta(result.value.meta);
      setError(null);
    } else {
      setRows([]);
      setError(result.message);
    }
    setLoading(false);
  }, [queryKey, page]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const changeFilters = (next: QuestionFilters) => {
    setPage(1);
    setFilters(next);
  };

  const sort = (column: QuestionSort) => {
    if (column === sortBy) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else {
      setSortBy(column);
      setSortDir('asc');
    }
    setPage(1);
  };

  /** Swap with the neighbour in the row's own stage -- the API orders per stage. */
  const move = async (row: Question, delta: -1 | 1) => {
    const all = await questionsApi.list({ stage: row.stage, sortBy: 'sortOrder', sortDir: 'asc', limit: 100 });
    if (!all.ok) return void toast.error(all.message);
    const ids = all.value.rows.map((r) => r.id);
    const at = ids.indexOf(row.id);
    const to = at + delta;
    if (at < 0 || to < 0 || to >= ids.length) return;
    [ids[at], ids[to]] = [ids[to], ids[at]];
    const result = await questionsApi.reorder(ids);
    if (!result.ok) return void toast.error(result.error.message);
    toast.success(delta < 0 ? 'Moved up' : 'Moved down');
    void refresh();
  };

  const remove = async (row: Question): Promise<boolean> => {
    const result = await questionsApi.remove(row.id);
    if (!result.ok) {
      toast.error(result.error.message);
      return false;
    }
    toast.success('Question deleted');
    void refresh();
    return true;
  };

  return {
    filters, changeFilters, sortBy, sortDir, sort, page, setPage,
    rows, meta, query, loading, error, refresh, move, remove,
    /** Move up/down only make sense while the table shows the real order. */
    canMove: sortBy === 'sortOrder' && sortDir === 'asc',
  };
}
