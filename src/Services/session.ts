// The admin's token pair and its renewal. Split out of `api.ts`, which
// re-exports the names other files import from there.
//
// Refresh is single-flight: a burst of 401s from parallel table loads must
// produce one rotation, not one per request. The backend rotates refresh tokens
// and detects replay, so a second concurrent refresh would invalidate the
// first one's result and log the admin out.

// Relative by default so the dev server's /api proxy handles it and the
// browser stays same-origin -- the API has no CORS configured. Override with
// VITE_API_BASE_URL when the panel is served from a different origin than the
// API, which also requires the backend to allow it.
export const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1';

const ACCESS_KEY = 'hf_admin_access_token';
const REFRESH_KEY = 'hf_admin_refresh_token';

const listeners = new Set<() => void>();
const changed = () => listeners.forEach((listener) => listener());

export const tokenStore = {
  get access() {
    return localStorage.getItem(ACCESS_KEY);
  },
  get refresh() {
    return localStorage.getItem(REFRESH_KEY);
  },
  set(accessToken: string, refreshToken: string) {
    localStorage.setItem(ACCESS_KEY, accessToken);
    localStorage.setItem(REFRESH_KEY, refreshToken);
    changed();
  },
  clear() {
    localStorage.removeItem(ACCESS_KEY);
    localStorage.removeItem(REFRESH_KEY);
    changed();
  },
  /** Told on every renewal and when the session ends. Returns the unsubscribe. */
  subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  expiresIn: string;
}

/** What the API answers when the refresh token itself is no good. */
const REFUSED = [400, 401, 403];

/**
 * True when a usable access token is held afterwards. False with the tokens
 * cleared means the session is over; false with them still there means the
 * server could not be asked, which says nothing about the session.
 */
async function renew(failedAccess?: string | null): Promise<boolean> {
  // Already renewed: by another tab, or by a request that failed just before
  // this one. Spending the refresh token again would only waste a rotation.
  if (
    failedAccess !== undefined &&
    tokenStore.access &&
    tokenStore.access !== failedAccess
  ) {
    return true;
  }

  const refreshToken = tokenStore.refresh;
  if (!refreshToken) {
    tokenStore.clear();
    return false;
  }

  try {
    const response = await fetch(`${BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    });
    if (!response.ok) {
      if (REFUSED.includes(response.status)) tokenStore.clear();
      return false;
    }
    const body = await response.json();
    const pair = body?.data as TokenPair | undefined;
    if (!pair?.accessToken || !pair?.refreshToken) {
      tokenStore.clear();
      return false;
    }
    tokenStore.set(pair.accessToken, pair.refreshToken);
    return true;
  } catch {
    return false;
  }
}

/** The in-flight refresh, if any. Shared so concurrent 401s wait on one call. */
let refreshInFlight: Promise<boolean> | null = null;

/**
 * Renews the session once, however many requests ask. Pass the access token
 * the failed request carried. The lock covers the panel open in two tabs,
 * which share one refresh token; browsers offer it on https and localhost.
 */
export function refreshOnce(failedAccess?: string | null): Promise<boolean> {
  refreshInFlight ??= Promise.resolve(
    navigator.locks
      ? navigator.locks.request('hf-admin-refresh', () => renew(failedAccess))
      : renew(failedAccess),
  ).finally(() => {
    refreshInFlight = null;
  });
  return refreshInFlight;
}
