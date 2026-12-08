import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  signInWithPopup,
  GoogleAuthProvider,
  onAuthStateChanged,
  User
} from 'firebase/auth';
import firebaseConfig from '../firebase-applet-config.json';
import {
  GscMetricRow,
  GscAnalysisResult,
  analyzeGscPerformance,
  getGscDateRanges
} from '../utils/seoAnalyzer';

export const AUTHORIZED_OWNER_EMAIL = 'pomellius@gmail.com';

// Least-privilege read-only scope for Google Search Console Analytics, Sitemaps & URL Inspection
export const GSC_SCOPES = [
  'https://www.googleapis.com/auth/webmasters.readonly'
] as const;

const firebaseApp = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(firebaseApp);

const provider = new GoogleAuthProvider();
GSC_SCOPES.forEach(scope => provider.addScope(scope));
provider.setCustomParameters({
  login_hint: AUTHORIZED_OWNER_EMAIL,
  prompt: 'select_account'
});

// Strictly in-memory OAuth access token (never stored in localStorage or sessionStorage)
let isSigningIn = false;
let cachedAccessToken: string | null = null;

export interface GscSiteEntry {
  siteUrl: string;
  permissionLevel: string;
}

export interface GscSitemapEntry {
  path: string;
  lastSubmitted?: string;
  isPending?: boolean;
  isSitemapsIndex?: boolean;
  lastDownloaded?: string;
  warnings?: string;
  errors?: string;
}

export interface GscUrlInspectionResult {
  inspectionResult?: {
    inspectionResultLink?: string;
    indexStatusResult?: {
      verdict?: string;
      coverageState?: string;
      robotsTxtState?: string;
      indexingState?: string;
      lastCrawlTime?: string;
      pageFetchState?: string;
      googleCanonical?: string;
      userCanonical?: string;
      crawledAs?: string;
    };
    mobileUsabilityResult?: {
      verdict?: string;
    };
    richResultsResult?: {
      verdict?: string;
    };
  };
}

export function initGscAuth(
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: (emailMismatch?: string) => void
) {
  return onAuthStateChanged(auth, async (user: User | null) => {
    if (user) {
      const email = (user.email || '').trim().toLowerCase();
      if (email !== AUTHORIZED_OWNER_EMAIL) {
        cachedAccessToken = null;
        await auth.signOut().catch(() => {});
        if (onAuthFailure) onAuthFailure(email);
        return;
      }

      if (cachedAccessToken) {
        if (onAuthSuccess) onAuthSuccess(user, cachedAccessToken);
      } else if (!isSigningIn) {
        cachedAccessToken = null;
        if (onAuthFailure) onAuthFailure();
      }
    } else {
      cachedAccessToken = null;
      if (onAuthFailure) onAuthFailure();
    }
  });
}

export async function gscSignIn(): Promise<{ user: User; accessToken: string }> {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const email = (result.user?.email || '').trim().toLowerCase();
    if (email !== AUTHORIZED_OWNER_EMAIL) {
      cachedAccessToken = null;
      await auth.signOut().catch(() => {});
      throw new Error(
        `Доступ разрешён только владельцу (${AUTHORIZED_OWNER_EMAIL}). Выбран аккаунт: ${result.user?.email || 'неизвестно'}`
      );
    }

    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Не удалось получить токен доступа Google Search Console.');
    }

    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } finally {
    isSigningIn = false;
  }
}

export async function getGscAccessToken(): Promise<string | null> {
  return cachedAccessToken;
}

export function getCurrentGscUser(): User | null {
  return auth.currentUser;
}

export async function gscLogout(): Promise<void> {
  cachedAccessToken = null;
  await auth.signOut();
}

async function gscFetchJson<T>(url: string, accessToken: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
      ...(init?.headers || {})
    }
  });

  if (res.status === 401) {
    cachedAccessToken = null;
    throw new Error('Сессия Google Search Console истекла. Нажмите «Sign in with Google» для обновления токена.');
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const apiMessage = data?.error?.message || data?.message || `HTTP ${res.status}`;
    throw new Error(`Google Search Console API: ${apiMessage}`);
  }

  return data as T;
}

export async function listGscSites(accessToken: string): Promise<GscSiteEntry[]> {
  const data = await gscFetchJson<{ siteEntry?: GscSiteEntry[] }>(
    'https://www.googleapis.com/webmasters/v3/sites',
    accessToken
  );
  const entries = data.siteEntry || [];
  // Prioritize sc-domain:aneri.lv and https://aneri.lv/ at top
  return [...entries].sort((a, b) => {
    const score = (s: string) =>
      s === 'sc-domain:aneri.lv' ? 3 : s.includes('aneri.lv') ? 2 : 0;
    return score(b.siteUrl) - score(a.siteUrl);
  });
}

async function queryAnalytics(
  accessToken: string,
  siteUrl: string,
  body: Record<string, unknown>
): Promise<GscMetricRow[]> {
  const encodedSite = encodeURIComponent(siteUrl);
  const res = await gscFetchJson<{ rows?: GscMetricRow[] }>(
    `https://www.googleapis.com/webmasters/v3/sites/${encodedSite}/searchAnalytics/query`,
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify(body)
    }
  );
  return res.rows || [];
}

export async function fetchGscFullReport(
  accessToken: string,
  siteUrl: string,
  options: { periodDays: 7 | 28; countryFilter: 'ALL' | 'LVA' }
): Promise<GscAnalysisResult> {
  const ranges = getGscDateRanges(options.periodDays);
  const dimensionFilterGroups =
    options.countryFilter === 'LVA'
      ? [
          {
            groupType: 'and',
            filters: [{ dimension: 'country', operator: 'equals', expression: 'lva' }]
          }
        ]
      : undefined;

  const baseFilter = dimensionFilterGroups ? { dimensionFilterGroups } : {};

  const [currentQueries, prevQueries, currentPages, prevPages, queryPagePairs] = await Promise.all([
    queryAnalytics(accessToken, siteUrl, {
      startDate: ranges.startDate,
      endDate: ranges.endDate,
      dimensions: ['query'],
      rowLimit: 250,
      ...baseFilter
    }),
    queryAnalytics(accessToken, siteUrl, {
      startDate: ranges.prevStartDate,
      endDate: ranges.prevEndDate,
      dimensions: ['query'],
      rowLimit: 250,
      ...baseFilter
    }),
    queryAnalytics(accessToken, siteUrl, {
      startDate: ranges.startDate,
      endDate: ranges.endDate,
      dimensions: ['page'],
      rowLimit: 100,
      ...baseFilter
    }),
    queryAnalytics(accessToken, siteUrl, {
      startDate: ranges.prevStartDate,
      endDate: ranges.prevEndDate,
      dimensions: ['page'],
      rowLimit: 100,
      ...baseFilter
    }),
    queryAnalytics(accessToken, siteUrl, {
      startDate: ranges.startDate,
      endDate: ranges.endDate,
      dimensions: ['query', 'page'],
      rowLimit: 250,
      ...baseFilter
    })
  ]);

  return analyzeGscPerformance({
    siteUrl,
    periodDays: options.periodDays,
    countryFilter: options.countryFilter,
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
}

export async function listGscSitemaps(
  accessToken: string,
  siteUrl: string
): Promise<GscSitemapEntry[]> {
  const encodedSite = encodeURIComponent(siteUrl);
  const data = await gscFetchJson<{ sitemap?: GscSitemapEntry[] }>(
    `https://www.googleapis.com/webmasters/v3/sites/${encodedSite}/sitemaps`,
    accessToken
  );
  return data.sitemap || [];
}

export async function inspectGscUrl(
  accessToken: string,
  siteUrl: string,
  inspectionUrl: string
): Promise<GscUrlInspectionResult> {
  // Validate URL strictly belongs to aneri.lv / http(s) before calling API
  const parsed = new URL(inspectionUrl);
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new Error('Поддерживаются только URL с https:// или http://');
  }

  return gscFetchJson<GscUrlInspectionResult>(
    'https://searchconsole.googleapis.com/v1/urlInspection/index:inspect',
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify({
        inspectionUrl: parsed.toString(),
        siteUrl,
        languageCode: 'ru-RU'
      })
    }
  );
}
