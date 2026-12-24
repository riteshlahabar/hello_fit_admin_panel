// The Add / Edit Package dialog's fields, kept out of `Packages.tsx` so
// neither file grows past the project's 200-line limit.
//
// Shape agreed before building (standing rule): Name, Icon, Category,
// Services, Sessions, Persons, Free sessions, Validity, Percent adjust,
// Sort order, Allowed weekdays, Fixed trainer, Active.
//
// **Services and Persons both landed 18 Nov 2026** (client): a package names
// the services it is sold on and carries its own head count, which is what
// replaced Group Slabs. → state/pricing-rules.md
//
// **Category is a filter, not a field** (client, 18 Nov 2026): it picks the
// Services list and is `transient`, so it never reaches the API — which runs
// `forbidNonWhitelisted` and would refuse it. Weekdays are seven checkboxes.
// Both are searchable checkbox dropdowns, several of each (client, 24-12-2026).
// → package.catalogue.ts
//
// **Both are compulsory and the Services list is empty until a category is
// picked** (client, 19 Nov 2026). Compulsory on the API too: `serviceIds` is
// required with at least one id on create. → admin-package.dto.ts
//
// **Help text dropped from Icon, Category, Sessions, Persons and Free
// sessions** (client, 19 Nov 2026): the labels say it, and five extra lines
// were a third of the dialog's height. The two that remain each carry a
// rule the label cannot — what the sign means, and what no weekday ticked means.

import type { FieldDef, FieldOption } from '../Common/CrudPage';
import type { Package } from '../../Services/pricing.api';
import {
  categoryOptions,
  dropUntickedServices,
  linkedCategoryIds,
  linkedServiceIds,
  serviceOptions,
} from './package.catalogue';
import type { PackageCatalogue } from './package.catalogue';
import { iconOptions } from './package.icons';

const WEEKDAYS: FieldOption[] = [
  { value: '0', label: 'Sun' },
  { value: '1', label: 'Mon' },
  { value: '2', label: 'Tue' },
  { value: '3', label: 'Wed' },
  { value: '4', label: 'Thu' },
  { value: '5', label: 'Fri' },
  { value: '6', label: 'Sat' },
];

/**
 * Categories and services are loaded by the screen and passed in, so both
 * lists are the live catalogue rather than a second copy of it.
 */
export function packageFields(
  catalogue: PackageCatalogue,
): FieldDef<Package>[] {
  return [
    { name: 'name', label: 'Name', required: true },
    {
      // Decoration on the website card, as Membership Plans carried. Empty
      // clears it and the card falls back to its own mark.
      name: 'icon',
      label: 'Icon / symbol',
      type: 'icon',
      options: (_form, row) => iconOptions(row?.icon),
      readValue: (row) => row.icon ?? '',
    },
    {
      name: 'categoryFilter',
      label: 'Category',
      type: 'checklist',
      options: (_form, row) => categoryOptions(catalogue, row),
      transient: true,
      required: true,
      requiredMessage: 'Please pick at least one category.',
      alsoSet: (before, after) =>
        dropUntickedServices(catalogue, before, after),
      // Transient, so an edit has nothing stored to read back: every category
      // the row's services belong to.
      readValue: (row) => linkedCategoryIds(catalogue, row).join(','),
    },
    {
      name: 'serviceIds',
      label: 'Services',
      type: 'checklist',
      required: true,
      requiredMessage: 'Please pick at least one service.',
      placeholder: '— pick a category first —',
      // Empty until a category is picked (client, 19 Nov 2026). Showing the
      // whole catalogue up front made the Category field pointless and the
      // list too long to read.
      options: (form, row) => serviceOptions(catalogue, form, row),
      disabled: (form) => !form.categoryFilter,
      readValue: (row) => linkedServiceIds(catalogue, row).join(','),
    },
    {
      name: 'sessionCount',
      label: 'Sessions',
      type: 'number',
      required: true,
      defaultValue: 1,
    },
    {
      name: 'persons',
      label: 'Persons per session',
      type: 'number',
      required: true,
      defaultValue: 1,
    },
    {
      name: 'freeSessionCount',
      label: 'Free sessions',
      type: 'number',
      defaultValue: 0,
      clearable: true,
    },
    {
      name: 'validityDays',
      label: 'Validity (days)',
      type: 'number',
      required: true,
      defaultValue: 30,
    },
    {
      name: 'percentAdjust',
      label: 'Percent adjust',
      type: 'number',
      defaultValue: 0,
      clearable: true,
      help: 'Signed, applied to rate x persons x sessions. +20 is the trial markup, -20 a group discount.',
    },
    // Paired with Percent adjust on one row (client, 19 Nov 2026): two plain
    // numbers, and Percent was sitting alone next to the full-width weekdays.
    {
      name: 'sortOrder',
      label: 'Sort order',
      type: 'number',
      defaultValue: 0,
      clearable: true,
    },
    {
      name: 'allowedWeekdays',
      label: 'Allowed weekdays',
      type: 'checkboxes',
      options: WEEKDAYS,
      wide: true,
      help: 'Tick none for any weekday.',
      readValue: (row) => row.allowedWeekdays.join(','),
    },
    {
      name: 'fixedInstructorAllowed',
      label: 'Fixed trainer allowed',
      type: 'checkbox',
      defaultValue: true,
    },
    {
      // Status moves through its own audited route once the row exists, so the
      // checkbox is only offered while creating.
      name: 'isActive',
      label: 'Active',
      type: 'checkbox',
      defaultValue: true,
      createOnly: true,
    },
  ];
}
