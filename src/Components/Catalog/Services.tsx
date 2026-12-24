// Provider services (PDF 6.5) — /admin/catalog/services on the API.
//
// The row actions are Edit and Delete only. The client asked for **Add
// Service** on 18 Nov 2026, past 4.5, which gives the provider its own
// services. **Delete** is hard, and refused by the API while a booking,
// session, trainer link or commission rule points at the service. The Hide /
// Show row action was removed on the client's word (24-12-2026); visibility is
// the "Visible to customers" field of the Add / Edit dialog.

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Input } from 'reactstrap';
import StatusBadge from '../Common/StatusBadge';
import CrudPage from '../Common/CrudPage';
import type { ColumnDef } from '../Common/CrudPage';
import {
  catalogApi,
  fetchCategoryOptions,
  type CatalogService,
} from '../../Services/catalog.api';
import { serviceFields } from './service.fields';

const columns: ColumnDef<CatalogService>[] = [
  {
    header: 'Service',
    cell: (r) => (
      <div>
        <div>{r.name}</div>
        <span className='f-light f-12'>{r.slug}</span>
      </div>
    ),
  },
  {
    header: 'Category',
    cell: (r) => (
      <div>
        <div>{r.category?.name ?? '—'}</div>
        {/* An active service inside an inactive category is invisible to
            customers anyway; saying so here saves a support ticket. */}
        {r.category && !r.category.isActive ? (
          <span className='f-light f-12'>category inactive</span>
        ) : null}
      </div>
    ),
  },
  { header: 'Duration', cell: (r) => `${r.durationMin} min` },
  { header: 'Price', cell: (r) => `₹${Number(r.basePrice).toFixed(2)}` },
  { header: 'Commission', cell: (r) => `${Number(r.commissionPct).toFixed(2)}%` },
  { header: 'Bookings', cell: (r) => r._count?.bookings ?? 0 },
  {
    header: 'Visibility',
    cell: (r) => (
      <StatusBadge tone={r.isActive ? 'light-success' : 'light-secondary'}>
        {r.isActive ? 'Visible' : 'Hidden'}
      </StatusBadge>
    ),
  },
];

const Services = () => {
  const [categories, setCategories] = useState<
    { value: string; label: string }[]
  >([]);
  const [categoryId, setCategoryId] = useState('');

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const options = await fetchCategoryOptions();
      if (!cancelled) setCategories(options);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const load = useCallback(
    (query: { q?: string; page?: number; includeInactive?: boolean }) =>
      catalogApi.services.list({
        ...query,
        ...(categoryId ? { categoryId } : {}),
      }),
    [categoryId],
  );

  // The dialog's category dropdown is the same live list as the filter's.
  const fields = useMemo(() => serviceFields(categories), [categories]);

  return (
    <CrudPage<CatalogService>
      title='Services'
      singular='Service'
      parent='Catalog'
      columns={columns}
      fields={fields}
      load={load}
      create={catalogApi.services.create}
      update={catalogApi.services.update}
      remove={catalogApi.services.remove}
      deleteVerb='Delete'
      inactiveLabel='Show hidden'
      toolbar={
        <Input
          type='select'
          bsSize='sm'
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          className='hf-filter-control'
          aria-label='Filter by category'>
          <option value=''>Any category</option>
          {categories.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </Input>
      }
    />
  );
};

export default Services;
