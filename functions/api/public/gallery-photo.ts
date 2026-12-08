// Cloudflare Pages Function: Public R2 Image Delivery Proxy
// GET /api/public/gallery-photo?key=gallery/YYYY/MM/file.webp
// Serves strictly validated raster images from R2 binding GALLERY_BUCKET

import { inferMimeFromKey, isValidGalleryKey, AllowedImageMime } from '../../lib/galleryServer';

interface Env {
  GALLERY_BUCKET?: any;
}

const ALLOWED_MIMES = new Set<string>(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);

export const onRequestGet = async (context: { request: Request; env: Env }) => {
  const { request, env } = context;

  if (!env.GALLERY_BUCKET) {
    return new Response('R2 binding GALLERY_BUCKET is not configured', {
      status: 503,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' }
    });
  }

  const url = new URL(request.url);
  const key = (url.searchParams.get('key') || '').trim();

  if (!isValidGalleryKey(key)) {
    return new Response('Invalid photo key', {
      status: 400,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' }
    });
  }

  try {
    const object = await env.GALLERY_BUCKET.get(key);
    if (!object) {
      return new Response('Photo not found', {
        status: 404,
        headers: { 'Content-Type': 'text/plain; charset=utf-8' }
      });
    }

    const declaredType = object.httpMetadata?.contentType;
    const safeContentType: AllowedImageMime =
      typeof declaredType === 'string' && ALLOWED_MIMES.has(declaredType)
        ? (declaredType as AllowedImageMime)
        : inferMimeFromKey(key);

    const headers = new Headers();
    headers.set('Content-Type', safeContentType);
    headers.set('Cache-Control', 'public, max-age=31536000, immutable');
    headers.set('X-Content-Type-Options', 'nosniff');
    headers.set('Content-Security-Policy', "default-src 'none'; img-src 'self'");
    if (object.httpEtag) {
      headers.set('ETag', object.httpEtag);
    }

    return new Response(object.body, {
      status: 200,
      headers
    });
  } catch {
    return new Response('Failed to read photo from R2', {
      status: 500,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' }
    });
  }
};
