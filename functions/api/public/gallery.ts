// Cloudflare Pages Function: Public Gallery Photos List API
// GET /api/public/gallery
// Returns active R2-uploaded gallery photos indexed in D1

import { ensureGalleryTable, isSafePublicPhotoUrl } from '../../lib/galleryServer';

interface Env {
  DB?: any;
}

export const onRequestGet = async (context: { env: Env }) => {
  const { env } = context;

  if (!env.DB) {
    return new Response(
      JSON.stringify({
        ok: true,
        status: 'offline',
        photos: []
      }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'no-cache'
        }
      }
    );
  }

  try {
    await ensureGalleryTable(env.DB);
    const { results } = await env.DB.prepare(
      `SELECT id, r2_key, url, caption, sort_order, created_at
       FROM gallery_photos
       WHERE is_active = 1
       ORDER BY sort_order ASC, created_at DESC
       LIMIT 300`
    ).all();

    const photos = (Array.isArray(results) ? results : [])
      .filter((row: any) => isSafePublicPhotoUrl(row.url))
      .map((row: any) => ({
        id: row.id,
        r2Key: row.r2_key,
        url: row.url,
        caption: row.caption || null,
        sortOrder: Number(row.sort_order || 0),
        createdAt: row.created_at || ''
      }));

    return new Response(
      JSON.stringify({
        ok: true,
        status: 'ok',
        photos
      }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'public, max-age=60, s-maxage=120, stale-while-revalidate=300'
        }
      }
    );
  } catch (e: any) {
    return new Response(
      JSON.stringify({
        ok: false,
        status: 'error',
        error: e?.message || 'Failed to load gallery photos',
        photos: []
      }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json; charset=utf-8' }
      }
    );
  }
};
