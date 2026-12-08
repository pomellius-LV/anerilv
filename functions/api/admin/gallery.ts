// Cloudflare Pages Function: Protected Admin R2 Gallery API
// GET, POST, PUT, DELETE /api/admin/gallery
// Protected by Cloudflare Access Zero Trust JWT middleware (/api/admin/*)

import {
  MAX_GALLERY_FILE_BYTES,
  buildPhotoPublicUrl,
  buildSafeR2Key,
  detectImageType,
  ensureGalleryTable,
  isValidGalleryKey,
  sanitizeCaption
} from '../../lib/galleryServer';

interface Env {
  DB?: any;
  GALLERY_BUCKET?: any;
  R2_PUBLIC_URL?: string;
}

const jsonHeaders = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store'
};

export const onRequestGet = async (context: { env: Env }) => {
  const { env } = context;
  const r2Configured = Boolean(env.GALLERY_BUCKET);
  const d1Configured = Boolean(env.DB);

  if (!env.DB) {
    return new Response(
      JSON.stringify({
        ok: true,
        status: 'offline',
        r2Configured,
        d1Configured,
        photos: []
      }),
      { status: 200, headers: jsonHeaders }
    );
  }

  try {
    await ensureGalleryTable(env.DB);
    const { results } = await env.DB.prepare(
      `SELECT id, r2_key, url, caption, content_type, size_bytes, sort_order, is_active, uploaded_by, created_at
       FROM gallery_photos
       ORDER BY sort_order ASC, created_at DESC
       LIMIT 300`
    ).all();

    const photos = (Array.isArray(results) ? results : []).map((row: any) => ({
      id: row.id,
      r2Key: row.r2_key,
      url: row.url,
      caption: row.caption || null,
      contentType: row.content_type || 'image/jpeg',
      sizeBytes: Number(row.size_bytes || 0),
      sortOrder: Number(row.sort_order || 0),
      isActive: Number(row.is_active ?? 1),
      uploadedBy: row.uploaded_by || null,
      createdAt: row.created_at || ''
    }));

    return new Response(
      JSON.stringify({
        ok: true,
        status: 'ok',
        r2Configured,
        d1Configured,
        photos
      }),
      { status: 200, headers: jsonHeaders }
    );
  } catch (e: any) {
    return new Response(
      JSON.stringify({
        ok: false,
        r2Configured,
        d1Configured,
        error: e?.message || 'Neizdevās ielādēt galerijas sarakstu no D1.'
      }),
      { status: 500, headers: jsonHeaders }
    );
  }
};

export const onRequestPost = async (context: {
  request: Request;
  env: Env;
  data?: Record<string, unknown>;
}) => {
  const { request, env, data } = context;
  const adminEmail = (data?.adminEmail as string) || 'pomellius@gmail.com';

  if (!env.GALLERY_BUCKET) {
    return new Response(
      JSON.stringify({
        ok: false,
        error: 'Nav pieslēgts Cloudflare R2 buckets (GALLERY_BUCKET). Izveidojiet bucket "aneri-gallery" un pievienojiet R2 binding Pages iestatījumos.'
      }),
      { status: 503, headers: jsonHeaders }
    );
  }

  if (!env.DB) {
    return new Response(
      JSON.stringify({
        ok: false,
        error: 'Nav pieslēgta Cloudflare D1 datubāze (DB binding).'
      }),
      { status: 503, headers: jsonHeaders }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return new Response(
      JSON.stringify({ ok: false, error: 'Nepareizs multipart/form-data pieprasījums.' }),
      { status: 400, headers: jsonHeaders }
    );
  }

  const fileEntry = formData.get('file');
  if (!fileEntry || typeof fileEntry === 'string' || typeof (fileEntry as Blob).arrayBuffer !== 'function') {
    return new Response(
      JSON.stringify({ ok: false, error: 'Faila lauks "file" ir obligāts.' }),
      { status: 400, headers: jsonHeaders }
    );
  }

  const fileBlob = fileEntry as Blob;
  if (fileBlob.size <= 0) {
    return new Response(
      JSON.stringify({ ok: false, error: 'Fails ir tukšs.' }),
      { status: 400, headers: jsonHeaders }
    );
  }

  if (fileBlob.size > MAX_GALLERY_FILE_BYTES) {
    return new Response(
      JSON.stringify({ ok: false, error: 'Fails pārsniedz 10 MB ierobežojumu.' }),
      { status: 400, headers: jsonHeaders }
    );
  }

  const buffer = await fileBlob.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  const detected = detectImageType(bytes);
  if (!detected) {
    return new Response(
      JSON.stringify({
        ok: false,
        error: 'Neatbalstīts attēla formāts. Atļauti tikai īsti JPG, PNG, WebP vai AVIF attēli.'
      }),
      { status: 400, headers: jsonHeaders }
    );
  }

  const caption = sanitizeCaption(formData.get('caption'));
  const sortRaw = Number(formData.get('sort_order') ?? 0);
  const sortOrder = Number.isFinite(sortRaw) ? Math.max(-999, Math.min(9999, Math.round(sortRaw))) : 0;

  const { id, r2Key } = buildSafeR2Key(detected.ext);
  const publicUrl = buildPhotoPublicUrl(r2Key, env);

  try {
    await env.GALLERY_BUCKET.put(r2Key, buffer, {
      httpMetadata: {
        contentType: detected.mime,
        cacheControl: 'public, max-age=31536000, immutable'
      },
      customMetadata: {
        uploadedBy: adminEmail,
        caption: caption || ''
      }
    });
  } catch (e: any) {
    return new Response(
      JSON.stringify({ ok: false, error: `R2 augšupielādes kļūda: ${e?.message || 'nezināma'}` }),
      { status: 500, headers: jsonHeaders }
    );
  }

  try {
    await ensureGalleryTable(env.DB);
    await env.DB.prepare(
      `INSERT INTO gallery_photos (id, r2_key, url, caption, content_type, size_bytes, sort_order, is_active, uploaded_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?)`
    )
      .bind(id, r2Key, publicUrl, caption, detected.mime, bytes.length, sortOrder, adminEmail)
      .run();

    await env.DB.prepare(
      `INSERT INTO audit_logs (user_email, action, entity_type, entity_id, old_value, new_value)
       VALUES (?, 'UPLOAD_GALLERY_PHOTO', 'gallery_photo', ?, NULL, ?)`
    )
      .bind(adminEmail, id, r2Key)
      .run()
      .catch(() => {});

    return new Response(
      JSON.stringify({
        ok: true,
        photo: {
          id,
          r2Key,
          url: publicUrl,
          caption,
          contentType: detected.mime,
          sizeBytes: bytes.length,
          sortOrder,
          isActive: 1,
          uploadedBy: adminEmail,
          createdAt: new Date().toISOString()
        }
      }),
      { status: 201, headers: jsonHeaders }
    );
  } catch (e: any) {
    // Compensate: remove R2 object if D1 write failed so buckets don't accumulate orphan files
    await env.GALLERY_BUCKET.delete(r2Key).catch(() => {});
    return new Response(
      JSON.stringify({ ok: false, error: `Neizdevās saglabāt D1 datubāzē: ${e?.message || 'nezināma'}` }),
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
    return new Response(JSON.stringify({ ok: false, error: 'D1 database is offline' }), {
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

  const id = typeof body?.id === 'string' ? body.id.trim() : '';
  if (!id || id.length > 80 || !/^[a-zA-Z0-9_-]+$/.test(id)) {
    return new Response(JSON.stringify({ ok: false, error: 'Valid photo id is required' }), {
      status: 400,
      headers: jsonHeaders
    });
  }

  try {
    await ensureGalleryTable(env.DB);
    const existing = await env.DB.prepare(
      'SELECT id, caption, is_active, sort_order FROM gallery_photos WHERE id = ?'
    )
      .bind(id)
      .first();

    if (!existing) {
      return new Response(JSON.stringify({ ok: false, error: 'Foto netika atrasts' }), {
        status: 404,
        headers: jsonHeaders
      });
    }

    const nextCaption =
      body.caption !== undefined ? sanitizeCaption(body.caption) : existing.caption;
    const nextActive =
      body.is_active !== undefined ? (Number(body.is_active) === 0 ? 0 : 1) : Number(existing.is_active ?? 1);
    const nextSort =
      body.sort_order !== undefined && Number.isFinite(Number(body.sort_order))
        ? Math.max(-999, Math.min(9999, Math.round(Number(body.sort_order))))
        : Number(existing.sort_order ?? 0);

    await env.DB.prepare(
      'UPDATE gallery_photos SET caption = ?, is_active = ?, sort_order = ? WHERE id = ?'
    )
      .bind(nextCaption, nextActive, nextSort, id)
      .run();

    await env.DB.prepare(
      `INSERT INTO audit_logs (user_email, action, entity_type, entity_id, old_value, new_value)
       VALUES (?, 'UPDATE_GALLERY_PHOTO', 'gallery_photo', ?, ?, ?)`
    )
      .bind(adminEmail, id, JSON.stringify({ is_active: existing.is_active }), JSON.stringify({ is_active: nextActive, sort_order: nextSort }))
      .run()
      .catch(() => {});

    return new Response(
      JSON.stringify({
        ok: true,
        id,
        caption: nextCaption,
        isActive: nextActive,
        sortOrder: nextSort
      }),
      { status: 200, headers: jsonHeaders }
    );
  } catch (e: any) {
    return new Response(
      JSON.stringify({ ok: false, error: e?.message || 'Neizdevās atjaunināt foto' }),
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
    return new Response(JSON.stringify({ ok: false, error: 'D1 database is offline' }), {
      status: 503,
      headers: jsonHeaders
    });
  }

  const url = new URL(request.url);
  const id = (url.searchParams.get('id') || '').trim();
  if (!id || id.length > 80 || !/^[a-zA-Z0-9_-]+$/.test(id)) {
    return new Response(JSON.stringify({ ok: false, error: 'Valid photo id is required' }), {
      status: 400,
      headers: jsonHeaders
    });
  }

  try {
    await ensureGalleryTable(env.DB);
    const existing = await env.DB.prepare(
      'SELECT id, r2_key FROM gallery_photos WHERE id = ?'
    )
      .bind(id)
      .first();

    if (!existing) {
      return new Response(JSON.stringify({ ok: false, error: 'Foto nav atrasts' }), {
        status: 404,
        headers: jsonHeaders
      });
    }

    if (env.GALLERY_BUCKET && isValidGalleryKey(existing.r2_key)) {
      await env.GALLERY_BUCKET.delete(existing.r2_key);
    }

    await env.DB.prepare('DELETE FROM gallery_photos WHERE id = ?').bind(id).run();

    await env.DB.prepare(
      `INSERT INTO audit_logs (user_email, action, entity_type, entity_id, old_value, new_value)
       VALUES (?, 'DELETE_GALLERY_PHOTO', 'gallery_photo', ?, ?, 'deleted')`
    )
      .bind(adminEmail, id, existing.r2_key)
      .run()
      .catch(() => {});

    return new Response(
      JSON.stringify({ ok: true, deleted: id }),
      { status: 200, headers: jsonHeaders }
    );
  } catch (e: any) {
    return new Response(
      JSON.stringify({ ok: false, error: e?.message || 'Neizdevās dzēst foto' }),
      { status: 500, headers: jsonHeaders }
    );
  }
};
