import { NextRequest, userAgent } from 'next/server';
import { hashVisitorIP } from './hash';

export interface WebhookPayload {
  secret: string;
  visitor_id: string;
  country: string;
  region: string;
  city: string;
  browser: string;
  os: string;
  device: string;
  referrer: string;
  path: string;
  recruiter_id: string | null;
}

const RECRUITER_ID_REGEX = /^[a-z0-9][a-z0-9_-]{0,63}$/;

export async function trackVisit(req: NextRequest): Promise<void> {
  try {
    const isDev = process.env.NODE_ENV === 'development';
    if (isDev && process.env.TRACK_IN_DEV !== 'true') return;
    
    if (!process.env.TRACK_WEBHOOK_SECRET || !process.env.TRACK_SALT) {
      if (isDev) console.warn('Tracking disabled: missing TRACK_WEBHOOK_SECRET or TRACK_SALT.');
      return;
    }

    // Route allowlist: only track legitimate pages and download endpoint
    const validPaths = ['/', '/resume', '/privacy', '/resume/download'];
    if (!validPaths.includes(req.nextUrl.pathname)) return;

    if (req.headers.get('dnt') === '1' || req.headers.get('sec-gpc') === '1') return;
    if (req.method === 'OPTIONS' || req.method === 'HEAD') return;
    
    // Drop all prefetch variants (Chrome, Next.js, standard headers)
    const purpose = req.headers.get('purpose') || '';
    const secPurpose = req.headers.get('sec-purpose') || '';
    if (
      purpose.toLowerCase().includes('prefetch') ||
      secPurpose.toLowerCase().includes('prefetch') ||
      req.headers.get('next-router-prefetch') === '1' ||
      req.headers.get('x-middleware-prefetch') ||
      req.nextUrl.searchParams.has('_rsc')
    ) {
      return;
    }

    const uaString = req.headers.get('user-agent') || '';
    if (!uaString && process.env.TRACK_BOTS !== 'true') return;

    const parsedUa = userAgent(req);
    const bot =
      parsedUa.isBot ||
      /bot|crawler|spider|crawling|googlebot|bingbot|yandexbot|slurp|duckduckbot|headless|vercel/i.test(uaString);
    
    if (bot && process.env.TRACK_BOTS !== 'true') return;

    let recruiterId = req.nextUrl.searchParams.get('r');
    if (recruiterId) {
      recruiterId = recruiterId.toLowerCase();
      if (!RECRUITER_ID_REGEX.test(recruiterId)) recruiterId = null;
    }

    const forwardedFor = req.headers.get('x-forwarded-for');
    const realIp = req.headers.get('x-real-ip');
    let ip = 'unknown';
    if (forwardedFor) ip = forwardedFor.split(',')[0].trim();
    else if (realIp) ip = realIp.trim();
    
    const visitor_id = ip !== 'unknown' ? await hashVisitorIP(ip, process.env.TRACK_SALT) : 'unknown';

    let referrerHostname = '';
    const referrer = req.headers.get('referer');
    if (referrer) {
      try {
        referrerHostname = new URL(referrer).hostname;
      } catch {
        referrerHostname = referrer;
      }
    }

    const country = req.headers.get('x-vercel-ip-country') || '';
    const city = req.headers.get('x-vercel-ip-city') ? decodeURIComponent(req.headers.get('x-vercel-ip-city') as string) : '';
    const region = req.headers.get('x-vercel-ip-country-region') || '';

    const payload: WebhookPayload = {
      secret: process.env.TRACK_WEBHOOK_SECRET,
      visitor_id,
      country,
      region,
      city,
      browser: parsedUa.browser.name || 'unknown',
      os: parsedUa.os.name || 'unknown',
      device: parsedUa.device.type || (parsedUa.device.vendor ? `${parsedUa.device.vendor} ${parsedUa.device.model}` : 'unknown'),
      referrer: referrerHostname,
      path: req.nextUrl.pathname,
      recruiter_id: recruiterId
    };

    const webhookUrl = process.env.TRACK_WEBHOOK_URL;
    if (webhookUrl) {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 2000);
      
      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload),
        signal: controller.signal
      });
      clearTimeout(timeoutId);
      
      if (!response.ok) {
        console.warn(`Webhook failed: ${response.status}`);
      }
    }
  } catch (error) {
    console.error(`Tracking error: ${error instanceof Error ? error.message : 'unknown'}`);
  }
}
