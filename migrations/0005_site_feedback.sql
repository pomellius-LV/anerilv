-- ====================================================================
-- SALONS ANERI: CLOUDFLARE D1 DATABASE MIGRATION v2.31
-- Migration: 0005_site_feedback.sql
-- Description: Stores non-intrusive visitor site experience feedback ("Liked site? Yes/No")
-- ====================================================================

INSERT OR IGNORE INTO schema_migrations (name) VALUES ('0005_site_feedback.sql');

CREATE TABLE IF NOT EXISTS site_feedback (
    id TEXT PRIMARY KEY,
    vote TEXT NOT NULL CHECK (vote IN ('yes', 'no')),
    reasons_json TEXT NOT NULL DEFAULT '[]',
    comment TEXT DEFAULT NULL,
    page_path TEXT NOT NULL DEFAULT '/',
    lang TEXT NOT NULL DEFAULT 'lv' CHECK (lang IN ('lv', 'ru', 'en')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_site_feedback_created ON site_feedback(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_site_feedback_vote ON site_feedback(vote, created_at DESC);
