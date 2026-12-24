// The Packages list's two dropdowns, both sent to the API. Service stays
// disabled until a category is picked, then lists only that category's
// services; changing the category clears it.

import { useEffect, useState } from 'react';
import { Input } from 'reactstrap';
import type { FieldOption } from '../Common/CrudPage';
import { catalogApi } from '../../Services/catalog.api';

export interface PackageFilters {
  categoryId: string;
  serviceId: string;
}

interface Props {
  categories: FieldOption[];
  value: PackageFilters;
  onChange: (next: PackageFilters) => void;
}

const PackageFilterBar = ({ categories, value, onChange }: Props) => {
  const { categoryId, serviceId } = value;
  const [services, setServices] = useState<FieldOption[]>([]);

  useEffect(() => {
    if (!categoryId) return;
    let cancelled = false;
    void (async () => {
      // The API caps `limit` at 100.
      const result = await catalogApi.services.list({ categoryId, limit: 100 });
      if (cancelled || !result.ok) return;
      setServices(result.value.rows.map((s) => ({ value: s.id, label: s.name })));
    })();
    return () => {
      cancelled = true;
    };
  }, [categoryId]);

  const pickCategory = (next: string) => {
    // Emptied here so the last category's services never show under this one.
    setServices([]);
    onChange({ categoryId: next, serviceId: '' });
  };

  return (
    <>
      <Input
        type='select'
        bsSize='sm'
        className='hf-filter-control'
        aria-label='Filter by category'
        value={categoryId}
        onChange={(e) => pickCategory(e.target.value)}>
        <option value=''>All categories</option>
        {categories.map((c) => (
          <option key={c.value} value={c.value}>
            {c.label}
          </option>
        ))}
      </Input>
      <Input
        type='select'
        bsSize='sm'
        className='hf-filter-control'
        aria-label='Filter by service'
        value={serviceId}
        disabled={!categoryId}
        onChange={(e) => onChange({ categoryId, serviceId: e.target.value })}>
        <option value=''>All services</option>
        {services.map((s) => (
          <option key={s.value} value={s.value}>
            {s.label}
          </option>
        ))}
      </Input>
    </>
  );
};

export default PackageFilterBar;
