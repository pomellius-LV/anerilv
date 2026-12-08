// Edge-native Google Search Console Service Account (RS256 Web Crypto) & D1 Persistence Helper
// Compatible with Cloudflare Pages Functions & Cloudflare Workers (zero Node.js dependencies)

import {
  analyzeGscPerformance,
  getGscDateRanges,
  GscAnalysisResult,
  GscMetricRow
} from '../../utils/seoAnalyzer';

export interface GscEnv {
  DB?: any;
  GSC_CLIENT_EMAIL?: string;
  GSC_PRIVATE_KEY?: string;
  GSC_SITE_URL?: string;
  CRON_SECRET?: string;
}

const GSC_SCOPE = 'https://www.googleapis.com/auth/webmasters.readonly';

export function normalizeRoutePath(rawPath: string): string | null {
  if (typeof rawPath !== 'string') return null;
  let cleaned = rawPath.trim();
  if (!cleaned) return null;

  // Reject full URLs with external hosts or non-path characters
  if (/^(https?:|javascript:|data:|vbscript:)/i.test(cleaned)) {
    try {
      const parsed = new URL(cleaned);
      if (!parsed.hostname.endsWith('aneri.lv')) {
        return null;
      }
      cleaned = parsed.pathname || '/';
    } catch {
      return null;
    }
  }

  if (!cleaned.startsWith('/')) {
    cleaned = '/' + cleaned;
  }

  // Strip query/hash and control chars
  cleaned = cleaned.split('?')[0].split('#')[0];
  if (/[\x00-\x1f\x7f<>"'`]/.test(cleaned) || cleaned.length > 200) {
    return null;
  }

  if (cleaned.length > 1 && cleaned.endsWith('/')) {
    cleaned = cleaned.slice(0, -1);
  }
  return cleaned;
}

export async function ensureSeoTables(db: any): Promise<void> {
  if (!db) return;

  await db.prepare(`
    CREATE TABLE IF NOT EXISTS gsc_snapshots (
      id TEXT PRIMARY KEY,
      site_url TEXT NOT NULL,
      period_days INTEGER NOT NULL DEFAULT 28,
      country_filter TEXT NOT NULL DEFAULT 'ALL',
      start_date TEXT NOT NULL,
      end_date TEXT NOT NULL,
      source TEXT NOT NULL DEFAULT 'oauth',
      summary_json TEXT NOT NULL,
      queries_json TEXT NOT NULL,
      pages_json TEXT NOT NULL,
      created_by TEXT DEFAULT 'pomellius@gmail.com',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `).run();

  await db.prepare(`
    CREATE TABLE IF NOT EXISTS seo_overrides (
      route_path TEXT PRIMARY KEY,
      title TEXT DEFAULT NULL,
      description TEXT DEFAULT NULL,
      keywords TEXT DEFAULT NULL,
      h1 TEXT DEFAULT NULL,
      is_active INTEGER NOT NULL DEFAULT 1,
      updated_by TEXT DEFAULT 'pomellius@gmail.com',
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `).run();
}

function uint8ToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function strToBase64Url(str: string): string {
  return uint8ToBase64Url(new TextEncoder().encode(str));
}

function pemToArrayBuffer(pem: string): ArrayBuffer {
  const normalized = pem
    .replace(/\\n/g, '\n')
    .replace(/-----BEGIN PRIVATE KEY-----/g, '')
    .replace(/-----END PRIVATE KEY-----/g, '')
    .replace(/\s+/g, '');

  const binary = atob(normalized);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

export async function getServiceAccountAccessToken(
  clientEmail: string,
  privateKeyPem: string
): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const header = { alg: 'RS256', typ: 'JWT' };
  const payload = {
    iss: clientEmail.trim(),
    scope: GSC_SCOPE,
    aud: 'https://oauth2.googleapis.com/token',
    iat: now,
    exp: now + 3600
  };

  const signingInput = `${strToBase64Url(JSON.stringify(header))}.${strToBase64Url(JSON.stringify(payload))}`;
  const keyBuffer = pemToArrayBuffer(privateKeyPem);

  const cryptoKey = await crypto.subtle.importKey(
    'pkcs8',
    keyBuffer,
    {
      name: 'RSASSA-PKCS1-v1_5',
      hash: { name: 'SHA-256' }
    },
    false,
    ['sign']
  );

  const signature = await crypto.subtle.sign(
    'RSASSA-PKCS1-v1_5',
    cryptoKey,
    new TextEncoder().encode(signingInput)
  );

  const jwt = `${signingInput}.${uint8ToBase64Url(new Uint8Array(signature))}`;

  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: jwt
    }).toString()
  });

  const tokenData: any = await tokenRes.json().catch(() => ({}));
  if (!tokenRes.ok || !tokenData.access_token) {
    throw new Error(
      `Google Service Account auth failed: ${tokenData.error_description || tokenData.error || tokenRes.status}`
    );
  }

  return tokenData.access_token as string;
}

async function queryGscAnalytics(
  accessToken: string,
  siteUrl: string,
  body: Record<string, unknown>
): Promise<GscMetricRow[]> {
  const encodedSite = encodeURIComponent(siteUrl);
  const res = await fetch(
    `https://www.googleapis.com/webmasters/v3/sites/${encodedSite}/searchAnalytics/query`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body)
    }
  );

  const data: any = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      `Search Console API error (${res.status}): ${data?.error?.message || 'Unknown error'}`
    );
  }

  return (data.rows || []) as GscMetricRow[];
}

export async function saveGscSnapshotToD1(
  db: any,
  analysis: GscAnalysisResult,
  source: 'oauth' | 'service_account' | 'cron',
  createdBy = 'pomellius@gmail.com'
): Promise<string> {
  await ensureSeoTables(db);

  const id = `${analysis.siteUrl}_${analysis.periodDays}d_${analysis.countryFilter}_${analysis.endDate}`;

  const summaryPayload = {
    overview: analysis.overview,
    quickWins: analysis.quickWins.slice(0, 25),
    lowCtrOpportunities: analysis.lowCtrOpportunities.slice(0, 25),
    rigaExpansionGaps: analysis.rigaExpansionGaps.slice(0, 25),
    decliningQueries: analysis.decliningQueries.slice(0, 25),
    cannibalizedQueries: analysis.cannibalizedQueries.slice(0, 20)
  };

  await db
    .prepare(
      `INSERT INTO gsc_snapshots (
        id, site_url, period_days, country_filter, start_date, end_date, source,
        summary_json, queries_json, pages_json, created_by, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
      ON CONFLICT(id) DO UPDATE SET
        start_date = excluded.start_date,
        source = excluded.source,
        summary_json = excluded.summary_json,
        queries_json = excluded.queries_json,
        pages_json = excluded.pages_json,
        created_by = excluded.created_by,
        created_at = CURRENT_TIMESTAMP`
    )
    .bind(
      id,
      analysis.siteUrl,
      analysis.periodDays,
      analysis.countryFilter,
      analysis.startDate,
      analysis.endDate,
      source,
      JSON.stringify(summaryPayload),
      JSON.stringify(analysis.allQueries.slice(0, 250)),
      JSON.stringify(analysis.pages.slice(0, 100)),
      createdBy
    )
    .run();

  return id;
}

export async function getLatestGscSnapshots(db: any, limit = 10): Promise<any[]> {
  await ensureSeoTables(db);
  const safeLimit = Math.min(30, Math.max(1, Math.round(limit)));
  const { results } = await db
    .prepare(
      `SELECT id, site_url, period_days, country_filter, start_date, end_date, source,
              summary_json, queries_json, pages_json, created_by, created_at
       FROM gsc_snapshots
       ORDER BY created_at DESC
       LIMIT ?`
    )
    .bind(safeLimit)
    .all();

  return (results || []).map((row: any) => {
    let summary: any = {};
    let allQueries: any[] = [];
    let pages: any[] = [];
    try {
      summary = JSON.parse(row.summary_json || '{}');
    } catch {}
    try {
      allQueries = JSON.parse(row.queries_json || '[]');
    } catch {}
    try {
      pages = JSON.parse(row.pages_json || '[]');
    } catch {}

    return {
      id: row.id,
      siteUrl: row.site_url,
      periodDays: row.period_days,
      countryFilter: row.country_filter || 'ALL',
      startDate: row.start_date,
      endDate: row.end_date,
      source: row.source,
      createdBy: row.created_by,
      createdAt: row.created_at,
      analysis: {
        siteUrl: row.site_url,
        periodDays: row.period_days,
        countryFilter: (row.country_filter || 'ALL') as 'ALL' | 'LVA',
        startDate: row.start_date,
        endDate: row.end_date,
        prevStartDate: '',
        prevEndDate: '',
        overview: summary.overview || {},
        quickWins: summary.quickWins || [],
        lowCtrOpportunities: summary.lowCtrOpportunities || [],
        rigaExpansionGaps: summary.rigaExpansionGaps || [],
        decliningQueries: summary.decliningQueries || [],
        cannibalizedQueries: summary.cannibalizedQueries || [],
        allQueries,
        pages
      } as GscAnalysisResult
    };
  });
}

export async function runServiceAccountGscSync(
  env: GscEnv,
  options: {
    siteUrl?: string;
    periodDays?: 7 | 28;
    countryFilter?: 'ALL' | 'LVA';
    source?: 'service_account' | 'cron';
    createdBy?: string;
  } = {}
): Promise<{ snapshotId: string | null; analysis: GscAnalysisResult }> {
  const clientEmail = env.GSC_CLIENT_EMAIL?.trim();
  const privateKey = env.GSC_PRIVATE_KEY?.trim();

  if (!clientEmail || !privateKey) {
    throw new Error(
      'Service Account secrets (GSC_CLIENT_EMAIL, GSC_PRIVATE_KEY) are not configured on the server.'
    );
  }

  const siteUrl = (options.siteUrl || env.GSC_SITE_URL || 'sc-domain:aneri.lv').trim();
  const periodDays: 7 | 28 = options.periodDays === 7 ? 7 : 28;
  const countryFilter: 'ALL' | 'LVA' = options.countryFilter === 'LVA' ? 'LVA' : 'ALL';

  const accessToken = await getServiceAccountAccessToken(clientEmail, privateKey);
  const ranges = getGscDateRanges(periodDays);

  const filterClause =
    countryFilter === 'LVA'
      ? {
          dimensionFilterGroups: [
            {
              groupType: 'and',
              filters: [{ dimension: 'country', operator: 'equals', expression: 'lva' }]
            }
          ]
        }
      : {};

  const [currentQueries, prevQueries, currentPages, prevPages, queryPagePairs] = await Promise.all([
    queryGscAnalytics(accessToken, siteUrl, {
      startDate: ranges.startDate,
      endDate: ranges.endDate,
      dimensions: ['query'],
      rowLimit: 250,
      ...filterClause
    }),
    queryGscAnalytics(accessToken, siteUrl, {
      startDate: ranges.prevStartDate,
      endDate: ranges.prevEndDate,
      dimensions: ['query'],
      rowLimit: 250,
      ...filterClause
    }),
    queryGscAnalytics(accessToken, siteUrl, {
      startDate: ranges.startDate,
      endDate: ranges.endDate,
      dimensions: ['page'],
      rowLimit: 100,
      ...filterClause
    }),
    queryGscAnalytics(accessToken, siteUrl, {
      startDate: ranges.prevStartDate,
      endDate: ranges.prevEndDate,
      dimensions: ['page'],
      rowLimit: 100,
      ...filterClause
    }),
    queryGscAnalytics(accessToken, siteUrl, {
      startDate: ranges.startDate,
      endDate: ranges.endDate,
      dimensions: ['query', 'page'],
      rowLimit: 250,
      ...filterClause
    })
  ]);

  const analysis = analyzeGscPerformance({
    siteUrl,
    periodDays,
    countryFilter,
    startDate: ranges.startDate,
    endDate: ranges.endDate,
    prevStartDate: ranges.prevStartDate,
    prevEndDate: ranges.prevEndDate,
    currentQueries,
    prevQueries,
    currentPages,
    prevPages,
    queryPagePairs
  });

  let snapshotId: string | null = null;
  if (env.DB) {
    snapshotId = await saveGscSnapshotToD1(
      env.DB,
      analysis,
      options.source || 'service_account',
      options.createdBy || 'service-account'
    );
  }

  return { snapshotId, analysis };
}

export async function sha256TimingSafeEqual(a: string, b: string): Promise<boolean> {
  const enc = new TextEncoder();
  const [hashA, hashB] = await Promise.all([
    crypto.subtle.digest('SHA-256', enc.encode(a)),
    crypto.subtle.digest('SHA-256', enc.encode(b))
  ]);
  const bytesA = new Uint8Array(hashA);
  const bytesB = new Uint8Array(hashB);
  let diff = 0;
  for (let i = 0; i < bytesA.length; i++) {
    diff |= bytesA[i] ^ bytesB[i];
  }
  return diff === 0;
}
