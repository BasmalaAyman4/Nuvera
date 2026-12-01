import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));
vi.mock('./env', () => ({
  supabaseEnv: () => ({
    url: 'https://example.supabase.co',
    key: 'public-test-key',
  }),
}));
import { createPublicClient } from './public';

afterEach(() => vi.unstubAllGlobals());

describe('public Supabase reads', () => {
  it('uses the public key without refreshing an authentication session', async () => {
    const request = vi.fn().mockResolvedValue(
      new Response('[]', {
        headers: { 'Content-Type': 'application/json' },
      }),
    );
    vi.stubGlobal('fetch', request);
    const result = await createPublicClient().from('brands').select('id');
    expect(result.error).toBeNull();
    expect(request).toHaveBeenCalledTimes(1);
    const [url, options] = request.mock.calls[0];
    expect(String(url)).toContain('/rest/v1/brands');
    expect(new Headers(options.headers).get('Authorization')).toBe(
      'Bearer public-test-key',
    );
    expect(options.signal).toBeInstanceOf(AbortSignal);
  });

  it('preserves cancellation and reports an unavailable backend as a query error', async () => {
    const controller = new AbortController();
    controller.abort();
    const request = vi.fn().mockImplementation(async (_url, options) => {
      expect(options.signal.aborted).toBe(true);
      throw new TypeError('fetch failed');
    });
    vi.stubGlobal('fetch', request);
    const result = await createPublicClient()
      .from('brands')
      .select('id')
      .abortSignal(controller.signal);
    expect(result.data).toBeNull();
    expect(result.error).not.toBeNull();
  });
});
