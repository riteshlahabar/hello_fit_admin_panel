// The list's state: one server page -- status, search, sort and page all go to
// the API -- and the two row writes that are not the dialog, the
// Active/Inactive switch and delete.

import { useCallback, useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import type { PageMeta } from '../../Services/masters.api';
import {
  trainingQuestionsApi,
  type TrainingQuestion,
  type TrainingQuestionQuery,
  type TrainingSort,
} from '../../Services/trainingQuestions.api';

export interface TrainingFilters {
  active: '' | 'active' | 'inactive';
  search: string;
}

const PAGE_SIZE = 25;

export function useTrainingQuestions() {
  const [filters, setFilters] = useState<TrainingFilters>({ active: '', search: '' });
  const [sortBy, setSortBy] = useState<TrainingSort>('sortOrder');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<TrainingQuestion[]>([]);
  const [meta, setMeta] = useState<PageMeta>({ page: 1, limit: PAGE_SIZE, total: 0, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /** The filters as the API spells them -- the export reuses this. */
  const query: TrainingQuestionQuery = {
    q: filters.search.trim() || undefined,
    isActive: filters.active === '' ? undefined : filters.active === 'active' ? 'true' : 'false',
    sortBy,
    sortDir,
  };
  const queryKey = JSON.stringify(query);

  const refresh = useCallback(async () => {
    setLoading(true);
    const result = await trainingQuestionsApi.list({ ...JSON.parse(queryKey), page, limit: PAGE_SIZE });
    if (result.ok) {
      setRows(result.value.rows);
      setMeta(result.value.meta);
      setError(null);
      // The last row of the last page was deleted: step back to a real page.
      if (page > result.value.meta.pages) setPage(result.value.meta.pages);
    } else {
      setRows([]);
      setError(result.message);
    }
    setLoading(false);
  }, [queryKey, page]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const changeFilters = (next: TrainingFilters) => {
    setPage(1);
    setFilters(next);
  };

  const sort = (column: TrainingSort) => {
    if (column === sortBy) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else {
      setSortBy(column);
      setSortDir('asc');
    }
    setPage(1);
  };

  const toggleActive = async (row: TrainingQuestion) => {
    const result = await trainingQuestionsApi.update(row.id, {
      question: row.question,
      correctAnswer: row.correctAnswer,
      sortOrder: row.sortOrder,
      isActive: !row.isActive,
    });
    if (!result.ok) return void toast.error(result.error.message);
    toast.success(row.isActive ? 'Question is now inactive' : 'Question is now active');
    void refresh();
  };

  const remove = async (row: TrainingQuestion): Promise<boolean> => {
    const result = await trainingQuestionsApi.remove(row.id);
    if (!result.ok) {
      toast.error(result.error.message);
      return false;
    }
    toast.success('Question deleted');
    void refresh();
    return true;
  };

  return {
    filters, changeFilters, sortBy, sortDir, sort, setPage,
    rows, meta, query, loading, error, refresh, toggleActive, remove,
  };
}
