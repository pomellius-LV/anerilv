// Cloudflare Pages Function: Protected Admin Site Feedback API
// GET, DELETE /api/admin/feedback
// Protected by Cloudflare Access Zero Trust JWT middleware

import { ensureFeedbackTable } from '../../lib/feedbackServer';

interface Env {
  DB?: any;
}

const jsonHeaders = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store'
};

export const onRequestGet = async (context: { env: Env }) => {
  const { env } = context;

  if (!env.DB) {
    return new Response(
      JSON.stringify({
        ok: true,
        status: 'offline',
        summary: { total: 0, yesCount: 0, noCount: 0, satisfactionPct: null, reasonCounts: {} },
        items: []
      }),
      { status: 200, headers: jsonHeaders }
    );
  }

  try {
    await ensureFeedbackTable(env.DB);
    const { results } = await env.DB.prepare(
      `SELECT id, vote, reasons_json, comment, page_path, lang, created_at
       FROM site_feedback
       ORDER BY created_at DESC
       LIMIT 200`
    ).all();

    const rows = Array.isArray(results) ? results : [];
    let yesCount = 0;
    let noCount = 0;
    const reasonCounts: Record<string, number> = {};

    const items = rows.map((row: any) => {
      if (row.vote === 'yes') yesCount++;
      else if (row.vote === 'no') noCount++;

      let reasons: string[] = [];
      try {
        const parsed = JSON.parse(row.reasons_json || '[]');
        if (Array.isArray(parsed)) {
          reasons = parsed.filter((r: unknown) => typeof r === 'string');
        }
      } catch {
        reasons = [];
      }

      for (const reason of reasons) {
        reasonCounts[reason] = (reasonCounts[reason] || 0) + 1;
      }

      return {
        id: row.id,
        vote: row.vote === 'no' ? 'no' : 'yes',
        reasons,
        comment: row.comment || null,
        pagePath: row.page_path || '/',
        lang: row.lang || 'lv',
        createdAt: row.created_at || ''
      };
    });

    const total = yesCount + noCount;
    const satisfactionPct = total > 0 ? Math.round((yesCount / total) * 100) : null;

    return new Response(
      JSON.stringify({
        ok: true,
        status: 'ok',
        summary: {
          total,
          yesCount,
          noCount,
          satisfactionPct,
          reasonCounts
        },
        items
      }),
      { status: 200, headers: jsonHeaders }
    );
  } catch (e: any) {
    return new Response(
      JSON.stringify({ ok: false, error: e?.message || 'Failed to load feedback entries' }),
      { status: 500, headers: jsonHeaders }
    );
  }
};

export const onRequestDelete = async (context: {
  request: Request;
  env: Env;
  data?: Record<string, unknown>;
}) => {
  const { request, env, data } = context;
  const adminEmail = (data?.adminEmail as string) || 'pomellius@gmail.com';

  if (!env.DB) {
    return new Response(JSON.stringify({ ok: false, error: 'Cloudflare D1 binding DB is offline' }), {
      status: 503,
      headers: jsonHeaders
    });
  }

  const url = new URL(request.url);
  const id = (url.searchParams.get('id') || '').trim();
  if (!id || id.length > 80 || !/^[a-zA-Z0-9_-]+$/.test(id)) {
    return new Response(JSON.stringify({ ok: false, error: 'Valid feedback id is required' }), {
      status: 400,
      headers: jsonHeaders
    });
  }

  try {
    await ensureFeedbackTable(env.DB);
    await env.DB.prepare('DELETE FROM site_feedback WHERE id = ?').bind(id).run();

    await env.DB.prepare(
      `INSERT INTO audit_logs (user_email, action, entity_type, entity_id, old_value, new_value)
       VALUES (?, 'DELETE_SITE_FEEDBACK', 'site_feedback', ?, NULL, 'deleted')`
    )
      .bind(adminEmail, id)
      .run()
      .catch(() => {});

    return new Response(JSON.stringify({ ok: true, deleted: id }), {
      status: 200,
      headers: jsonHeaders
    });
  } catch (e: any) {
    return new Response(
      JSON.stringify({ ok: false, error: e?.message || 'Failed to delete feedback item' }),
      { status: 500, headers: jsonHeaders }
    );
  }
};
