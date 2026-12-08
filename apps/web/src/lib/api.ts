const PRODUCTION_API_URL = 'https://ramchandrapur-ekota-club.onrender.com/api/v1';
const LOCAL_API_URL = 'http://localhost:5000/api/v1';

function resolveApiBaseUrl(): string {
  const envUrl = process.env.NEXT_PUBLIC_API_URL?.trim();
  const isBrowser = typeof window !== 'undefined';
  const isLocalHost =
    isBrowser &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

  if (envUrl) {
    // Never allow a public deployment to call localhost even if a local URL leaked into env vars.
    if (isBrowser && !isLocalHost && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i.test(envUrl)) {
      return PRODUCTION_API_URL;
    }
    return envUrl.replace(/\/+$/, '');
  }

  if (isBrowser) {
    return isLocalHost ? LOCAL_API_URL : PRODUCTION_API_URL;
  }

  return process.env.NODE_ENV === 'production' ? PRODUCTION_API_URL : LOCAL_API_URL;
}

export const API_BASE_URL = resolveApiBaseUrl();

export function apiUrl(path: string): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${API_BASE_URL}${normalizedPath}`;
}

interface ClientCacheEntry {
  data: unknown;
  expiresAt: number;
}

const clientCache = new Map<string, ClientCacheEntry>();
const inFlightGets = new Map<string, Promise<any>>();

/**
 * Deduplicates concurrent GET requests for the same endpoint and caches responses
 * briefly in-memory so sibling widgets on a page share a single network round-trip.
 */
export async function fetchApiJson<T = any>(path: string, ttlMs = 15000): Promise<T> {
  const url = apiUrl(path);
  const cached = clientCache.get(url);
  if (cached && Date.now() < cached.expiresAt) {
    return cached.data as T;
  }

  const existing = inFlightGets.get(url);
  if (existing) {
    return existing as Promise<T>;
  }

  const request = (async () => {
    try {
      const res = await fetch(url);
      const data = await res.json();
      if (res.ok) {
        clientCache.set(url, { data, expiresAt: Date.now() + ttlMs });
      }
      return data as T;
    } finally {
      inFlightGets.delete(url);
    }
  })();

  inFlightGets.set(url, request);
  return request;
}
