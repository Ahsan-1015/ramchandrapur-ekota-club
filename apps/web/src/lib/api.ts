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

export function isSafeExternalUrl(url?: string | null): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  return trimmed.startsWith('https://') || (trimmed.startsWith('/') && !trimmed.startsWith('//'));
}

interface ClientCacheEntry {
  data: unknown;
  expiresAt: number;
}

const clientCache = new Map<string, ClientCacheEntry>();
const inFlightGets = new Map<string, Promise<any>>();
const SESSION_CACHE_PREFIX = 'rec_api_cache:';

function readSessionCache<T>(url: string): T | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(`${SESSION_CACHE_PREFIX}${url}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ClientCacheEntry;
    if (Date.now() < parsed.expiresAt) {
      return parsed.data as T;
    }
    window.sessionStorage.removeItem(`${SESSION_CACHE_PREFIX}${url}`);
  } catch {
    // Ignore storage access or JSON errors
  }
  return null;
}

function writeSessionCache(url: string, data: unknown, ttlMs: number) {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(
      `${SESSION_CACHE_PREFIX}${url}`,
      JSON.stringify({ data, expiresAt: Date.now() + ttlMs }),
    );
  } catch {
    // Ignore quota or storage errors
  }
}

/**
 * Deduplicates concurrent GET requests for the same endpoint and caches responses
 * briefly in-memory and sessionStorage so navigation and sibling widgets share round-trips.
 */
export async function fetchApiJson<T = any>(path: string, ttlMs = 30000): Promise<T> {
  const url = apiUrl(path);
  const cached = clientCache.get(url);
  if (cached && Date.now() < cached.expiresAt) {
    return cached.data as T;
  }

  const sessionCached = readSessionCache<T>(url);
  if (sessionCached !== null) {
    clientCache.set(url, { data: sessionCached, expiresAt: Date.now() + ttlMs });
    return sessionCached;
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
        writeSessionCache(url, data, ttlMs);
      }
      return data as T;
    } finally {
      inFlightGets.delete(url);
    }
  })();

  inFlightGets.set(url, request);
  return request;
}
