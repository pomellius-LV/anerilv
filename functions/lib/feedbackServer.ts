// Shared Edge Validation & Cloudflare D1 Persistence Helper for Site Experience Feedback

import { normalizeRoutePath } from './gscServer';

export const ALLOWED_FEEDBACK_REASONS = [
  'hard_to_find_prices',
  'need_more_photos',
  'want_online_booking',
  'want_card_payment',
  'mobile_navigation',
  'other'
] as const;

export type FeedbackReasonId = (typeof ALLOWED_FEEDBACK_REASONS)[number];

const REASON_SET = new Set<string>(ALLOWED_FEEDBACK_REASONS);
const ALLOWED_LANGS = new Set(['lv', 'ru', 'en']);

export interface ValidatedFeedbackInput {
  id: string;
  vote: 'yes' | 'no';
  reasons: FeedbackReasonId[];
  comment: string | null;
  pagePath: string;
  lang: 'lv' | 'ru' | 'en';
}

export async function ensureFeedbackTable(db: any): Promise<void> {
  if (!db) return;

  await db.prepare(`
    CREATE TABLE IF NOT EXISTS site_feedback (
      id TEXT PRIMARY KEY,
      vote TEXT NOT NULL CHECK (vote IN ('yes', 'no')),
      reasons_json TEXT NOT NULL DEFAULT '[]',
      comment TEXT DEFAULT NULL,
      page_path TEXT NOT NULL DEFAULT '/',
      lang TEXT NOT NULL DEFAULT 'lv' CHECK (lang IN ('lv', 'ru', 'en')),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `).run();

  await db.prepare(`
    CREATE INDEX IF NOT EXISTS idx_site_feedback_created ON site_feedback(created_at DESC)
  `).run();

  await db.prepare(`
    CREATE INDEX IF NOT EXISTS idx_site_feedback_vote ON site_feedback(vote, created_at DESC)
  `).run();
}

export function validateFeedbackPayload(
  raw: unknown
): { ok: true; data: ValidatedFeedbackInput } | { ok: false; error: string } {
  if (!raw || typeof raw !== 'object') {
    return { ok: false, error: 'Invalid feedback payload' };
  }

  const body = raw as Record<string, unknown>;
  const voteRaw = typeof body.vote === 'string' ? body.vote.trim().toLowerCase() : '';
  if (voteRaw !== 'yes' && voteRaw !== 'no') {
    return { ok: false, error: 'Vote must be "yes" or "no"' };
  }
  const vote: 'yes' | 'no' = voteRaw;

  const langRaw = typeof body.lang === 'string' ? body.lang.trim().toLowerCase() : 'lv';
  const lang = (ALLOWED_LANGS.has(langRaw) ? langRaw : 'lv') as 'lv' | 'ru' | 'en';

  const normalizedPath = normalizeRoutePath(
    typeof body.pagePath === 'string' ? body.pagePath : '/'
  );
  const pagePath = normalizedPath || '/';

  let reasons: FeedbackReasonId[] = [];
  if (vote === 'no' && Array.isArray(body.reasons)) {
    const unique = new Set<FeedbackReasonId>();
    for (const item of body.reasons) {
      if (typeof item === 'string') {
        const cleaned = item.trim().toLowerCase();
        if (REASON_SET.has(cleaned)) {
          unique.add(cleaned as FeedbackReasonId);
        }
      }
      if (unique.size >= ALLOWED_FEEDBACK_REASONS.length) break;
    }
    reasons = Array.from(unique);
  }

  let comment: string | null = null;
  if (typeof body.comment === 'string') {
    const cleaned = body.comment
      .replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/g, '')
      .trim()
      .slice(0, 600);
    if (cleaned.length > 0) {
      comment = cleaned;
    }
  }

  const randomSuffix =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().slice(0, 12)
      : Math.random().toString(36).slice(2, 10);

  return {
    ok: true,
    data: {
      id: `fb_${Date.now()}_${randomSuffix}`,
      vote,
      reasons,
      comment,
      pagePath,
      lang
    }
  };
}
