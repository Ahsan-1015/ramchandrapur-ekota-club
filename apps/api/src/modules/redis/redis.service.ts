import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis, { RedisOptions } from 'ioredis';

interface MemoryCacheEntry {
  serialized: string;
  expiresAt: number;
}

const MAX_MEMORY_CACHE_ENTRIES = 500;

@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RedisService.name);
  private client: Redis | null = null;
  private ready = false;
  private hasLoggedDisconnect = false;
  private readonly inFlight = new Map<string, Promise<unknown>>();
  private readonly memoryCache = new Map<string, MemoryCacheEntry>();

  constructor(private readonly configService: ConfigService) {}

  async onModuleInit() {
    const redisUrl = this.configService.get<string>('REDIS_URL')?.trim();
    const redisHost = this.configService.get<string>('REDIS_HOST')?.trim();
    const nodeEnv = this.configService.get<string>('NODE_ENV');

    // In production, skip connecting to localhost unless Redis is explicitly configured.
    if (nodeEnv === 'production' && !redisUrl && !redisHost) {
      this.logger.warn('Redis is not configured; using in-memory L1 cache fallback.');
      return;
    }

    const baseOptions: RedisOptions = {
      lazyConnect: true,
      enableOfflineQueue: false,
      maxRetriesPerRequest: 1,
      connectTimeout: 2000,
      retryStrategy: (times) => Math.min(times * 2000, 30000),
    };

    if (redisUrl) {
      this.client = new Redis(redisUrl, {
        ...baseOptions,
        ...(redisUrl.startsWith('rediss://') ? { tls: {} } : {}),
      });
    } else {
      const port = Number(this.configService.get<string>('REDIS_PORT') || 6379);
      const password = this.configService.get<string>('REDIS_PASSWORD')?.trim() || undefined;
      const useTls = this.configService.get<string>('REDIS_TLS') === 'true';

      this.client = new Redis({
        ...baseOptions,
        host: redisHost || 'localhost',
        port: Number.isNaN(port) ? 6379 : port,
        password,
        ...(useTls ? { tls: {} } : {}),
      });
    }

    this.client.on('ready', () => {
      this.ready = true;
      this.hasLoggedDisconnect = false;
      this.logger.log('Redis connected and ready for caching.');
    });

    this.client.on('close', () => {
      this.ready = false;
    });

    this.client.on('end', () => {
      this.ready = false;
    });

    this.client.on('error', (err) => {
      this.ready = false;
      if (!this.hasLoggedDisconnect) {
        this.hasLoggedDisconnect = true;
        this.logger.warn(`Redis unavailable (${err.message}); using in-memory L1 cache fallback.`);
      }
    });

    try {
      await this.client.connect();
    } catch (err: any) {
      this.ready = false;
      if (!this.hasLoggedDisconnect) {
        this.hasLoggedDisconnect = true;
        this.logger.warn(`Initial Redis connection failed (${err?.message}); using in-memory L1 cache fallback.`);
      }
    }
  }

  async onModuleDestroy() {
    this.memoryCache.clear();
    if (this.client) {
      try {
        await this.client.quit();
      } catch {
        this.client.disconnect();
      }
    }
  }

  isAvailable(): boolean {
    return Boolean(this.client && this.ready && this.client.status === 'ready');
  }

  private getMemory<T>(key: string): T | null {
    const entry = this.memoryCache.get(key);
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) {
      this.memoryCache.delete(key);
      return null;
    }
    return JSON.parse(entry.serialized) as T;
  }

  private setMemory(key: string, serialized: string, ttlSeconds: number) {
    if (this.memoryCache.size >= MAX_MEMORY_CACHE_ENTRIES && !this.memoryCache.has(key)) {
      const oldestKey = this.memoryCache.keys().next().value;
      if (oldestKey !== undefined) {
        this.memoryCache.delete(oldestKey);
      }
    }
    this.memoryCache.set(key, {
      serialized,
      expiresAt: Date.now() + ttlSeconds * 1000,
    });
  }

  async getJson<T>(key: string): Promise<T | null> {
    if (this.isAvailable() && this.client) {
      try {
        const raw = await this.client.get(key);
        if (raw) {
          this.setMemory(key, raw, 30);
          return JSON.parse(raw) as T;
        }
      } catch (err: any) {
        this.logger.debug(`Redis get failed for "${key}": ${err?.message}`);
      }
    }

    return this.getMemory<T>(key);
  }

  async setJson(key: string, value: unknown, ttlSeconds: number): Promise<void> {
    if (value === undefined || value === null) return;
    const payload = JSON.stringify(value);
    // Keep a bounded L1 copy so even without external Redis, repeated reads skip MongoDB.
    this.setMemory(key, payload, this.isAvailable() ? Math.min(ttlSeconds, 30) : ttlSeconds);

    if (!this.isAvailable() || !this.client) return;
    try {
      await this.client.set(key, payload, 'EX', ttlSeconds);
    } catch (err: any) {
      this.logger.debug(`Redis set failed for "${key}": ${err?.message}`);
    }
  }

  async del(...keys: string[]): Promise<void> {
    for (const key of keys) {
      this.memoryCache.delete(key);
    }

    if (!this.isAvailable() || !this.client || keys.length === 0) return;
    try {
      await this.client.del(...keys);
    } catch (err: any) {
      this.logger.debug(`Redis del failed: ${err?.message}`);
    }
  }

  /**
   * Non-blocking prefix invalidation using SCAN instead of KEYS.
   */
  async delByPrefix(prefix: string): Promise<void> {
    for (const key of Array.from(this.memoryCache.keys())) {
      if (key.startsWith(prefix)) {
        this.memoryCache.delete(key);
      }
    }

    if (!this.isAvailable() || !this.client) return;
    try {
      let cursor = '0';
      do {
        const [nextCursor, keys] = await this.client.scan(
          cursor,
          'MATCH',
          `${prefix}*`,
          'COUNT',
          100,
        );
        cursor = nextCursor;
        if (keys.length > 0) {
          await this.client.unlink(...keys);
        }
      } while (cursor !== '0');
    } catch (err: any) {
      this.logger.debug(`Redis prefix invalidation failed for "${prefix}": ${err?.message}`);
    }
  }

  /**
   * Read-through cache with single-flight coalescing for concurrent misses.
   */
  async getOrSet<T>(key: string, ttlSeconds: number, fetcher: () => Promise<T>): Promise<T> {
    const cached = await this.getJson<T>(key);
    if (cached !== null) {
      return cached;
    }

    const existing = this.inFlight.get(key) as Promise<T> | undefined;
    if (existing) {
      return existing;
    }

    const promise = (async () => {
      try {
        const fresh = await fetcher();
        await this.setJson(key, fresh, ttlSeconds);
        return fresh;
      } finally {
        this.inFlight.delete(key);
      }
    })();

    this.inFlight.set(key, promise);
    return promise;
  }
}
