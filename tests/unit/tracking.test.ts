import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { NextRequest } from 'next/server';
import { trackVisit } from '@/lib/track/visitor';

describe('trackVisit deduplication and filtering', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = {
      ...originalEnv,
      TRACK_WEBHOOK_URL: 'https://example.com/webhook',
      TRACK_WEBHOOK_SECRET: 'test_secret',
      TRACK_SALT: 'test_salt_123456789012345678901234',
      TRACK_IN_DEV: 'true',
    };
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ ok: true }),
    });
  });

  afterEach(() => {
    process.env = originalEnv;
    vi.restoreAllMocks();
  });

  it('ignores prefetch requests from Next.js link prefetching', async () => {
    const req = new NextRequest('http://localhost:3000/', {
      headers: {
        'next-router-prefetch': '1',
        'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
      },
    });

    await trackVisit(req);
    expect(global.fetch).not.toHaveBeenCalled();
  });

  it('ignores purpose: prefetch headers', async () => {
    const req = new NextRequest('http://localhost:3000/resume', {
      headers: {
        purpose: 'prefetch',
        'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
      },
    });

    await trackVisit(req);
    expect(global.fetch).not.toHaveBeenCalled();
  });

  it('ignores sec-purpose: prefetch;prerender headers', async () => {
    const req = new NextRequest('http://localhost:3000/', {
      headers: {
        'sec-purpose': 'prefetch;prerender',
        'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
      },
    });

    await trackVisit(req);
    expect(global.fetch).not.toHaveBeenCalled();
  });

  it('ignores requests for unwhitelisted or static asset paths', async () => {
    const req = new NextRequest('http://localhost:3000/resume.pdf', {
      headers: {
        'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
      },
    });

    await trackVisit(req);
    expect(global.fetch).not.toHaveBeenCalled();
  });

  it('ignores headless bots when TRACK_BOTS is false', async () => {
    const req = new NextRequest('http://localhost:3000/', {
      headers: {
        'user-agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/120.0.0.0 Safari/537.36',
      },
    });

    await trackVisit(req);
    expect(global.fetch).not.toHaveBeenCalled();
  });

  it('tracks legitimate page visits to /', async () => {
    const req = new NextRequest('http://localhost:3000/', {
      headers: {
        'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0',
        'x-forwarded-for': '203.0.113.195',
      },
    });

    await trackVisit(req);
    expect(global.fetch).toHaveBeenCalledTimes(1);
    const mockFetch = vi.mocked(global.fetch);
    const body = JSON.parse(String(mockFetch.mock.calls[0]?.[1]?.body));
    expect(body.path).toBe('/');
  });

  it('tracks legitimate resume download hits to /resume/download', async () => {
    const req = new NextRequest('http://localhost:3000/resume/download?r=google-recruiter', {
      headers: {
        'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0',
        'x-forwarded-for': '203.0.113.195',
      },
    });

    await trackVisit(req);
    expect(global.fetch).toHaveBeenCalledTimes(1);
    const mockFetch = vi.mocked(global.fetch);
    const body = JSON.parse(String(mockFetch.mock.calls[0]?.[1]?.body));
    expect(body.path).toBe('/resume/download');
    expect(body.recruiter_id).toBe('google-recruiter');
  });
});
