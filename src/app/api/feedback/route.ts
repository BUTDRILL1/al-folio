import { NextRequest, NextResponse } from 'next/server';

interface FeedbackRequestBody {
  name?: unknown;
  company?: unknown;
  role?: unknown;
  email?: unknown;
  rating?: unknown;
  path?: unknown;
}

function sanitizeText(val: unknown, maxLen = 160): string {
  if (typeof val !== 'string') return '';
  return val.replace(/[\r\n\t]+/g, ' ').trim().slice(0, maxLen);
}

function sanitizeRating(val: unknown): number {
  const num = typeof val === 'number' ? val : Number(val);
  if (!Number.isFinite(num)) return 0;
  const rounded = Math.round(num);
  return rounded >= 1 && rounded <= 5 ? rounded : 0;
}

export async function POST(req: NextRequest) {
  try {
    const raw = (await req.json()) as FeedbackRequestBody;

    const name = sanitizeText(raw.name, 120);
    const company = sanitizeText(raw.company, 120);
    const role = sanitizeText(raw.role, 120);
    const email = sanitizeText(raw.email, 160);
    const path = sanitizeText(raw.path, 120) || '/';
    const rating = sanitizeRating(raw.rating);

    if (!name && !company && !role && !email && rating === 0) {
      return NextResponse.json(
        { ok: false, error: 'Please add a rating or at least one detail.' },
        { status: 400 }
      );
    }

    const webhookUrl = process.env.TRACK_WEBHOOK_URL;
    const webhookSecret = process.env.TRACK_WEBHOOK_SECRET;

    if (!webhookUrl || !webhookSecret) {
      return NextResponse.json({ ok: true, stored: false });
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);

    try {
      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          secret: webhookSecret,
          type: 'feedback',
          name,
          company,
          role,
          email,
          rating: rating || '',
          path,
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        console.warn(`Feedback webhook failed: ${response.status}`);
      }
    } finally {
      clearTimeout(timeoutId);
    }

    return NextResponse.json({ ok: true, stored: true });
  } catch (error) {
    console.error(`Feedback error: ${error instanceof Error ? error.message : 'unknown'}`);
    return NextResponse.json({ ok: false, error: 'Unable to submit feedback' }, { status: 500 });
  }
}
