-- ====================================================================
-- SALONS ANERI: CLOUDFLARE D1 DATABASE MIGRATION v2.32
-- Migration: 0006_gallery_photos.sql
-- Description: Metadata index for gallery photos uploaded to Cloudflare R2
-- ====================================================================

INSERT OR IGNORE INTO schema_migrations (name) VALUES ('0006_gallery_photos.sql');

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
);

CREATE INDEX IF NOT EXISTS idx_gallery_photos_active_sort
    ON gallery_photos(is_active, sort_order ASC, created_at DESC);
