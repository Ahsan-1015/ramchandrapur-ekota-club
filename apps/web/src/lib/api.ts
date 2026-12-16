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
const SNAPSHOT_CACHE_PREFIX = 'rec_api_snapshot:';
const SNAPSHOT_TTL_MS = 24 * 60 * 60 * 1000;
const REQUEST_TIMEOUT_MS = 45000;
const RETRY_STATUSES = new Set([502, 503, 504]);

function readStorageCache<T>(storage: 'sessionStorage' | 'localStorage', key: string): T | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window[storage].getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ClientCacheEntry;
    if (Date.now() < parsed.expiresAt) {
      return parsed.data as T;
    }
    window[storage].removeItem(key);
  } catch {
    // Ignore storage access or JSON errors
  }
  return null;
}

function writeStorageCache(
  storage: 'sessionStorage' | 'localStorage',
  key: string,
  data: unknown,
  ttlMs: number,
) {
  if (typeof window === 'undefined') return;
  try {
    window[storage].setItem(key, JSON.stringify({ data, expiresAt: Date.now() + ttlMs }));
  } catch {
    // Ignore quota or storage errors
  }
}

export function getCachedApiSnapshot<T = any>(path: string): T | null {
  const url = apiUrl(path);
  const mem = clientCache.get(url);
  if (mem) return mem.data as T;
  return (
    readStorageCache<T>('sessionStorage', `${SESSION_CACHE_PREFIX}${url}`) ??
    readStorageCache<T>('localStorage', `${SNAPSHOT_CACHE_PREFIX}${url}`)
  );
}

async function fetchJsonWithRetry<T>(url: string, retries = 2): Promise<{ ok: boolean; data: T }> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    try {
      const res = await fetch(url, { signal: controller.signal });
      clearTimeout(timer);
      if (RETRY_STATUSES.has(res.status) && attempt < retries) {
        await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)));
        continue;
      }
      const data = (await res.json()) as T;
      return { ok: res.ok, data };
    } catch (err) {
      clearTimeout(timer);
      lastError = err;
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)));
        continue;
      }
    }
  }
  throw lastError;
}

/**
 * Deduplicates concurrent GET requests, retries transient cold-start failures,
 * caches responses in memory + sessionStorage, and falls back to last-known-good snapshots.
 */
export async function fetchApiJson<T = any>(path: string, ttlMs = 60000): Promise<T> {
  const url = apiUrl(path);
  const cached = clientCache.get(url);
  if (cached && Date.now() < cached.expiresAt) {
    return cached.data as T;
  }

  const sessionCached = readStorageCache<T>('sessionStorage', `${SESSION_CACHE_PREFIX}${url}`);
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
      const { ok, data } = await fetchJsonWithRetry<T>(url);
      if (ok) {
        clientCache.set(url, { data, expiresAt: Date.now() + ttlMs });
        writeStorageCache('sessionStorage', `${SESSION_CACHE_PREFIX}${url}`, data, ttlMs);
        writeStorageCache('localStorage', `${SNAPSHOT_CACHE_PREFIX}${url}`, data, SNAPSHOT_TTL_MS);
      }
      return data;
    } catch (err) {
      const snapshot = readStorageCache<T>('localStorage', `${SNAPSHOT_CACHE_PREFIX}${url}`);
      if (snapshot !== null) {
        return snapshot;
      }
      throw err;
    } finally {
      inFlightGets.delete(url);
    }
  })();

  inFlightGets.set(url, request);
  return request;
}
