// Shared Edge Validation, Magic-Byte Image Verification & D1 Helpers for R2 Gallery Uploads

export const MAX_GALLERY_FILE_BYTES = 10 * 1024 * 1024; // 10 MB

export type AllowedImageMime = 'image/jpeg' | 'image/png' | 'image/webp' | 'image/avif';

export interface DetectedImageType {
  mime: AllowedImageMime;
  ext: 'jpg' | 'png' | 'webp' | 'avif';
}

export async function ensureGalleryTable(db: any): Promise<void> {
  if (!db) return;

  await db.prepare(`
    CREATE TABLE IF NOT EXISTS gallery_photos (
      id TEXT PRIMARY KEY,
      r2_key TEXT NOT NULL UNIQUE,
      url TEXT NOT NULL,
      caption TEXT DEFAULT NULL,
      content_type TEXT NOT NULL,
      size_bytes INTEGER NOT NULL DEFAULT 0,
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1,
      uploaded_by TEXT DEFAULT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `).run();

  await db.prepare(`
    CREATE INDEX IF NOT EXISTS idx_gallery_photos_active_sort
      ON gallery_photos(is_active, sort_order ASC, created_at DESC)
  `).run();
}

// Inspects magic bytes of the binary payload — never trusts filename extension or declared Content-Type alone.
// Explicitly excludes SVG and other active document formats to prevent stored XSS.
export function detectImageType(bytes: Uint8Array): DetectedImageType | null {
  if (!bytes || bytes.length < 12) return null;

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { mime: 'image/jpeg', ext: 'jpg' };
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return { mime: 'image/png', ext: 'png' };
  }

  // WebP: "RIFF" (0..3) + "WEBP" (8..11)
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return { mime: 'image/webp', ext: 'webp' };
  }

  // AVIF: "ftyp" at bytes 4..7 and "avif" / "avis" at bytes 8..11
  if (
    bytes[4] === 0x66 &&
    bytes[5] === 0x74 &&
    bytes[6] === 0x79 &&
    bytes[7] === 0x70
  ) {
    const brand = String.fromCharCode(bytes[8], bytes[9], bytes[10], bytes[11]);
    if (brand === 'avif' || brand === 'avis') {
      return { mime: 'image/avif', ext: 'avif' };
    }
  }

  return null;
}

const SAFE_KEY_REGEX = /^gallery\/[a-zA-Z0-9/_-]+\.(jpg|jpeg|png|webp|avif)$/;

export function isValidGalleryKey(key: string): boolean {
  if (!key || typeof key !== 'string') return false;
  if (key.length > 200) return false;
  if (key.includes('..') || key.includes('\\') || key.includes('//')) return false;
  return SAFE_KEY_REGEX.test(key);
}

export function inferMimeFromKey(key: string): AllowedImageMime {
  const lower = key.toLowerCase();
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.webp')) return 'image/webp';
  if (lower.endsWith('.avif')) return 'image/avif';
  return 'image/jpeg';
}

export function buildPhotoPublicUrl(key: string, env?: { R2_PUBLIC_URL?: string }): string {
  const customBase = typeof env?.R2_PUBLIC_URL === 'string' ? env.R2_PUBLIC_URL.trim() : '';
  if (customBase && customBase.startsWith('https://')) {
    return `${customBase.replace(/\/+$/, '')}/${key}`;
  }
  return `/api/public/gallery-photo?key=${encodeURIComponent(key)}`;
}

export function isSafePublicPhotoUrl(url: string): boolean {
  if (!url || typeof url !== 'string') return false;
  if (url.startsWith('/api/public/gallery-photo?key=')) return true;
  if (url.startsWith('https://')) return true;
  return false;
}

export function sanitizeCaption(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const cleaned = raw
    .replace(/[\x00-\x1f\x7f]/g, '')
    .trim()
    .slice(0, 160);
  return cleaned.length > 0 ? cleaned : null;
}

export function buildSafeR2Key(ext: DetectedImageType['ext']): { id: string; r2Key: string } {
  const now = new Date();
  const year = String(now.getUTCFullYear());
  const month = String(now.getUTCMonth() + 1).padStart(2, '0');
  const randomSuffix =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 12)
      : Math.random().toString(36).slice(2, 12);
  const stamp = Date.now();
  const id = `gal_${stamp}_${randomSuffix}`;
  const r2Key = `gallery/${year}/${month}/${stamp}_${randomSuffix}.${ext}`;
  return { id, r2Key };
}
