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

  it('logs a warning without throwing when webhook returns HTTP 200 with ok: false', async () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ ok: false, error: 'Visitors sheet headers do not match expected schema' }),
    });

    const req = new NextRequest('http://localhost:3000/', {
      headers: {
        'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0',
        'x-forwarded-for': '203.0.113.195',
      },
    });

    await expect(trackVisit(req)).resolves.toBeUndefined();
    expect(warnSpy).toHaveBeenCalledWith(
      'Webhook rejected payload: Visitors sheet headers do not match expected schema'
    );
  });

  it('drops own-host referrer while keeping external referrer hostname', async () => {
    const ownReq = new NextRequest('http://localhost:3000/resume', {
      headers: {
        'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0',
        referer: 'http://localhost:3000/',
      },
    });
    await trackVisit(ownReq);
    const mockFetch = vi.mocked(global.fetch);
    const ownBody = JSON.parse(String(mockFetch.mock.calls[0]?.[1]?.body));
    expect(ownBody.referrer).toBe('');

    const extReq = new NextRequest('http://localhost:3000/', {
      headers: {
        'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0',
        referer: 'https://mail.google.com/mail/u/0/',
      },
    });
    await trackVisit(extReq);
    const extBody = JSON.parse(String(mockFetch.mock.calls[1]?.[1]?.body));
    expect(extBody.referrer).toBe('mail.google.com');
  });

  it('sets device to desktop for standard desktop UAs', async () => {
    const req = new NextRequest('http://localhost:3000/', {
      headers: {
        'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0',
      },
    });

    await trackVisit(req);
    const mockFetch = vi.mocked(global.fetch);
    const body = JSON.parse(String(mockFetch.mock.calls[0]?.[1]?.body));
    expect(body.device).toBe('desktop');
  });

  it('skips tracking when DNT or Sec-GPC is set', async () => {
    const dntReq = new NextRequest('http://localhost:3000/', {
      headers: {
        dnt: '1',
        'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0',
      },
    });
    await trackVisit(dntReq);

    const gpcReq = new NextRequest('http://localhost:3000/', {
      headers: {
        'sec-gpc': '1',
        'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0',
      },
    });
    await trackVisit(gpcReq);

    expect(global.fetch).not.toHaveBeenCalled();
  });

  it('sanitizes recruiter_id and never sends raw IP', async () => {
    const validReq = new NextRequest('http://localhost:3000/?r=L2TCH9', {
      headers: {
        'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0',
        'x-forwarded-for': '203.0.113.195',
      },
    });
    await trackVisit(validReq);

    const invalidReq = new NextRequest('http://localhost:3000/?r=../bad', {
      headers: {
        'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0',
        'x-forwarded-for': '203.0.113.195',
      },
    });
    await trackVisit(invalidReq);

    const mockFetch = vi.mocked(global.fetch);
    const raw1 = String(mockFetch.mock.calls[0]?.[1]?.body);
    expect(raw1).not.toContain('203.0.113.195');
    expect(JSON.parse(raw1).recruiter_id).toBe('l2tch9');
    expect(JSON.parse(String(mockFetch.mock.calls[1]?.[1]?.body)).recruiter_id).toBeNull();
  });

  it('swallows webhook network errors without throwing', async () => {
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    global.fetch = vi.fn().mockRejectedValue(new Error('Network down'));

    const req = new NextRequest('http://localhost:3000/', {
      headers: {
        'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0',
      },
    });

    await expect(trackVisit(req)).resolves.toBeUndefined();
    expect(errSpy).toHaveBeenCalledWith('Tracking error: Network down');
  });
});
