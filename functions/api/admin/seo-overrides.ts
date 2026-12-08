// Cloudflare Pages Function: Protected Admin Dynamic SEO Overrides API
// GET, PUT, DELETE /api/admin/seo-overrides
// Allows updating Title, Meta Description, Keywords, and H1 in D1 without code rebuilds

import { ensureSeoTables, normalizeRoutePath } from '../../lib/gscServer';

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
    return new Response(JSON.stringify({ ok: true, status: 'offline', overrides: [] }), {
      status: 200,
      headers: jsonHeaders
    });
  }

  try {
    await ensureSeoTables(env.DB);
    const { results } = await env.DB.prepare(
      `SELECT route_path, title, description, keywords, h1, is_active, updated_by, updated_at
       FROM seo_overrides
       ORDER BY updated_at DESC`
    ).all();

    return new Response(
      JSON.stringify({
        ok: true,
        status: 'ok',
        overrides: results || []
      }),
      { status: 200, headers: jsonHeaders }
    );
  } catch (e: any) {
    return new Response(
      JSON.stringify({ ok: false, error: e?.message || 'Failed to load SEO overrides' }),
      { status: 500, headers: jsonHeaders }
    );
  }
};

export const onRequestPut = async (context: {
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

  let body: any;
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ ok: false, error: 'Invalid JSON body' }), {
      status: 400,
      headers: jsonHeaders
    });
  }

  const routePath = normalizeRoutePath(body?.route_path || '');
  if (!routePath) {
    return new Response(
      JSON.stringify({ ok: false, error: 'Valid route_path starting with "/" is required' }),
      { status: 400, headers: jsonHeaders }
    );
  }

  const cleanText = (val: unknown, maxLen: number): string | null => {
    if (typeof val !== 'string') return null;
    const trimmed = val.trim();
    return trimmed ? trimmed.slice(0, maxLen) : null;
  };

  const title = cleanText(body?.title, 180);
  const description = cleanText(body?.description, 320);
  const keywords = cleanText(body?.keywords, 320);
  const h1 = cleanText(body?.h1, 200);
  const isActive = body?.is_active === 0 || body?.is_active === false ? 0 : 1;

  if (!title && !description && !keywords && !h1) {
    return new Response(
      JSON.stringify({ ok: false, error: 'Provide at least one SEO field (title, description, keywords, or h1)' }),
      { status: 400, headers: jsonHeaders }
    );
  }

  try {
    await ensureSeoTables(env.DB);
    await env.DB.prepare(
      `INSERT INTO seo_overrides (route_path, title, description, keywords, h1, is_active, updated_by, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
       ON CONFLICT(route_path) DO UPDATE SET
         title = excluded.title,
         description = excluded.description,
         keywords = excluded.keywords,
         h1 = excluded.h1,
         is_active = excluded.is_active,
         updated_by = excluded.updated_by,
         updated_at = CURRENT_TIMESTAMP`
    )
      .bind(routePath, title, description, keywords, h1, isActive, adminEmail)
      .run();

    // Best-effort audit log write
    await env.DB.prepare(
      `INSERT INTO audit_logs (user_email, action, entity_type, entity_id, old_value, new_value)
       VALUES (?, 'UPSERT_SEO_OVERRIDE', 'seo_override', ?, NULL, ?)`
    )
      .bind(adminEmail, routePath, JSON.stringify({ title, description, isActive }))
      .run()
      .catch(() => {});

    return new Response(
      JSON.stringify({
        ok: true,
        override: {
          route_path: routePath,
          title,
          description,
          keywords,
          h1,
          is_active: isActive,
          updated_by: adminEmail
        }
      }),
      { status: 200, headers: jsonHeaders }
    );
  } catch (e: any) {
    return new Response(
      JSON.stringify({ ok: false, error: e?.message || 'Failed to save SEO override' }),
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
  const routePath = normalizeRoutePath(url.searchParams.get('route_path') || '');
  if (!routePath) {
    return new Response(JSON.stringify({ ok: false, error: 'Missing valid route_path query parameter' }), {
      status: 400,
      headers: jsonHeaders
    });
  }

  try {
    await ensureSeoTables(env.DB);
    await env.DB.prepare('DELETE FROM seo_overrides WHERE route_path = ?').bind(routePath).run();

    await env.DB.prepare(
      `INSERT INTO audit_logs (user_email, action, entity_type, entity_id, old_value, new_value)
       VALUES (?, 'DELETE_SEO_OVERRIDE', 'seo_override', ?, NULL, 'deleted')`
    )
      .bind(adminEmail, routePath)
      .run()
      .catch(() => {});

    return new Response(JSON.stringify({ ok: true, deleted: routePath }), {
      status: 200,
      headers: jsonHeaders
    });
  } catch (e: any) {
    return new Response(
      JSON.stringify({ ok: false, error: e?.message || 'Failed to delete SEO override' }),
      { status: 500, headers: jsonHeaders }
    );
  }
};
