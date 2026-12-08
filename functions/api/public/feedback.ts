// Cloudflare Pages Function: Public Site Feedback Submission API
// POST /api/public/feedback
// Collects non-PII UX feedback ("Liked site? Yes/No" + optional improvement tags/comment)

import { ensureFeedbackTable, validateFeedbackPayload } from '../../lib/feedbackServer';

interface Env {
  DB?: any;
}

const jsonHeaders = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store'
};

export const onRequestPost = async (context: { request: Request; env: Env }) => {
  const { request, env } = context;

  let rawBody: unknown;
  try {
    const rawText = await request.text();
    if (!rawText || rawText.length > 8192) {
      return new Response(
        JSON.stringify({ ok: false, error: 'Feedback payload empty or too large' }),
        { status: 400, headers: jsonHeaders }
      );
    }
    rawBody = JSON.parse(rawText);
  } catch {
    return new Response(JSON.stringify({ ok: false, error: 'Invalid JSON body' }), {
      status: 400,
      headers: jsonHeaders
    });
  }

  const validation = validateFeedbackPayload(rawBody);
  if (validation.ok === false) {
    return new Response(JSON.stringify({ ok: false, error: validation.error }), {
      status: 400,
      headers: jsonHeaders
    });
  }

  const entry = validation.data;

  if (!env.DB) {
    return new Response(
      JSON.stringify({
        ok: true,
        status: 'offline',
        id: entry.id
      }),
      { status: 200, headers: jsonHeaders }
    );
  }

  try {
    await ensureFeedbackTable(env.DB);
    await env.DB.prepare(
      `INSERT INTO site_feedback (id, vote, reasons_json, comment, page_path, lang)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
      .bind(
        entry.id,
        entry.vote,
        JSON.stringify(entry.reasons),
        entry.comment,
        entry.pagePath,
        entry.lang
      )
      .run();

    return new Response(
      JSON.stringify({
        ok: true,
        status: 'ok',
        id: entry.id
      }),
      { status: 201, headers: jsonHeaders }
    );
  } catch (e: any) {
    return new Response(
      JSON.stringify({ ok: false, error: e?.message || 'Failed to store feedback' }),
      { status: 500, headers: jsonHeaders }
    );
  }
};
