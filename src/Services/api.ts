// The real API client. This replaces Cuba's src/Services/fack.backend.js,
// which intercepts window.fetch and answers /users from a hard-coded array.
//
// Mirrors the contract the backend actually serves (hello_fit_backend):
//   - every success is { success: true, data, meta, message }
//     (common/interceptors/response-envelope.interceptor.ts)
//   - every failure is { success: false, error: { code, message, details? }, meta }
//     (common/filters/all-exceptions.filter.ts)
//   - admin routes want an `admin`-audience bearer; an app token on an
//     /admin/* route answers 401 TOKEN_INVALID, not 403, because the audience
//     guard runs before the permission guard.

import { BASE_URL, refreshOnce, tokenStore } from './session';
import type { TokenPair } from './session';

export { BASE_URL, refreshOnce, tokenStore };

export interface ApiMeta {
  [key: string]: unknown;
}

export interface ApiError {
  code: string;
  message: string;
  details?: unknown;
}

export type ApiResult<T> =
  | { ok: true; data: T; meta: ApiMeta | null; message: string | null }
  | { ok: false; error: ApiError; status: number };

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  body?: unknown;
  /**
   * A multipart body, for the one thing the panel uploads — the home banner
   * image. Mutually exclusive with `body`: the Content-Type header is left
   * unset so the browser writes its own boundary, which it cannot do if we
   * name the type ourselves.
   */
  form?: FormData;
  /** Set for the login call, which must not carry or rotate a token. */
  anonymous?: boolean;
  signal?: AbortSignal;
}

const failure = (status: number, code: string, message: string) => ({
  ok: false as const,
  status,
  error: { code, message },
});

const UNREACHABLE = failure(0, 'NETWORK_ERROR', 'Could not reach the server.');
const SESSION_OVER = failure(
  401,
  'SESSION_OVER',
  'Your session has ended. Please sign in again.',
);

async function send<T>(
  path: string,
  options: RequestOptions,
  isRetry = false,
): Promise<ApiResult<T>> {
  const headers: Record<string, string> = {};
  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  const access = options.anonymous ? null : tokenStore.access;
  if (!options.anonymous) {
    if (access) headers.Authorization = `Bearer ${access}`;
  }

  let response: Response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method: options.method ?? 'GET',
      headers,
      body:
        options.form ??
        (options.body === undefined ? undefined : JSON.stringify(options.body)),
      signal: options.signal,
    });
  } catch {
    return UNREACHABLE;
  }

  // 401 once -> rotate and replay. Twice -> the session is genuinely over.
  // Clearing the tokens is what sends the panel to the login screen: see
  // AuthProvider, which listens to the store.
  if (response.status === 401 && !options.anonymous) {
    if (isRetry) tokenStore.clear();
    else if (await refreshOnce(access)) return send<T>(path, options, true);
    return tokenStore.access ? UNREACHABLE : SESSION_OVER;
  }

  let body: unknown = null;
  const text = await response.text();
  if (text) {
    try {
      body = JSON.parse(text);
    } catch {
      body = null;
    }
  }

  if (!response.ok) {
    const envelope = body as
      | { error?: { code?: string; message?: string; details?: unknown } }
      | null;
    return {
      ok: false,
      status: response.status,
      error: {
        code: envelope?.error?.code ?? 'UNKNOWN',
        message: envelope?.error?.message ?? response.statusText,
        details: envelope?.error?.details,
      },
    };
  }

  const envelope = body as {
    data?: T;
    meta?: ApiMeta | null;
    message?: string | null;
  } | null;

  return {
    ok: true,
    data: envelope?.data as T,
    meta: envelope?.meta ?? null,
    message: envelope?.message ?? null,
  };
}

export const api = {
  get: <T>(path: string, signal?: AbortSignal) =>
    send<T>(path, { method: 'GET', signal }),
  post: <T>(path: string, body?: unknown, signal?: AbortSignal) =>
    send<T>(path, { method: 'POST', body, signal }),
  patch: <T>(path: string, body?: unknown, signal?: AbortSignal) =>
    send<T>(path, { method: 'PATCH', body, signal }),
  put: <T>(path: string, body?: unknown, signal?: AbortSignal) =>
    send<T>(path, { method: 'PUT', body, signal }),
  delete: <T>(path: string, body?: unknown, signal?: AbortSignal) =>
    send<T>(path, { method: 'DELETE', body, signal }),
  /** POST a file. Same bearer, same refresh-on-401, same envelope. */
  upload: <T>(path: string, form: FormData, signal?: AbortSignal) =>
    send<T>(path, { method: 'POST', form, signal }),

  /** POST /admin/auth/login — no bearer, no refresh-on-401. */
  adminLogin: (email: string, password: string) =>
    send<TokenPair>('/admin/auth/login', {
      method: 'POST',
      body: { email, password },
      anonymous: true,
    }),

  /** POST /admin/auth/logout — needs the admin bearer and the refresh token. */
  adminLogout: (refreshToken: string) =>
    send<null>('/admin/auth/logout', {
      method: 'POST',
      body: { refreshToken },
    }),
};

export type { TokenPair };
