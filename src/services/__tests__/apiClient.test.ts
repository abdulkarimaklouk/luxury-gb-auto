import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError, ApiNetworkError, apiRequest } from '../apiClient';

function mockFetchOnce(body: string, status: number, contentType: string) {
  globalThis.fetch = vi.fn().mockResolvedValue(
    new Response(body, { status, headers: { 'Content-Type': contentType } })
  ) as unknown as typeof fetch;
}

describe('apiClient response handling', () => {
  const originalFetch = globalThis.fetch;

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it('treats HTML 404 (e.g. Vercel static host) as a network failure so callers can fall back', async () => {
    mockFetchOnce('<html>404 NOT_FOUND</html>', 404, 'text/html');
    await expect(apiRequest('/auth/me')).rejects.toBeInstanceOf(ApiNetworkError);
  });

  it('surfaces real JSON API errors as ApiError with status and Arabic message', async () => {
    mockFetchOnce(
      JSON.stringify({
        ok: false,
        error: { code: 'INVALID_CREDENTIALS', message: 'بيانات الدخول غير صحيحة.' },
      }),
      401,
      'application/json'
    );

    await expect(apiRequest('/auth/login', { method: 'POST', body: '{}' })).rejects.toMatchObject({
      status: 401,
      code: 'INVALID_CREDENTIALS',
      message: 'بيانات الدخول غير صحيحة.',
    });
    expect(ApiError).toBeDefined();
  });

  it('returns data from successful JSON responses', async () => {
    mockFetchOnce(JSON.stringify({ ok: true, data: { ping: 'pong' } }), 200, 'application/json');
    await expect(apiRequest<{ ping: string }>('/health')).resolves.toEqual({ ping: 'pong' });
  });
});
