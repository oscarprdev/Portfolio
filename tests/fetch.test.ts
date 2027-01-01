import { describe, expect, it, vi } from 'vitest';
import { fetchOrWarn } from '../src/lib/fetch';

const read = (res: Response) => res.text();

describe('fetchOrWarn', () => {
  it('returns what was read, without warning', async () => {
    const warn = vi.fn();
    const result = await fetchOrWarn('https://x.dev', read, { label: 'x', warn, fetcher: async () => new Response('ok') });
    expect(result).toBe('ok');
    expect(warn).not.toHaveBeenCalled();
  });

  it('warns with the status on an error response', async () => {
    const warn = vi.fn();
    const fetcher = async () => new Response('', { status: 403 });
    expect(await fetchOrWarn('https://x.dev', read, { label: 'demo commit', warn, fetcher })).toBeNull();
    expect(warn).toHaveBeenCalledWith('[build] Could not fetch demo commit: HTTP 403');
  });

  it('gives up on a request that takes too long', async () => {
    const warn = vi.fn();
    const fetcher = (_url: string, init?: RequestInit) =>
      new Promise<Response>((_, reject) => init!.signal!.addEventListener('abort', () => reject(init!.signal!.reason)));
    expect(await fetchOrWarn('https://x.dev', read, { label: 'photo', warn, fetcher, timeoutMs: 10 })).toBeNull();
    expect(warn.mock.calls[0]![0]).toMatch(/^\[build\] Could not fetch photo: .*timeout/i);
  });
});
