// File transfer for list screens: export as a file download, import as a
// multipart upload. Generic -- any list hands in its own URLs.
//
// Download cannot go through `api.get`: that reads the body as JSON text.
// This fetches the bytes with the same admin bearer and the same single-flight
// refresh-on-401 (`refreshOnce`, shared, so a burst still rotates once).
//
// Written to the contract agreed 10-12-2026 for the shared backend helper
// (`GET <list>/export?format=csv|xlsx|xls` + the list's filters, `POST
// <list>/import` multipart `file`, per-row errors with row number + field),
// before that helper existed. Re-check `parseImport` against it.

import { api, BASE_URL, refreshOnce, tokenStore } from './api';
import { ddMmYyyy } from './date';

export type ExportFormat = 'csv' | 'xlsx' | 'xls';
export const EXPORT_FORMATS: ExportFormat[] = ['csv', 'xlsx', 'xls'];
export const IMPORT_ACCEPT = '.csv,.xlsx,.xls';

export interface ImportRowError {
  row: number;
  field?: string;
  message: string;
}

export interface ImportOutcome {
  ok: boolean;
  /** Rows written, when the API says. */
  count?: number;
  errors: ImportRowError[];
  message: string;
}

async function fetchBlob(path: string, retry = false): Promise<Response | null> {
  const headers: Record<string, string> = {};
  const access = tokenStore.access;
  if (access) headers.Authorization = `Bearer ${access}`;
  try {
    const res = await fetch(`${BASE_URL}${path}`, { headers });
    if (res.status === 401 && !retry && (await refreshOnce(access))) return fetchBlob(path, true);
    if (res.status === 401 && retry) tokenStore.clear();
    return res;
  } catch {
    return null;
  }
}

/** `filename="x.csv"` out of Content-Disposition, else a dated fallback. */
function fileName(res: Response, base: string, format: ExportFormat): string {
  const header = res.headers.get('Content-Disposition') ?? '';
  const match = /filename\*?=(?:UTF-8'')?"?([^";]+)"?/i.exec(header);
  if (match) return decodeURIComponent(match[1]);
  return `${base}-${ddMmYyyy(new Date())}.${format}`;
}

/** Download the export. Resolves to an error message, or `null` on success. */
export async function downloadExport(
  path: string,
  base: string,
  format: ExportFormat,
): Promise<string | null> {
  const res = await fetchBlob(path);
  if (!res) return 'Could not reach the server.';
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    return body?.error?.message ?? res.statusText ?? 'Export failed';
  }
  const url = URL.createObjectURL(await res.blob());
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName(res, base, format);
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  return null;
}

/** Per-row errors from either a 200 body or a 400's `details`. */
function rowErrors(source: unknown): ImportRowError[] {
  const list = Array.isArray(source)
    ? source
    : Array.isArray((source as { errors?: unknown })?.errors)
      ? (source as { errors: unknown[] }).errors
      : [];
  return list
    .filter((e): e is Record<string, unknown> => Boolean(e) && typeof e === 'object')
    .map((e) => ({
      row: Number(e.row ?? 0),
      field: e.field === undefined ? undefined : String(e.field),
      message: String(e.message ?? ''),
    }));
}

export async function uploadImport(path: string, file: File): Promise<ImportOutcome> {
  const form = new FormData();
  form.append('file', file);
  const res = await api.upload<Record<string, unknown>>(path, form);
  if (!res.ok) {
    return { ok: false, errors: rowErrors(res.error.details), message: res.error.message };
  }
  const data = res.data ?? {};
  const errors = rowErrors(data);
  const n = data.imported ?? data.created ?? data.count;
  return {
    ok: errors.length === 0,
    count: typeof n === 'number' ? n : undefined,
    errors,
    message: res.message ?? 'Import finished',
  };
}
