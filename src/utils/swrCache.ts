const CACHE_PREFIX = 'portal_sati_cache:v1:';

interface CacheEnvelope<T> {
  updatedAt: number;
  data: T;
}

export function readSwrCache<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(`${CACHE_PREFIX}${key}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CacheEnvelope<T>;
    return parsed?.data ?? null;
  } catch {
    return null;
  }
}

export function writeSwrCache<T>(key: string, data: T): void {
  try {
    const envelope: CacheEnvelope<T> = {
      updatedAt: Date.now(),
      data,
    };
    localStorage.setItem(`${CACHE_PREFIX}${key}`, JSON.stringify(envelope));
  } catch {
    // Ignora erros de quota/storage privado
  }
}
