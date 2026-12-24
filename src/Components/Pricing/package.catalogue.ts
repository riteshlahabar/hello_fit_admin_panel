// What the Package dialog's Category and Services dropdowns offer.
//
// A PATCH replaces a package's whole service list, so nothing here may lose a
// link the admin did not untick. A hidden service is therefore offered on the
// packages already sold on it, marked "(hidden)", and nowhere else.

import { useEffect, useState } from 'react';
import type { FieldOption, FormValues } from '../Common/CrudPage';
import type { Package } from '../../Services/pricing.api';
import {
  fetchAllServices,
  fetchCategoryOptions,
} from '../../Services/catalog.api';
import type { CatalogService } from '../../Services/catalog.api';

export interface PackageCatalogue {
  categories: FieldOption[];
  /** Hidden ones included; null when the list could not be read. */
  services: CatalogService[] | null;
}

async function fetchCatalogue(): Promise<PackageCatalogue> {
  const [categories, services] = await Promise.all([
    fetchCategoryOptions(),
    fetchAllServices(),
  ]);
  return { categories, services };
}

/** `ready` lets the screen hold its rows until Edit has lists to open with. */
export function usePackageCatalogue() {
  const [ready] = useState(fetchCatalogue);
  const [catalogue, setCatalogue] = useState<PackageCatalogue>({
    categories: [],
    services: null,
  });

  useEffect(() => {
    let cancelled = false;
    void ready.then((loaded) => {
      if (!cancelled) setCatalogue(loaded);
    });
    return () => {
      cancelled = true;
    };
  }, [ready]);

  return { catalogue, ready };
}

const split = (value: FormValues[string] | undefined) =>
  String(value ?? '').split(',').filter(Boolean);

/** The services a package is sold on, as the catalogue knows them. */
function linkedServices({ services }: PackageCatalogue, row?: Package) {
  const ids = new Set((row?.services ?? []).map((s) => s.id));
  return (services ?? []).filter((s) => ids.has(s.id));
}

/**
 * The ids an edit opens with. One missing from the full list is a deleted
 * service: the API refuses the whole save over it, so it is left out. When the
 * list could not be read there is no telling, so every id stays.
 */
export function linkedServiceIds(catalogue: PackageCatalogue, row: Package) {
  const ids = (row.services ?? []).map((s) => s.id);
  if (!catalogue.services) return ids;
  const known = new Set(catalogue.services.map((s) => s.id));
  return ids.filter((id) => known.has(id));
}

export function linkedCategoryIds(catalogue: PackageCatalogue, row: Package) {
  return [
    ...new Set(linkedServices(catalogue, row).map((s) => s.categoryId)),
  ];
}

/** Active categories, plus any hidden one this package is already sold in. */
export function categoryOptions(catalogue: PackageCatalogue, row?: Package) {
  const options = [...catalogue.categories];
  for (const s of linkedServices(catalogue, row)) {
    if (options.some((o) => o.value === s.categoryId)) continue;
    options.push({
      value: s.categoryId,
      label: `${s.category?.name ?? 'Category'} (hidden)`,
    });
  }
  return options;
}

/** The ticked categories' services. */
export function serviceOptions(
  catalogue: PackageCatalogue,
  form: FormValues,
  row?: Package,
): FieldOption[] {
  const ticked = split(form.categoryFilter);
  const linked = linkedServices(catalogue, row);
  return (catalogue.services ?? [])
    .filter((s) => ticked.includes(s.categoryId))
    .filter((s) => s.isActive || linked.includes(s))
    .map((s) => ({
      value: s.id,
      label: s.isActive ? s.name : `${s.name} (hidden)`,
    }));
}

/** Unticking a category unticks its services, and no others. */
export function dropUntickedServices(
  { services }: PackageCatalogue,
  before: FormValues,
  after: FormValues,
): FormValues {
  const still = split(after.categoryFilter);
  const gone = split(before.categoryFilter).filter((id) => !still.includes(id));
  const dropped = new Set(
    (services ?? []).filter((s) => gone.includes(s.categoryId)).map((s) => s.id),
  );
  return {
    serviceIds: split(after.serviceIds)
      .filter((id) => !dropped.has(id))
      .join(','),
  };
}
