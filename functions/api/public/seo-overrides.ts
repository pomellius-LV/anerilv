// Cloudflare Pages Function: Public Active SEO Overrides API
// GET /api/public/seo-overrides
// Exposes ONLY active non-sensitive public meta title/description/keywords/h1 overrides

interface Env {
  DB?: any;
}

export const onRequestGet = async (context: { env: Env }) => {
  const { env } = context;

  if (!env.DB) {
    return new Response(JSON.stringify({ status: 'offline', overrides: {} }), {
      status: 200,
      headers: { 'Content-Type': 'application/json; charset=utf-8' }
    });
  }

  try {
    const { results } = await env.DB.prepare(
      `SELECT route_path, title, description, keywords, h1
       FROM seo_overrides
       WHERE is_active = 1`
    ).all();

    const overrides: Record<
      string,
      { title?: string | null; description?: string | null; keywords?: string | null; h1?: string | null }
    > = {};

    if (results && Array.isArray(results)) {
      results.forEach((row: any) => {
        if (row.route_path) {
          overrides[row.route_path] = {
            title: row.title || null,
            description: row.description || null,
            keywords: row.keywords || null,
            h1: row.h1 || null
          };
        }
      });
    }

    return new Response(JSON.stringify({ status: 'ok', overrides }), {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'public, max-age=30, must-revalidate'
      }
    });
  } catch {
    // Gracefully fall back if seo_overrides table has not been initialized yet
    return new Response(JSON.stringify({ status: 'ok', overrides: {} }), {
      status: 200,
      headers: { 'Content-Type': 'application/json; charset=utf-8' }
    });
  }
};
