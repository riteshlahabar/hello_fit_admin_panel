// One screen shape for all six masters, built from Cuba's own markup.
//
// The table is Cuba's `HoverableRows` pattern (4.8.26 --
// src/Components/Tables/Reactstrap/BasicTable/HoverableRows.jsx): Card >
// CardHeader > div.table-responsive > Table hover className
// 'table-border-horizontal'. The dialog is Cuba's `ModalTag` pattern
// (src/Components/Application/BookMarks/ModalTag.jsx): a Modal with a
// div.modal-header, an H5.modal-title, a transparent btn-close, and the form
// in a ModalBody. Pagination uses reactstrap's Pagination, styled by Cuba's
// components/_pagination rules.
//
// Factored into one component rather than copied six times: the six masters
// differ only in their columns and their form fields, and six near-identical
// copies is where they start drifting apart.
//
// It now backs the Administration screens too (admin users, roles), which is
// why `rowActions` and `inactiveLabel` exist: those two have actions the API
// exposes as their own routes rather than as a PATCH of the row — a status
// change, a password reset, a permission set — and they page off
// `includeDeleted` rather than `includeInactive`. The screen's own `load`
// maps the flag; nothing in here knows which name the API used.

import { Fragment, useCallback, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import {
  Button,
  Card,
  CardHeader,
  Col,
  Container,
  DropdownItem,
  Form,
  FormGroup,
  Input,
  Label,
  Modal,
  ModalBody,
  Pagination,
  PaginationItem,
  PaginationLink,
  Row,
  Table,
} from 'reactstrap';
import { toast } from 'react-toastify';
import { Breadcrumbs, Btn, H3, H5 } from '../../AbstractElements';
import type { Listed, PageMeta } from '../../Services/masters.api';
import { dayInput } from '../../Services/date';
import FieldError from './FieldError';
import CheckListPicker from './Picker/CheckListPicker';
import IconPicker from './Picker/IconPicker';
import { RowMenu } from './RowMenu';
import type { FieldErrors, SaveError } from './fieldErrors';
import { useFieldErrors } from './useFieldErrors';

/** What a `select`, `multiselect`, `checkboxes` or `checklist` field offers. */
export interface FieldOption {
  value: string;
  label: string;
}

/** The dialog's current values, as the flat state the form holds. */
export type FormValues = Record<string, string | number | boolean>;

/** A field in the add/edit dialog. */
export interface FieldDef<T> {
  name: string;
  label: string;
  type?:
    | 'text'
    | 'number'
    | 'date'
    | 'checkbox'
    | 'checkboxes'
    | 'select'
    | 'multiselect'
    /** A dropdown of checkboxes with a search box, stored comma-joined. */
    | 'checklist'
    /** A dropdown grid of symbols. "No icon" is sent as an empty string. */
    | 'icon'
    | 'textarea'
    | 'email'
    | 'password';
  /**
   * Options for the types that offer a choice. A function is given
   * the dialog's current values, so one field can narrow another — the
   * package screen's Category narrowing its Services (client, 18 Nov 2026).
   *
   * The row being edited comes second (`undefined` when adding), so a field
   * can narrow on something the row carries but the form does not — the
   * trainer screen's Services, shown only for the categories that provider
   * chose at registration (client, 20 Nov 2026).
   */
  options?: FieldOption[] | ((form: FormValues, row?: T) => FieldOption[]);
  required?: boolean;
  /** `checklist` only: the message under the field when it is left empty. */
  requiredMessage?: string;
  /** `checklist` only: off while true, showing `placeholder` as the reason. */
  disabled?: (form: FormValues) => boolean;
  /** `checklist` only: other values that change along with this one. */
  alsoSet?: (before: FormValues, after: FormValues) => FormValues;
  placeholder?: string;
  help?: string;
  /** Hide the field when editing — e.g. a parent that must not be moved. */
  createOnly?: boolean;
  /**
   * A field the dialog needs but the API does not take. Left out of the body,
   * which matters: the API runs `forbidNonWhitelisted` and would 400 on it.
   */
  transient?: boolean;
  /**
   * Emptying it on an edit clears the stored value: its `defaultValue` is
   * sent, or null when it has none. Without this an emptied field is left out
   * of the body, so the old value stays.
   */
  clearable?: boolean;
  /** Refuses a value before it is sent; the message goes under the field. */
  validate?: (value: string, form: FormValues) => string | undefined;
  /** Full-width rather than Cuba's default half. */
  wide?: boolean;
  /** Initial value when adding. */
  defaultValue?: string | number | boolean;
  /** Pull the edit value out of the row when it is not a plain field. */
  readValue?: (row: T) => string | number | boolean | undefined;
}

export interface ColumnDef<T> {
  header: string;
  /**
   * `refresh` re-reads the current page — a cell that acts on its own route
   * (Trainers' Status switch) needs it, since nothing it writes is in the
   * row it was handed.
   */
  cell: (row: T, refresh: () => void) => ReactNode;
  /**
   * Share of the table for this column — a CSS width, normally a percentage.
   * `.hf-crud-table` is `table-layout: fixed`, which splits the width equally
   * between every column that gives no width of its own, so a screen whose
   * columns are *not* equally important sets them here (Packages: a wide Name
   * and Services next to eight narrow numbers). Percentages that overshoot
   * 100% are scaled back by the fixed-layout algorithm rather than overflowing
   * into a horizontal scrollbar, so they only need to be roughly right.
   */
  width?: string;
}

export interface CrudPageProps<T extends { id: string }> {
  title: string;
  /** Singular noun for the Add button and the dialog title. Spelled out
   * rather than derived — stripping a trailing s turns Cities into Citie. */
  singular: string;
  /** Breadcrumb trail under "Masters". */
  parent?: string;
  columns: ColumnDef<T>[];
  fields: FieldDef<T>[];
  /**
   * Reads one page. Keep it in `useCallback` over the screen's own filters: a
   * new function is a new list, so it is read again from page 1.
   */
  load: (query: {
    q?: string;
    page?: number;
    includeInactive?: boolean;
  }) => Promise<{ ok: true; value: Listed<T> } | { ok: false; message: string }>;
  /** Omitted where the API has no create route — see `canCreate`. */
  create?: (body: Record<string, unknown>) => Promise<{
    ok: boolean;
    error?: SaveError;
    /** Said instead of "… created", when there is more to say. */
    notice?: string;
  }>;
  /**
   * Omitted where the API has no update route — the Edit button goes with it.
   * Bookings is the case: PDF 6.6 gives the administrator status *actions*,
   * not a form over the booking's fields.
   */
  update?: (
    id: string,
    body: Record<string, unknown>,
  ) => Promise<{ ok: boolean; error?: SaveError }>;
  /**
   * Omitted where the API has no delete route, and on Customers, Trainers and
   * Bookings, whose delete shows its own dialog (`DeleteButton`).
   */
  remove?: (
    id: string,
  ) => Promise<{ ok: boolean; error?: { message: string } }>;
  /** Wording for the delete confirmation and the retire button. */
  deleteVerb?: string;
  /** Extra controls in the card header — a parent filter, for instance. */
  toolbar?: ReactNode;
  /** Bumped by a parent filter to force a reload. */
  reloadKey?: string | number;
  /** The parent filters' current value; a change goes back to page 1. */
  filterKey?: string;
  /** Masters with no isActive column hide the "show inactive" switch. */
  hasActiveFlag?: boolean;
  /** Wording for that switch — admin users show removed, not retired. */
  inactiveLabel?: string;
  /** Hide the search box where the endpoint has no `q` — the role list. */
  hasSearch?: boolean;
  /**
   * Hide the Add button. Customers and instructors both create their own
   * records — by OTP signup and by applying from the app — so there is no
   * create route to put behind it, and an Add button that cannot work is
   * worse than no button.
   */
  canCreate?: boolean;
  /** Hide the delete button per row — a built-in role cannot be deleted. */
  canDelete?: (row: T) => boolean;
  /**
   * Buttons rendered after Edit, for actions the API exposes as their own
   * route. `refresh` re-reads the current page once the action lands.
   */
  rowActions?: (row: T, refresh: () => void) => ReactNode;
  /**
   * The read-only panel, rendered **above Edit** (client, 20 Nov 2026: "give
   * view option above edit"). Its own slot rather than part of `rowActions`
   * because look-before-you-change is the first thing in the menu, and
   * `rowActions` sits under Edit.
   */
  rowView?: (row: T) => ReactNode;
  /** Width of the Actions column, when it holds more than one icon. */
  actionsWidth?: string;
  /** A row that takes no action at all — a deleted customer, for one. */
  rowLocked?: (row: T) => boolean;
}

type FormState = FormValues;

/** A field's options, which may be a function of the other fields and the row. */
const optionsOf = <T,>(
  f: FieldDef<T>,
  form: FormState,
  row?: T,
): FieldOption[] =>
  typeof f.options === 'function' ? f.options(form, row) : (f.options ?? []);

/** Comma-joined ids in the flat form state, as a list again. */
const picked = (value: string | number | boolean | undefined): string[] =>
  String(value ?? '').split(',').filter(Boolean);

function initialForm<T>(fields: FieldDef<T>[]): FormState {
  const state: FormState = {};
  for (const f of fields) {
    state[f.name] =
      f.defaultValue ?? (f.type === 'checkbox' ? false : '');
  }
  return state;
}

function formFromRow<T extends { id: string }>(
  fields: FieldDef<T>[],
  row: T,
): FormState {
  const state: FormState = {};
  for (const f of fields) {
    const raw = f.readValue
      ? f.readValue(row)
      : (row as unknown as Record<string, unknown>)[f.name];
    if (f.type === 'checkbox') state[f.name] = Boolean(raw);
    else if (raw === null || raw === undefined) state[f.name] = '';
    else if (f.type === 'date') state[f.name] = dayInput(String(raw));
    else state[f.name] = raw as string | number;
  }
  return state;
}

const CrudPage = <T extends { id: string }>({
  title,
  singular,
  parent = 'Masters',
  columns,
  fields,
  load,
  create,
  update,
  remove,
  deleteVerb = 'Retire',
  toolbar,
  reloadKey,
  filterKey,
  hasActiveFlag = true,
  inactiveLabel = 'Show retired',
  hasSearch = true,
  canCreate = true,
  canDelete,
  rowActions,
  rowView,
  actionsWidth = '72px',
  rowLocked,
}: CrudPageProps<T>) => {
  const [rows, setRows] = useState<T[]>([]);
  const [meta, setMeta] = useState<PageMeta>({
    page: 1,
    limit: 20,
    total: 0,
    pages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [q, setQ] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [includeInactive, setIncludeInactive] = useState(false);

  // Set while rendering, not in an effect: an effect would first fetch the
  // new filter at the old page.
  const [seenFilterKey, setSeenFilterKey] = useState(filterKey);
  if (filterKey !== seenFilterKey) {
    setSeenFilterKey(filterKey);
    setPage(1);
  }

  // A filter changed: its page 1, not the page the last list was on.
  const [seenLoad, setSeenLoad] = useState(() => load);
  if (load !== seenLoad) {
    setSeenLoad(() => load);
    setPage(1);
  }

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<T | null>(null);
  const [form, setForm] = useState<FormState>(() => initialForm(fields));
  const [saving, setSaving] = useState(false);
  const { errorOf, show, fail, reset } = useFieldErrors(fields, form);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    const result = await load({ q: search || undefined, page, includeInactive });
    if (result.ok) {
      // The last row of the last page is gone: show the page before it.
      if (result.value.rows.length === 0 && page > result.value.meta.pages) {
        setPage(Math.max(1, result.value.meta.pages));
        return;
      }
      setRows(result.value.rows);
      setMeta(result.value.meta);
    } else {
      setError(result.message);
      setRows([]);
    }
    setLoading(false);
  }, [load, search, page, includeInactive]);

  useEffect(() => {
    void refresh();
  }, [refresh, reloadKey]);

  const openAdd = () => {
    setEditing(null);
    setForm(initialForm(fields));
    reset();
    setOpen(true);
  };

  const openEdit = (row: T) => {
    setEditing(row);
    setForm(formFromRow(fields, row));
    reset();
    setOpen(true);
  };

  const toggle = () => setOpen((v) => !v);

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const found: FieldErrors = {};
    for (const f of fields) {
      if (editing && f.createOnly) continue;
      const message = f.validate?.(String(form[f.name] ?? ''), form);
      if (message) found[f.name] = message;
    }
    if (Object.keys(found).length) return show(found);

    setSaving(true);

    // Empty optional fields are omitted rather than sent as "" — the API's
    // ValidationPipe runs forbidNonWhitelisted and an empty string fails
    // @IsUUID / @IsDateString rather than reading as "not provided".
    const body: Record<string, unknown> = {};
    for (const f of fields) {
      if (editing && f.createOnly) continue;
      if (f.transient) continue;
      const value = form[f.name];
      if (f.type === 'checkbox') body[f.name] = Boolean(value);
      // A multi-select with nothing picked is a real instruction ("sold
      // nowhere"), so an empty value is sent rather than skipped.
      else if (
        f.type === 'multiselect' ||
        f.type === 'checkboxes' ||
        f.type === 'checklist' ||
        f.type === 'icon'
      )
        body[f.name] = value ?? '';
      else if (value === '' || value === undefined) {
        if (editing && f.clearable) body[f.name] = f.defaultValue ?? null;
      }
      else if (f.type === 'number') body[f.name] = Number(value);
      else body[f.name] = value;
    }

    // `create` is absent on the screens whose API has no create route, and
    // `canCreate` already hid the only button that opens the dialog that way.
    if ((!editing && !create) || (editing && !update)) {
      setSaving(false);
      return;
    }

    const result: Awaited<ReturnType<NonNullable<typeof create>>> = editing
      ? await update!(editing.id, body)
      : await create!(body);
    setSaving(false);

    if (result.ok) {
      toast.success(
        result.notice ?? `${singular} ${editing ? 'updated' : 'created'}`,
      );
      setOpen(false);
      void refresh();
    } else {
      fail(result.error);
    }
  };

  const onDelete = async (row: T) => {
    if (!remove) return;
    const label =
      (row as unknown as Record<string, unknown>).name ??
      (row as unknown as Record<string, unknown>).title ??
      (row as unknown as Record<string, unknown>).code ??
      'this row';
    if (!window.confirm(`${deleteVerb} ${String(label)}?`)) return;

    const result = await remove(row.id);
    if (result.ok) {
      toast.success(deleteVerb === 'Unmap' ? 'Unmapped' : `${deleteVerb}d`);
      void refresh();
    } else {
      // The API refuses with a reason — "3 service areas still point at this
      // city" — and that reason is the whole value of the message.
      toast.error(result.error?.message ?? 'Could not complete that');
    }
  };

  const onSearch = (event: React.FormEvent) => {
    event.preventDefault();
    setPage(1);
    setSearch(q);
  };

  return (
    <Fragment>
      <Breadcrumbs mainTitle={title} parent={parent} title={title} />
      <Container fluid={true}>
        <Row>
          <Col sm='12'>
            <Card>
              <CardHeader>
                <Row className='align-items-center'>
                  <Col md='3'>
                    <H3>{title}</H3>
                  </Col>
                  <Col md='9'>
                    <div className='d-flex flex-wrap gap-2 justify-content-md-end align-items-center'>
                      {toolbar}
                      {hasSearch ? (
                        <Form className='d-flex gap-2' onSubmit={onSearch}>
                          <Input
                            type='search'
                            className='hf-filter-control'
                            bsSize='sm'
                            placeholder='Search…'
                            value={q}
                            onChange={(e) => setQ(e.target.value)}
                          />
                          <Btn
                            attrBtn={{
                              color: 'light',
                              size: 'sm',
                              type: 'submit',
                            }}>
                            Search
                          </Btn>
                        </Form>
                      ) : null}
                      {hasActiveFlag ? (
                        <div className='form-check form-switch mb-0'>
                          <Input
                            type='checkbox'
                            className='form-check-input'
                            id='includeInactive'
                            checked={includeInactive}
                            onChange={(e) => {
                              setPage(1);
                              setIncludeInactive(e.target.checked);
                            }}
                          />
                          <Label
                            className='form-check-label mb-0'
                            for='includeInactive'>
                            {inactiveLabel}
                          </Label>
                        </div>
                      ) : null}
                      {canCreate ? (
                        <Btn
                          attrBtn={{
                            color: 'primary',
                            size: 'sm',
                            onClick: openAdd,
                          }}>
                          {`Add ${singular}`}
                        </Btn>
                      ) : null}
                    </div>
                  </Col>
                </Row>
              </CardHeader>

              <div className='table-responsive'>
                <Table hover={true} className='table-border-horizontal hf-crud-table'>
                  <thead>
                    <tr>
                      {columns.map((c) => (
                        <th
                          scope='col'
                          key={c.header}
                          style={c.width ? { width: c.width } : undefined}>
                          {c.header}
                        </th>
                      ))}
                      <th scope='col' style={{ width: actionsWidth }}>
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr>
                        <td colSpan={columns.length + 1}>Loading…</td>
                      </tr>
                    ) : error ? (
                      <tr>
                        <td colSpan={columns.length + 1} className='txt-danger'>
                          {error}
                        </td>
                      </tr>
                    ) : rows.length === 0 ? (
                      <tr>
                        <td colSpan={columns.length + 1}>
                          Nothing here yet.
                        </td>
                      </tr>
                    ) : (
                      rows.map((row) => (
                        <tr key={row.id}>
                          {columns.map((c) => (
                            <td key={c.header}>{c.cell(row, () => void refresh())}</td>
                          ))}
                          <td>
                            {/* One dots menu per row (client, 18 Nov 2026):
                                the actions columns had grown to four buttons
                                and 460px on some screens. The row's own
                                routes come in as `rowActions` and keep their
                                own buttons, so they sit in the menu as a
                                block rather than as DropdownItems —
                                `row-menu.scss` flattens those buttons so the
                                menu still reads as one list.

                                Vertical dots, not horizontal (client, 18 Nov
                                2026): the horizontal set reads as truncated
                                text. `MoreVertical` rather than the `⋮`
                                character, which renders at whatever weight
                                the fallback font has. */}
                            {/* A screen whose only action is View needs no
                                menu: Trainers is that case since 26-11-2026,
                                and a dots menu holding one item is a click
                                spent on nothing. */}
                            {rowLocked?.(row) ? (
                              '—'
                            ) : rowView &&
                            !update &&
                            !rowActions &&
                            !(remove && (!canDelete || canDelete(row))) ? (
                              rowView(row)
                            ) : (
                            <RowMenu
                              danger={
                                remove && (!canDelete || canDelete(row))
                                  ? {
                                      label: deleteVerb,
                                      onClick: () => void onDelete(row),
                                    }
                                  : undefined
                              }>
                              {rowView ? (
                                <div className='hf-row-menu-actions'>
                                  {rowView(row)}
                                </div>
                              ) : null}
                              {update ? (
                                <DropdownItem onClick={() => openEdit(row)}>
                                  Edit
                                </DropdownItem>
                              ) : null}
                              {rowActions ? (
                                <div className='hf-row-menu-actions'>
                                  {rowActions(row, () => void refresh())}
                                </div>
                              ) : null}
                            </RowMenu>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </Table>
              </div>

              {meta.pages > 1 ? (
                <div className='d-flex justify-content-between align-items-center hf-crud-foot'>
                  <span className='f-light'>
                    {meta.total} total · page {meta.page} of {meta.pages}
                  </span>
                  <Pagination className='mb-0'>
                    <PaginationItem disabled={meta.page <= 1}>
                      <PaginationLink
                        onClick={() => setPage((p) => Math.max(1, p - 1))}>
                        Previous
                      </PaginationLink>
                    </PaginationItem>
                    <PaginationItem disabled={meta.page >= meta.pages}>
                      <PaginationLink
                        onClick={() =>
                          setPage((p) => Math.min(meta.pages, p + 1))
                        }>
                        Next
                      </PaginationLink>
                    </PaginationItem>
                  </Pagination>
                </div>
              ) : null}
            </Card>
          </Col>
        </Row>
      </Container>

      {/* `hf-crud-dialog` caps the body's height and pins the buttons to its
          foot — the Package form is thirteen fields and ran off the bottom of
          a laptop screen (client, 19 Nov 2026). → styles/crud-dialog.scss */}
      <Modal
        className='fade show hf-crud-dialog'
        size='lg'
        isOpen={open}
        toggle={toggle}>
        <div className='modal-header'>
          <H5 attrH5={{ className: 'modal-title' }}>
            {editing ? `Edit ${singular}` : `Add ${singular}`}
          </H5>
          <Button
            color='transparent'
            className='btn-close float-end'
            onClick={toggle}
            type='button'
            aria-label='Close'
          />
        </div>
        <ModalBody>
          <Form className='needs-validation' onSubmit={onSubmit}>
            <div className='form-row row'>
              {fields
                .filter((f) => !(editing && f.createOnly))
                .map((f) => (
                  <FormGroup
                    className={f.wide ? 'col-md-12' : 'col-md-6'}
                    key={f.name}>
                    {f.type === 'checkbox' ? (
                      <div className='form-check form-switch mt-4'>
                        <Input
                          type='checkbox'
                          className='form-check-input'
                          id={f.name}
                          checked={Boolean(form[f.name])}
                          onChange={(e) =>
                            setForm((s) => ({
                              ...s,
                              [f.name]: e.target.checked,
                            }))
                          }
                        />
                        <Label className='form-check-label' for={f.name}>
                          {f.label}
                        </Label>
                      </div>
                    ) : (
                      <>
                        <Label for={f.name}>
                          {f.label}
                          {/* Not `.txt-danger` — Cuba defines that only in a
                              prebuilt stylesheet the panel does not compile,
                              so it resolves to nothing. → crud-dialog.scss */}
                          {f.required ? (
                            <span className='hf-required'> *</span>
                          ) : null}
                        </Label>
                        {f.type === 'checkboxes' ? (
                          // A row of checkboxes over a fixed, small set — the
                          // package's seven weekdays (client, 18 Nov 2026).
                          // Stored comma-joined like a multi-select, so the
                          // API client parses both the same way.
                          //
                          // `hf-check-grid` carries the layout *and* makes the
                          // boxes visible: Cuba's reset paints every plain
                          // checkbox transparent, so this field showed its
                          // labels and nothing to tick. → form-checks.scss
                          <div className='hf-check-grid'>
                            {optionsOf(f, form, editing ?? undefined).map((o) => {
                              const on = picked(form[f.name]).includes(o.value);
                              return (
                                <div
                                  className='form-check form-check-inline mb-0'
                                  key={o.value}>
                                  <Input
                                    type='checkbox'
                                    className='form-check-input'
                                    id={`${f.name}-${o.value}`}
                                    checked={on}
                                    onChange={() =>
                                      setForm((s) => {
                                        const next = picked(s[f.name]).filter(
                                          (v) => v !== o.value,
                                        );
                                        if (!on) next.push(o.value);
                                        // Option order, not click order: the
                                        // API reads 0..6 and so does a human.
                                        const ordered = optionsOf(f, s, editing ?? undefined)
                                          .map((opt) => opt.value)
                                          .filter((v) => next.includes(v));
                                        return {
                                          ...s,
                                          [f.name]: ordered.join(','),
                                        };
                                      })
                                    }
                                  />
                                  <Label
                                    className='form-check-label mb-0'
                                    for={`${f.name}-${o.value}`}>
                                    {o.label}
                                  </Label>
                                </div>
                              );
                            })}
                          </div>
                        ) : f.type === 'checklist' ? (
                          <CheckListPicker
                            id={f.name}
                            label={f.label}
                            required={f.required}
                            requiredMessage={f.requiredMessage}
                            disabled={f.disabled?.(form)}
                            disabledText={f.placeholder}
                            options={optionsOf(f, form, editing ?? undefined)}
                            value={picked(form[f.name])}
                            onChange={(next) =>
                              setForm((s) => {
                                const after = { ...s, [f.name]: next.join(',') };
                                return { ...after, ...f.alsoSet?.(s, after) };
                              })
                            }
                          />
                        ) : f.type === 'icon' ? (
                          <IconPicker
                            id={f.name}
                            label={f.label}
                            options={optionsOf(f, form, editing ?? undefined)}
                            value={String(form[f.name] ?? '')}
                            onChange={(next) =>
                              setForm((s) => ({ ...s, [f.name]: next }))
                            }
                          />
                        ) : f.type === 'multiselect' ? (
                          <Input
                            type='select'
                            multiple
                            id={f.name}
                            // Native `required` on a multi-select is "no
                            // option chosen", which is exactly the rule the
                            // Package dialog's Services needs (client, 19 Nov
                            // 2026) — and the API refuses an empty list too.
                            required={f.required}
                            invalid={Boolean(errorOf(f.name))}
                            // 108px shows five rows; 140 showed seven and was
                            // the tallest single thing in the dialog.
                            style={{ height: 'auto', minHeight: '108px' }}
                            value={picked(form[f.name])}
                            onChange={(e) => {
                              // reactstrap types every Input target as an
                              // HTMLInputElement, so the select has to be
                              // named for `selectedOptions` to exist.
                              const chosen = Array.from(
                                (e.target as unknown as HTMLSelectElement)
                                  .selectedOptions,
                                (option) => option.value,
                              );
                              // Stored comma-joined: FormState holds flat
                              // values, and the API client splits it back.
                              setForm((s) => ({
                                ...s,
                                [f.name]: chosen.join(','),
                              }));
                            }}>
                            {optionsOf(f, form, editing ?? undefined).map((o) => (
                              <option key={o.value} value={o.value}>
                                {o.label}
                              </option>
                            ))}
                          </Input>
                        ) : f.type === 'select' ? (
                          <Input
                            type='select'
                            id={f.name}
                            required={f.required}
                            invalid={Boolean(errorOf(f.name))}
                            value={String(form[f.name] ?? '')}
                            onChange={(e) =>
                              setForm((s) => ({
                                ...s,
                                [f.name]: e.target.value,
                              }))
                            }>
                            <option value=''>— select —</option>
                            {optionsOf(f, form, editing ?? undefined).map((o) => (
                              <option key={o.value} value={o.value}>
                                {o.label}
                              </option>
                            ))}
                          </Input>
                        ) : (
                          <Input
                            type={f.type === 'textarea' ? 'textarea' : f.type ?? 'text'}
                            id={f.name}
                            required={f.required}
                            invalid={Boolean(errorOf(f.name))}
                            placeholder={f.placeholder}
                            value={String(form[f.name] ?? '')}
                            onChange={(e) =>
                              setForm((s) => ({
                                ...s,
                                [f.name]: e.target.value,
                              }))
                            }
                          />
                        )}
                        <FieldError message={errorOf(f.name)} />
                        {f.help ? (
                          <span className='f-light f-12'>{f.help}</span>
                        ) : null}
                      </>
                    )}
                  </FormGroup>
                ))}
            </div>
            <div className='hf-dialog-actions'>
              <Btn
                attrBtn={{ color: 'primary', type: 'submit', disabled: saving }}>
                {saving ? 'Saving…' : 'Save'}
              </Btn>
              <Btn
                attrBtn={{
                  color: 'secondary',
                  className: 'm-l-5',
                  type: 'button',
                  onClick: toggle,
                }}>
                Cancel
              </Btn>
            </div>
          </Form>
        </ModalBody>
      </Modal>
    </Fragment>
  );
};

export default CrudPage;
