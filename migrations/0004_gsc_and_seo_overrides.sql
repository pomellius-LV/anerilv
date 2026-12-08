-- ====================================================================
-- SALONS ANERI: CLOUDFLARE D1 DATABASE MIGRATION v2.30
-- Migration: 0004_gsc_and_seo_overrides.sql
-- Description: Stores weekly Google Search Console snapshots and live SEO meta overrides
-- ====================================================================

INSERT OR IGNORE INTO schema_migrations (name) VALUES ('0004_gsc_and_seo_overrides.sql');

-- 1. GOOGLE SEARCH CONSOLE WEEKLY/DAILY SNAPSHOTS
CREATE TABLE IF NOT EXISTS gsc_snapshots (
    id TEXT PRIMARY KEY,                       -- e.g. 'sc-domain:aneri.lv_28d_2026-12-01'
    site_url TEXT NOT NULL,                    -- e.g. 'sc-domain:aneri.lv' or 'https://aneri.lv/'
    period_days INTEGER NOT NULL DEFAULT 28,   -- 7 or 28
    country_filter TEXT NOT NULL DEFAULT 'ALL',-- 'ALL' or 'LVA'
    start_date TEXT NOT NULL,
    end_date TEXT NOT NULL,
    source TEXT NOT NULL DEFAULT 'oauth',      -- 'oauth' | 'service_account' | 'cron'
    summary_json TEXT NOT NULL,                -- KPIs, deltas, Riga expansion metrics, automated opportunities
    queries_json TEXT NOT NULL,                -- Top queries array with clicks/impressions/ctr/position/deltas
    pages_json TEXT NOT NULL,                  -- Top pages array with clicks/impressions/ctr/position/deltas
    created_by TEXT DEFAULT 'pomellius@gmail.com',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_gsc_snapshots_created ON gsc_snapshots(site_url, period_days, created_at DESC);

-- 2. DYNAMIC EDGE SEO OVERRIDES (Live <title>, <meta description>, keywords, H1 without code rebuild)
CREATE TABLE IF NOT EXISTS seo_overrides (
    route_path TEXT PRIMARY KEY,               -- Normalized pathname e.g. '/', '/lv/frizetava-riga', '/ru/parikmaherskaya-riga'
    title TEXT DEFAULT NULL,
    description TEXT DEFAULT NULL,
    keywords TEXT DEFAULT NULL,
    h1 TEXT DEFAULT NULL,
    is_active INTEGER NOT NULL DEFAULT 1,
    updated_by TEXT DEFAULT 'pomellius@gmail.com',
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_seo_overrides_active ON seo_overrides(is_active);
