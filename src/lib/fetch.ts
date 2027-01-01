interface Options {
  /** What is being fetched, for the warning. */
  label: string;
  init?: RequestInit;
  timeoutMs?: number;
  fetcher?: (url: string, init?: RequestInit) => Promise<Response>;
  warn?: (message: string) => void;
}

/** Fetch for build time: a failure is logged and returns null, so the build carries on. */
export async function fetchOrWarn<T>(
  url: string,
  read: (res: Response) => Promise<T>,
  { label, init, timeoutMs = 10_000, fetcher = fetch, warn = console.warn }: Options,
): Promise<T | null> {
  try {
    const res = await fetcher(url, { ...init, signal: AbortSignal.timeout(timeoutMs) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await read(res);
  } catch (error) {
    warn(`[build] Could not fetch ${label}: ${error instanceof Error ? error.message : String(error)}`);
    return null;
  }
}
