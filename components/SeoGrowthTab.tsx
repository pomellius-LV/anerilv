import React, { useEffect, useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import {
  TrendingUp,
  TrendingDown,
  Search,
  Globe,
  RefreshCw,
  Copy,
  Check,
  Sparkles,
  AlertTriangle,
  MapPin,
  MousePointerClick,
  Eye,
  BarChart3,
  FileSearch,
  Database,
  ExternalLink,
  Trash2,
  Edit3,
  CheckCircle2,
  AlertCircle,
  LogOut,
  ChevronDown,
  ChevronUp,
  Server,
  Layers
} from 'lucide-react';
import {
  GscAnalysisResult,
  AnalyzedQueryItem,
  generateWeeklySeoBriefMarkdown
} from '../utils/seoAnalyzer';
import {
  GscSiteEntry,
  GscSitemapEntry,
  GscUrlInspectionResult,
  fetchGscFullReport,
  inspectGscUrl,
  listGscSitemaps,
  listGscSites
} from '../services/gscService';
import {
  dataService,
  GscSnapshotRecord,
  SeoOverrideItem
} from '../services/dataService';
import { getEdgeSeoPayload, SERVICE_SECTION_IDS, THEMATIC_SERVICES_SEO } from '../data/seoRoutes';

interface SeoGrowthTabProps {
  gscUser: User | null;
  gscToken: string | null;
  isSigningInGsc: boolean;
  onGoogleSignIn: () => Promise<void>;
  onGoogleSignOut: () => Promise<void>;
  isD1Live: boolean;
  isSandboxOnly: boolean;
  onNotifySuccess: (msg: string) => void;
  onNotifyError: (msg: string) => void;
}

type InsightSubTab = 'quickWins' | 'lowCtr' | 'rigaGaps' | 'allQueries' | 'pages' | 'indexing';

function toSafeHttpUrl(raw?: string | null): string | undefined {
  if (!raw) return undefined;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return undefined;
  } catch {
    return undefined;
  }
}

const PRESET_SEO_ROUTES: Array<{ path: string; label: string }> = [
  { path: '/', label: 'Главная LV (/)' },
  { path: '/ru', label: 'Главная RU (/ru)' },
  { path: '/en', label: 'Главная EN (/en)' },
  { path: '/prices', label: 'Цены LV (/prices)' },
  { path: '/ru/prices', label: 'Цены RU (/ru/prices)' },
  { path: '/en/prices', label: 'Цены EN (/en/prices)' },
  ...SERVICE_SECTION_IDS.flatMap(id => [
    {
      path: `/${THEMATIC_SERVICES_SEO[id].slugs.lv}`,
      label: `${THEMATIC_SERVICES_SEO[id].cardLabels.lv} (/${THEMATIC_SERVICES_SEO[id].slugs.lv})`
    },
    {
      path: `/ru/${THEMATIC_SERVICES_SEO[id].slugs.ru}`,
      label: `${THEMATIC_SERVICES_SEO[id].cardLabels.ru} (/ru/${THEMATIC_SERVICES_SEO[id].slugs.ru})`
    },
    {
      path: `/en/${THEMATIC_SERVICES_SEO[id].slugs.en}`,
      label: `${THEMATIC_SERVICES_SEO[id].cardLabels.en} (/en/${THEMATIC_SERVICES_SEO[id].slugs.en})`
    }
  ]),
  { path: '/gallery', label: 'Галерея LV (/gallery)' },
  { path: '/ru/gallery', label: 'Галерея RU (/ru/gallery)' },
  { path: '/faq', label: 'FAQ LV (/faq)' },
  { path: '/ru/faq', label: 'FAQ RU (/ru/faq)' }
];

export const GoogleSignInButton: React.FC<{
  onClick: () => void;
  disabled?: boolean;
  label?: string;
}> = ({ onClick, disabled, label = 'Sign in with Google' }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    className="gsi-material-button inline-flex items-center justify-center gap-3 px-4 py-2.5 rounded-xl bg-white hover:bg-stone-50 text-[#1f1f1f] border border-[#747775]/40 shadow-sm text-sm font-medium transition-colors disabled:opacity-60 cursor-pointer"
  >
    <div className="w-5 h-5 shrink-0">
      <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" style={{ display: 'block' }}>
        <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
        <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
        <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
        <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
        <path fill="none" d="M0 0h48v48H0z" />
      </svg>
    </div>
    <span>{label}</span>
  </button>
);

const SeoGrowthTab: React.FC<SeoGrowthTabProps> = ({
  gscUser,
  gscToken,
  isSigningInGsc,
  onGoogleSignIn,
  onGoogleSignOut,
  isD1Live,
  isSandboxOnly,
  onNotifySuccess,
  onNotifyError
}) => {
  // Search Console Connection & Filter State
  const [sites, setSites] = useState<GscSiteEntry[]>([]);
  const [selectedSite, setSelectedSite] = useState<string>('sc-domain:aneri.lv');
  const [periodDays, setPeriodDays] = useState<7 | 28>(28);
  const [countryFilter, setCountryFilter] = useState<'ALL' | 'LVA'>('ALL');
  const [isLoadingGsc, setIsLoadingGsc] = useState<boolean>(false);
  const [gscError, setGscError] = useState<string>('');

  // Active Analysis & D1 Server State
  const [analysis, setAnalysis] = useState<GscAnalysisResult | null>(null);
  const [analysisSource, setAnalysisSource] = useState<'live_oauth' | 'd1_snapshot' | 'server_sync' | null>(null);
  const [serviceAccountConfigured, setServiceAccountConfigured] = useState<boolean>(false);
  const [snapshots, setSnapshots] = useState<GscSnapshotRecord[]>([]);
  const [isSyncingServer, setIsSyncingServer] = useState<boolean>(false);
  const [isSavingSnapshot, setIsSavingSnapshot] = useState<boolean>(false);

  // Sub-tabs, Search & Sitemaps / URL Inspection
  const [subTab, setSubTab] = useState<InsightSubTab>('quickWins');
  const [querySearch, setQuerySearch] = useState<string>('');
  const [sitemaps, setSitemaps] = useState<GscSitemapEntry[]>([]);
  const [inspectTargetUrl, setInspectTargetUrl] = useState<string>('https://aneri.lv/');
  const [isInspecting, setIsInspecting] = useState<boolean>(false);
  const [inspectionData, setInspectionData] = useState<GscUrlInspectionResult | null>(null);

  // Brief Export UI
  const [briefCopied, setBriefCopied] = useState<boolean>(false);
  const [showBriefPreview, setShowBriefPreview] = useState<boolean>(false);
  const [showServerGuide, setShowServerGuide] = useState<boolean>(false);

  // Live D1 SEO Overrides Editor
  const [overridesList, setOverridesList] = useState<SeoOverrideItem[]>([]);
  const [selectedOverridePath, setSelectedOverridePath] = useState<string>('/');
  const [draftTitle, setDraftTitle] = useState<string>('');
  const [draftDescription, setDraftDescription] = useState<string>('');
  const [draftKeywords, setDraftKeywords] = useState<string>('');
  const [draftH1, setDraftH1] = useState<string>('');
  const [isSavingOverride, setIsSavingOverride] = useState<boolean>(false);
  const [confirmDeleteRoute, setConfirmDeleteRoute] = useState<string | null>(null);

  // Load D1 GSC status/snapshots and SEO overrides when in full Cloudflare Access Admin mode
  const loadD1SeoState = async () => {
    if (isSandboxOnly) return;
    const [gscStatus, overridesRes] = await Promise.all([
      dataService.fetchAdminGscStatus(),
      dataService.fetchAdminSeoOverrides()
    ]);

    if (gscStatus.ok) {
      setServiceAccountConfigured(gscStatus.serviceAccountConfigured);
      if (gscStatus.defaultSiteUrl) {
        setSelectedSite(prev => prev || gscStatus.defaultSiteUrl);
      }
      setSnapshots(gscStatus.snapshots || []);
      if (!analysis && gscStatus.snapshots.length > 0) {
        setAnalysis(gscStatus.snapshots[0].analysis);
        setAnalysisSource('d1_snapshot');
      }
    }

    if (overridesRes.ok) {
      setOverridesList(overridesRes.overrides || []);
    }
  };

  useEffect(() => {
    loadD1SeoState();
  }, [isSandboxOnly]);

  // Pre-populate SEO override editor draft when route path changes
  useEffect(() => {
    const existing = overridesList.find(o => o.route_path === selectedOverridePath);
    const defaults = getEdgeSeoPayload(selectedOverridePath);
    setDraftTitle(existing?.title || defaults.title || '');
    setDraftDescription(existing?.description || defaults.description || '');
    setDraftKeywords(existing?.keywords || defaults.keywords || '');
    setDraftH1(existing?.h1 || defaults.h1 || '');
  }, [selectedOverridePath, overridesList]);

  // Fetch Search Console sites & report when OAuth token becomes active
  const loadLiveGscData = async (
    tokenToUse = gscToken,
    explicitSite?: string,
    explicitPeriod = periodDays,
    explicitCountry = countryFilter
  ) => {
    if (!tokenToUse) return;
    setIsLoadingGsc(true);
    setGscError('');

    try {
      let targetSite = explicitSite || selectedSite;
      if (sites.length === 0) {
        const fetchedSites = await listGscSites(tokenToUse);
        setSites(fetchedSites);
        if (fetchedSites.length > 0) {
          const preferred =
            fetchedSites.find(s => s.siteUrl === 'sc-domain:aneri.lv') ||
            fetchedSites.find(s => s.siteUrl.includes('aneri.lv')) ||
            fetchedSites[0];
          targetSite = preferred.siteUrl;
          setSelectedSite(targetSite);
        }
      }

      const [report, fetchedSitemaps] = await Promise.all([
        fetchGscFullReport(tokenToUse, targetSite, {
          periodDays: explicitPeriod,
          countryFilter: explicitCountry
        }),
        listGscSitemaps(tokenToUse, targetSite).catch(() => [])
      ]);

      setAnalysis(report);
      setAnalysisSource('live_oauth');
      setSitemaps(fetchedSitemaps);

      // Auto-save live OAuth snapshot to D1 if connected to Cloudflare D1
      if (!isSandboxOnly && isD1Live) {
        const saveRes = await dataService.saveGscSnapshot(report);
        if (saveRes.ok) {
          loadD1SeoState();
        }
      }

      onNotifySuccess(`Данные Google Search Console загружены (${targetSite}: ${report.overview.clicks} кликов, ${report.overview.impressions} показов).`);
    } catch (e: any) {
      const msg = e?.message || 'Не удалось загрузить данные Google Search Console.';
      setGscError(msg);
      onNotifyError(msg);
    } finally {
      setIsLoadingGsc(false);
    }
  };

  useEffect(() => {
    if (gscToken) {
      loadLiveGscData(gscToken);
    }
  }, [gscToken]);

  const handleServerServiceAccountSync = async () => {
    setIsSyncingServer(true);
    setGscError('');
    const res = await dataService.syncGscViaServiceAccount({
      siteUrl: selectedSite,
      periodDays,
      countryFilter
    });
    setIsSyncingServer(false);

    if (res.ok && res.analysis) {
      setAnalysis(res.analysis);
      setAnalysisSource('server_sync');
      await loadD1SeoState();
      onNotifySuccess(`Серверная синхронизация GSC выполнена и сохранена в D1 (${res.snapshotId || 'OK'}).`);
    } else {
      const errMsg = res.error || 'Не удалось выполнить серверную синхронизацию GSC.';
      setGscError(errMsg);
      onNotifyError(errMsg);
    }
  };

  const handleManualSaveSnapshot = async () => {
    if (!analysis) return;
    setIsSavingSnapshot(true);
    const res = await dataService.saveGscSnapshot(analysis);
    setIsSavingSnapshot(false);
    if (res.ok) {
      await loadD1SeoState();
      onNotifySuccess('Снимок Google Search Console сохранён в базу Cloudflare D1.');
    } else {
      onNotifyError(res.error || 'Не удалось сохранить снимок в D1.');
    }
  };

  const handleInspectUrl = async () => {
    if (!gscToken) {
      onNotifyError('Для проверки индексации конкретного URL войдите через Google.');
      return;
    }
    setIsInspecting(true);
    setInspectionData(null);
    try {
      const result = await inspectGscUrl(gscToken, selectedSite, inspectTargetUrl.trim());
      setInspectionData(result);
    } catch (e: any) {
      onNotifyError(e?.message || 'Ошибка URL Inspection API');
    } finally {
      setIsInspecting(false);
    }
  };

  const handleSaveSeoOverride = async () => {
    if (isSandboxOnly || !isD1Live) {
      onNotifyError('Сохранение живых SEO-переопределений в D1 доступно в админке aneri.lv/admin.');
      return;
    }
    setIsSavingOverride(true);
    const res = await dataService.saveAdminSeoOverride({
      route_path: selectedOverridePath,
      title: draftTitle,
      description: draftDescription,
      keywords: draftKeywords,
      h1: draftH1,
      is_active: 1
    });
    setIsSavingOverride(false);

    if (res.ok) {
      await loadD1SeoState();
      onNotifySuccess(`SEO-метатеги для "${selectedOverridePath}" сохранены в Cloudflare D1 и уже работают на сайте.`);
    } else {
      onNotifyError(res.error || 'Не удалось сохранить SEO-переопределение.');
    }
  };

  const handleDeleteSeoOverride = async (routePath: string) => {
    setIsSavingOverride(true);
    const res = await dataService.deleteAdminSeoOverride(routePath);
    setIsSavingOverride(false);
    setConfirmDeleteRoute(null);
    if (res.ok) {
      await loadD1SeoState();
      onNotifySuccess(`Переопределение для "${routePath}" удалено — восстановлены базовые метатеги.`);
    } else {
      onNotifyError(res.error || 'Не удалось удалить переопределение.');
    }
  };

  const briefMarkdown = useMemo(() => {
    if (!analysis) return '';
    return generateWeeklySeoBriefMarkdown(analysis, overridesList);
  }, [analysis, overridesList]);

  const handleCopyBrief = async () => {
    if (!briefMarkdown) return;
    try {
      await navigator.clipboard.writeText(briefMarkdown);
      setBriefCopied(true);
      onNotifySuccess('Недельный SEO-бриф скопирован! Вставьте его в чат AI Studio для точечных улучшений.');
      setTimeout(() => setBriefCopied(false), 3000);
    } catch {
      setShowBriefPreview(true);
      onNotifyError('Браузер заблокировал буфер обмена — откройте окно брифа ниже и скопируйте текст вручную.');
    }
  };

  const jumpToMetaEditor = (suggestedRoute?: string) => {
    if (suggestedRoute) {
      const normalized = PRESET_SEO_ROUTES.some(r => r.path === suggestedRoute)
        ? suggestedRoute
        : '/';
      setSelectedOverridePath(normalized);
    }
    const el = document.getElementById('seo-override-editor');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const filteredAllQueries = useMemo(() => {
    if (!analysis) return [];
    const q = querySearch.trim().toLowerCase();
    if (!q) return analysis.allQueries;
    return analysis.allQueries.filter(
      item =>
        item.query.toLowerCase().includes(q) ||
        (item.topPage && item.topPage.toLowerCase().includes(q))
    );
  }, [analysis, querySearch]);

  const formatDeltaBadge = (val: number | null, suffix = '') => {
    if (val === null || val === 0) {
      return <span className="text-stone-400 font-mono text-[11px]">0{suffix}</span>;
    }
    const positive = val > 0;
    return (
      <span
        className={`inline-flex items-center gap-0.5 font-mono text-[11px] font-semibold px-1.5 py-0.5 rounded ${
          positive ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
        }`}
      >
        {positive ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
        {positive ? '+' : ''}
        {val}
        {suffix}
      </span>
    );
  };

  const renderQueryRows = (items: AnalyzedQueryItem[], emptyMsg: string) => {
    if (items.length === 0) {
      return (
        <div className="py-10 text-center text-xs text-stone-400 bg-stone-50/70 rounded-xl border border-dashed border-stone-200">
          {emptyMsg}
        </div>
      );
    }

    return (
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-stone-200 text-stone-500 uppercase text-[10px] tracking-wider bg-stone-50">
              <th className="py-2.5 px-3 font-bold">Запрос в Google</th>
              <th className="py-2.5 px-2 font-bold text-right">Позиция</th>
              <th className="py-2.5 px-2 font-bold text-right">Динамика</th>
              <th className="py-2.5 px-2 font-bold text-right">Показы</th>
              <th className="py-2.5 px-2 font-bold text-right">Клики</th>
              <th className="py-2.5 px-2 font-bold text-right">CTR</th>
              <th className="py-2.5 px-3 font-bold">Рекомендация и страница</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {items.map((item, idx) => (
              <tr key={`${item.query}-${idx}`} className="hover:bg-stone-50/80 transition-colors">
                <td className="py-2.5 px-3 font-medium text-stone-900">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span>{item.query}</span>
                    {item.hasRigaIntent && !item.hasKengaragsIntent && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-rose-50 text-[#8E1B32] border border-rose-200 font-semibold">
                        Вся Рига
                      </span>
                    )}
                    {item.competingPages && item.competingPages.length >= 2 && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 font-semibold">
                        Конфликт URL
                      </span>
                    )}
                  </div>
                </td>
                <td className="py-2.5 px-2 text-right font-mono font-bold tabular-nums text-stone-800">
                  {item.position.toFixed(1)}
                </td>
                <td className="py-2.5 px-2 text-right whitespace-nowrap">
                  {formatDeltaBadge(item.positionDelta)}
                </td>
                <td className="py-2.5 px-2 text-right font-mono tabular-nums text-stone-700">
                  {item.impressions}
                </td>
                <td className="py-2.5 px-2 text-right font-mono font-semibold tabular-nums text-stone-900">
                  {item.clicks}
                </td>
                <td className="py-2.5 px-2 text-right font-mono tabular-nums text-stone-700">
                  {(item.ctr * 100).toFixed(1)}%
                </td>
                <td className="py-2.5 px-3 text-stone-600">
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-0.5">
                      <p className="text-[11px] leading-snug text-stone-700">{item.recommendation}</p>
                      {(item.topPage || item.suggestedRoute) && (
                        <span className="inline-block font-mono text-[10px] text-stone-400">
                          URL: {item.topPage || item.suggestedRoute}
                        </span>
                      )}
                    </div>
                    {!isSandboxOnly && (
                      <button
                        type="button"
                        onClick={() => jumpToMetaEditor(item.suggestedRoute || item.topPage)}
                        title="Улучшить Title / Description для этой страницы"
                        className="shrink-0 px-2 py-1 rounded-lg bg-stone-100 hover:bg-rose-50 hover:text-[#8E1B32] text-stone-700 border border-stone-200 text-[10px] font-semibold inline-flex items-center gap-1 transition-colors"
                      >
                        <Edit3 size={11} /> Meta
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div className="space-y-6 pb-12">
      {/* 1. Connection & Controls Header Card */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-stone-200 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <h2 className="text-xl font-serif font-bold text-stone-900 flex items-center gap-2">
              <BarChart3 size={20} className="text-[#8E1B32] shrink-0" />
              <span>Google Search Console &amp; Автоматический рост SEO (Рига / Латвия)</span>
            </h2>
            <p className="text-xs text-stone-600 leading-relaxed">
              Прямое подключение к данным Google Search Console для <strong>aneri.lv</strong>: отслеживайте позиции по всей Риге, находите точки быстрого роста (4–15 место), слабый CTR и выгружайте готовый отчёт в 1 клик.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {gscToken && gscUser ? (
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium">
                  <CheckCircle2 size={14} className="text-emerald-600" />
                  <span className="font-mono">{gscUser.email}</span>
                </span>
                <button
                  type="button"
                  onClick={onGoogleSignOut}
                  className="px-3 py-1.5 rounded-xl border border-stone-200 bg-stone-50 hover:bg-stone-100 text-stone-700 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                >
                  <LogOut size={13} /> Выйти из Google
                </button>
              </div>
            ) : (
              <GoogleSignInButton
                onClick={onGoogleSignIn}
                disabled={isSigningInGsc}
                label={isSigningInGsc ? 'Подключение...' : 'Sign in with Google'}
              />
            )}
          </div>
        </div>

        {/* Property, Period, Country & Action Controls */}
        <div className="pt-4 border-t border-stone-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            {/* Property selector */}
            <div className="flex items-center gap-1.5">
              <Globe size={14} className="text-stone-400" />
              {sites.length > 0 ? (
                <select
                  value={selectedSite}
                  onChange={e => {
                    const nextSite = e.target.value;
                    setSelectedSite(nextSite);
                    if (gscToken) loadLiveGscData(gscToken, nextSite, periodDays, countryFilter);
                  }}
                  className="bg-stone-50 border border-stone-200 rounded-xl px-3 py-1.5 text-xs font-mono text-stone-800 focus:outline-none focus:border-primary"
                >
                  {sites.map(s => (
                    <option key={s.siteUrl} value={s.siteUrl}>
                      {s.siteUrl} ({s.permissionLevel})
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  value={selectedSite}
                  onChange={e => setSelectedSite(e.target.value)}
                  placeholder="sc-domain:aneri.lv"
                  className="bg-stone-50 border border-stone-200 rounded-xl px-3 py-1.5 text-xs font-mono text-stone-800 w-48 focus:outline-none focus:border-primary"
                />
              )}
            </div>

            {/* Period switcher */}
            <div className="inline-flex rounded-xl bg-stone-100 p-0.5 border border-stone-200">
              {([7, 28] as const).map(d => (
                <button
                  key={d}
                  type="button"
                  onClick={() => {
                    setPeriodDays(d);
                    if (gscToken) loadLiveGscData(gscToken, selectedSite, d, countryFilter);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                    periodDays === d ? 'bg-primary text-white shadow-sm' : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {d} дней
                </button>
              ))}
            </div>

            {/* Region filter */}
            <div className="inline-flex rounded-xl bg-stone-100 p-0.5 border border-stone-200">
              {([
                { id: 'ALL', label: 'Все страны' },
                { id: 'LVA', label: 'Только Латвия (LVA)' }
              ] as const).map(opt => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setCountryFilter(opt.id);
                    if (gscToken) loadLiveGscData(gscToken, selectedSite, periodDays, opt.id);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                    countryFilter === opt.id ? 'bg-stone-900 text-white shadow-sm' : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {gscToken && (
              <button
                type="button"
                onClick={() => loadLiveGscData(gscToken, selectedSite, periodDays, countryFilter)}
                disabled={isLoadingGsc}
                className="px-3.5 py-2 rounded-xl bg-primary hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5 transition-colors shadow-sm"
              >
                <RefreshCw size={13} className={isLoadingGsc ? 'animate-spin' : ''} />
                <span>{isLoadingGsc ? 'Загрузка...' : 'Обновить из GSC'}</span>
              </button>
            )}

            {!isSandboxOnly && (
              <>
                {analysis && analysisSource === 'live_oauth' && (
                  <button
                    type="button"
                    onClick={handleManualSaveSnapshot}
                    disabled={isSavingSnapshot || !isD1Live}
                    className="px-3.5 py-2 rounded-xl border border-stone-200 bg-stone-50 hover:bg-stone-100 disabled:opacity-50 text-stone-800 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                  >
                    <Database size={13} />
                    <span>{isSavingSnapshot ? 'Сохранение...' : 'Сохранить снимок в D1'}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleServerServiceAccountSync}
                  disabled={isSyncingServer || !serviceAccountConfigured}
                  title={
                    serviceAccountConfigured
                      ? 'Запустить серверный сбор данных через Service Account'
                      : 'Сначала добавьте секреты GSC_CLIENT_EMAIL и GSC_PRIVATE_KEY в Cloudflare'
                  }
                  className="px-3.5 py-2 rounded-xl border border-stone-200 bg-stone-900 hover:bg-stone-800 disabled:opacity-45 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                >
                  <Server size={13} className={isSyncingServer ? 'animate-pulse' : ''} />
                  <span>{isSyncingServer ? 'Синхронизация...' : 'Авто-сбор с сервера'}</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Server Automation Status & Setup Accordion */}
        <div className="bg-stone-50 border border-stone-200/80 rounded-xl p-3.5 text-xs space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 font-semibold text-stone-800">
                <Server size={14} className={serviceAccountConfigured ? 'text-emerald-600' : 'text-amber-600'} />
                <span>
                  Еженедельный серверный автомат (Cloudflare Cron + Service Account):{' '}
                  <strong className={serviceAccountConfigured ? 'text-emerald-700' : 'text-amber-700'}>
                    {isSandboxOnly
                      ? 'Доступен на aneri.lv (в песочнице работает вход Google)'
                      : serviceAccountConfigured
                      ? 'Настроен'
                      : 'Ожидает секреты GSC_CLIENT_EMAIL / GSC_PRIVATE_KEY'}
                  </strong>
                </span>
              </span>
              {snapshots.length > 0 && (
                <span className="text-[11px] font-mono text-stone-500">
                  Снимков в D1: {snapshots.length}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => setShowServerGuide(v => !v)}
              className="text-[#8E1B32] hover:underline font-semibold inline-flex items-center gap-1"
            >
              <span>{showServerGuide ? 'Скрыть инструкцию' : 'Как включить авто-сбор раз в неделю'}</span>
              {showServerGuide ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
            </button>
          </div>

          {showServerGuide && (
            <div className="pt-2 border-t border-stone-200 text-[11px] text-stone-600 space-y-1.5 leading-relaxed">
              <p>1. В Google Cloud (проект <code className="bg-white px-1 rounded border border-stone-200">gen-lang-client-0608317359</code>) включите <strong>Google Search Console API</strong> и создайте Service Account JSON-ключ.</p>
              <p>2. В Search Console для <code className="bg-white px-1 rounded border border-stone-200">aneri.lv</code> → «Настройки → Пользователи и разрешения» добавьте email этого Service Account с правом <strong>Полный / Ограниченный доступ</strong>.</p>
              <p>3. В Cloudflare Pages → Settings → Environment Variables сохраните секреты <code className="bg-white px-1 rounded border border-stone-200">GSC_CLIENT_EMAIL</code>, <code className="bg-white px-1 rounded border border-stone-200">GSC_PRIVATE_KEY</code> и <code className="bg-white px-1 rounded border border-stone-200">CRON_SECRET</code>.</p>
              <p>4. Для запуска без вашего захода каждый понедельник в 08:00 (Рига) выполните один раз <code className="bg-white px-1 rounded border border-stone-200">npx wrangler deploy -c wrangler.gsc-cron.jsonc</code> или вызывайте <code className="bg-white px-1 rounded border border-stone-200">POST /api/cron/gsc-sync</code>.</p>
            </div>
          )}

          {snapshots.length > 0 && (
            <div className="pt-2 border-t border-stone-200 flex flex-wrap items-center gap-2">
              <span className="text-[11px] text-stone-500 font-semibold">История снимков D1:</span>
              {snapshots.slice(0, 6).map(snap => (
                <button
                  key={snap.id}
                  type="button"
                  onClick={() => {
                    setAnalysis(snap.analysis);
                    setAnalysisSource('d1_snapshot');
                  }}
                  className={`px-2 py-1 rounded-lg text-[11px] font-mono border transition-colors ${
                    analysis?.endDate === snap.endDate && analysisSource === 'd1_snapshot'
                      ? 'bg-[#8E1B32] text-white border-[#8E1B32]'
                      : 'bg-white hover:bg-stone-100 text-stone-700 border-stone-200'
                  }`}
                >
                  {snap.endDate} ({snap.periodDays}d · {snap.countryFilter})
                </button>
              ))}
            </div>
          )}
        </div>

        {gscError && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-xs flex items-start gap-2.5">
            <AlertCircle size={16} className="text-rose-600 shrink-0 mt-0.5" />
            <span>{gscError}</span>
          </div>
        )}
      </div>

      {/* 2. Empty Prompt if no data loaded yet */}
      {!analysis && !isLoadingGsc && (
        <div className="bg-white rounded-2xl p-8 border border-stone-200 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center mx-auto text-[#8E1B32]">
            <Search size={22} />
          </div>
          <div className="space-y-1 max-w-md mx-auto">
            <h3 className="text-base font-serif font-bold text-stone-900">
              Загрузите живую статистику aneri.lv из Google Search Console
            </h3>
            <p className="text-xs text-stone-600 leading-relaxed">
              Нажмите «Sign in with Google» выше, чтобы увидеть реальные поисковые запросы по Риге и Латвии, позиции, клики, слабые места и готовый SEO-бриф для ИИ.
            </p>
          </div>
          <div className="pt-1">
            <GoogleSignInButton onClick={onGoogleSignIn} disabled={isSigningInGsc} />
          </div>
        </div>
      )}

      {/* 3. Live Analysis Dashboard */}
      {analysis && (
        <>
          {/* 1-Click Brief Bar */}
          <div className="bg-gradient-to-r from-stone-900 to-stone-800 text-white rounded-2xl p-5 shadow-sm border border-stone-700 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs text-rose-300 font-semibold">
                <Sparkles size={14} />
                <span>
                  {analysis.siteUrl} · {analysis.startDate} — {analysis.endDate} ({analysis.periodDays} дн. · {analysis.countryFilter})
                </span>
              </div>
              <p className="text-sm font-medium text-stone-100">
                Передайте реальные позиции из Google Search Console прямо в чат AI Studio за 1 секунду — без переписывания вручную.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopyBrief}
                className="px-4 py-2.5 rounded-xl bg-[#8E1B32] hover:bg-rose-700 text-white text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2 transition-colors shadow-sm"
              >
                {briefCopied ? <Check size={15} /> : <Copy size={15} />}
                <span>{briefCopied ? 'Скопировано!' : 'Скопировать недельный SEO-бриф для ИИ'}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowBriefPreview(v => !v)}
                className="px-3.5 py-2.5 rounded-xl bg-stone-800 hover:bg-stone-700 border border-stone-600 text-stone-200 text-xs font-semibold transition-colors"
              >
                {showBriefPreview ? 'Скрыть текст' : 'Открыть текст'}
              </button>
            </div>
          </div>

          {showBriefPreview && (
            <div className="bg-white rounded-2xl p-4 border border-stone-200 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-stone-700">Готовый Markdown SEO-бриф (вставьте в чат AI Studio):</span>
                <button
                  type="button"
                  onClick={handleCopyBrief}
                  className="text-[#8E1B32] font-semibold hover:underline"
                >
                  Копировать ещё раз
                </button>
              </div>
              <textarea
                readOnly
                rows={12}
                value={briefMarkdown}
                className="w-full p-3 bg-stone-50 border border-stone-200 rounded-xl font-mono text-[11px] text-stone-800 focus:outline-none"
              />
            </div>
          )}

          {/* KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="bg-white rounded-2xl p-4 border border-stone-200 shadow-sm space-y-1">
              <div className="flex items-center justify-between text-xs text-stone-500">
                <span>Клики</span>
                <MousePointerClick size={15} className="text-[#8E1B32]" />
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-2xl font-serif font-bold tabular-nums text-stone-900">
                  {analysis.overview.clicks}
                </span>
                {formatDeltaBadge(analysis.overview.clicksDeltaPct, '%')}
              </div>
              <p className="text-[11px] text-stone-400">Пред. период: {analysis.overview.prevClicks}</p>
            </div>

            <div className="bg-white rounded-2xl p-4 border border-stone-200 shadow-sm space-y-1">
              <div className="flex items-center justify-between text-xs text-stone-500">
                <span>Показы</span>
                <Eye size={15} className="text-[#8E1B32]" />
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-2xl font-serif font-bold tabular-nums text-stone-900">
                  {analysis.overview.impressions}
                </span>
                {formatDeltaBadge(analysis.overview.impressionsDeltaPct, '%')}
              </div>
              <p className="text-[11px] text-stone-400">Пред. период: {analysis.overview.prevImpressions}</p>
            </div>

            <div className="bg-white rounded-2xl p-4 border border-stone-200 shadow-sm space-y-1">
              <div className="flex items-center justify-between text-xs text-stone-500">
                <span>Средний CTR</span>
                <TrendingUp size={15} className="text-[#8E1B32]" />
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-2xl font-serif font-bold tabular-nums text-stone-900">
                  {(analysis.overview.ctr * 100).toFixed(1)}%
                </span>
                {formatDeltaBadge(analysis.overview.ctrDeltaPp, ' п.п.')}
              </div>
              <p className="text-[11px] text-stone-400">
                Пред. период: {(analysis.overview.prevCtr * 100).toFixed(1)}%
              </p>
            </div>

            <div className="bg-white rounded-2xl p-4 border border-stone-200 shadow-sm space-y-1">
              <div className="flex items-center justify-between text-xs text-stone-500">
                <span>Средняя позиция</span>
                <BarChart3 size={15} className="text-[#8E1B32]" />
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-2xl font-serif font-bold tabular-nums text-stone-900">
                  {analysis.overview.avgPosition}
                </span>
                {formatDeltaBadge(analysis.overview.positionDelta)}
              </div>
              <p className="text-[11px] text-stone-400">
                ТОП-3: {analysis.overview.top3Queries} · ТОП-10: {analysis.overview.top10Queries}
              </p>
            </div>

            <div className="bg-white rounded-2xl p-4 border border-stone-200 shadow-sm space-y-1">
              <div className="flex items-center justify-between text-xs text-stone-500">
                <span>Охват: вся Рига</span>
                <MapPin size={15} className="text-[#8E1B32]" />
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-2xl font-serif font-bold tabular-nums text-stone-900">
                  {analysis.overview.rigaNonKengaragsCount}
                </span>
                <span className="text-[11px] font-mono text-stone-500">
                  Кенг: {analysis.overview.kengaragsQueriesCount}
                </span>
              </div>
              <p className="text-[11px] text-stone-400">
                Всего запросов: {analysis.overview.totalQueries}
              </p>
            </div>
          </div>

          {/* Opportunities & Queries Explorer */}
          <div className="bg-white rounded-2xl p-5 border border-stone-200 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 pb-3">
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'quickWins' as InsightSubTab, label: `Точки роста 4–18 (${analysis.quickWins.length})`, icon: <TrendingUp size={13} /> },
                  { id: 'lowCtr' as InsightSubTab, label: `Низкий CTR (${analysis.lowCtrOpportunities.length})`, icon: <AlertTriangle size={13} /> },
                  { id: 'rigaGaps' as InsightSubTab, label: `Выход на всю Ригу (${analysis.rigaExpansionGaps.length})`, icon: <MapPin size={13} /> },
                  { id: 'allQueries' as InsightSubTab, label: `Все запросы (${analysis.allQueries.length})`, icon: <Search size={13} /> },
                  { id: 'pages' as InsightSubTab, label: `Страницы (${analysis.pages.length})`, icon: <Layers size={13} /> },
                  { id: 'indexing' as InsightSubTab, label: 'Индексация & Sitemap', icon: <FileSearch size={13} /> }
                ].map(t => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSubTab(t.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                      subTab === t.id
                        ? 'bg-[#8E1B32] text-white shadow-sm'
                        : 'bg-stone-100 hover:bg-stone-200 text-stone-700'
                    }`}
                  >
                    {t.icon}
                    <span>{t.label}</span>
                  </button>
                ))}
              </div>

              {subTab === 'allQueries' && (
                <div className="relative min-w-[220px]">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                  <input
                    type="text"
                    value={querySearch}
                    onChange={e => setQuerySearch(e.target.value)}
                    placeholder="Фильтр по запросу или URL..."
                    className="w-full pl-8 pr-3 py-1.5 bg-stone-50 border border-stone-200 rounded-xl text-xs text-stone-800 focus:outline-none focus:border-primary"
                  />
                </div>
              )}
            </div>

            {subTab === 'quickWins' &&
              renderQueryRows(
                analysis.quickWins,
                'Нет запросов в зоне 4–18 с достаточным объёмом показов за выбранный период.'
              )}

            {subTab === 'lowCtr' &&
              renderQueryRows(
                analysis.lowCtrOpportunities,
                'Отлично! Запросов в ТОП-10 с просевшим CTR не найдено.'
              )}

            {subTab === 'rigaGaps' &&
              renderQueryRows(
                analysis.rigaExpansionGaps,
                'Выберите период 28 дней / Все страны, чтобы увидеть больше общегородских запросов по Риге.'
              )}

            {subTab === 'allQueries' && (
              <div className="space-y-4">
                {analysis.decliningQueries.length > 0 && !querySearch && (
                  <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 text-xs text-amber-900 space-y-1">
                    <div className="font-bold flex items-center gap-1.5">
                      <AlertTriangle size={14} className="text-amber-600" />
                      <span>Зафиксированы просадки позиций/кликов ({analysis.decliningQueries.length}):</span>
                    </div>
                    <p className="text-[11px] text-amber-800">
                      {analysis.decliningQueries
                        .slice(0, 5)
                        .map(d => `«${d.query}» (${d.positionDelta ?? 0} поз.)`)
                        .join(' · ')}
                    </p>
                  </div>
                )}
                {renderQueryRows(filteredAllQueries.slice(0, 100), 'Совпадений не найдено.')}
              </div>
            )}

            {subTab === 'pages' && (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-stone-200 text-stone-500 uppercase text-[10px] tracking-wider bg-stone-50">
                      <th className="py-2.5 px-3 font-bold">Страница сайта</th>
                      <th className="py-2.5 px-2 font-bold text-right">Позиция</th>
                      <th className="py-2.5 px-2 font-bold text-right">Динамика</th>
                      <th className="py-2.5 px-2 font-bold text-right">Показы</th>
                      <th className="py-2.5 px-2 font-bold text-right">Клики</th>
                      <th className="py-2.5 px-2 font-bold text-right">CTR</th>
                      <th className="py-2.5 px-3 font-bold text-right">Действие</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {analysis.pages.map((p, idx) => (
                      <tr key={`${p.page}-${idx}`} className="hover:bg-stone-50/80">
                        <td className="py-2.5 px-3 font-mono text-stone-800">
                          {toSafeHttpUrl(p.page) ? (
                            <a
                              href={toSafeHttpUrl(p.page)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="hover:text-[#8E1B32] inline-flex items-center gap-1"
                            >
                              <span>{p.path}</span>
                              <ExternalLink size={11} className="text-stone-400" />
                            </a>
                          ) : (
                            <span>{p.path}</span>
                          )}
                        </td>
                        <td className="py-2.5 px-2 text-right font-mono font-bold tabular-nums">
                          {p.position.toFixed(1)}
                        </td>
                        <td className="py-2.5 px-2 text-right">{formatDeltaBadge(p.positionDelta)}</td>
                        <td className="py-2.5 px-2 text-right font-mono tabular-nums">{p.impressions}</td>
                        <td className="py-2.5 px-2 text-right font-mono font-semibold tabular-nums">{p.clicks}</td>
                        <td className="py-2.5 px-2 text-right font-mono tabular-nums">{(p.ctr * 100).toFixed(1)}%</td>
                        <td className="py-2.5 px-3 text-right">
                          {!isSandboxOnly && (
                            <button
                              type="button"
                              onClick={() => jumpToMetaEditor(p.path)}
                              className="px-2.5 py-1 rounded-lg bg-stone-100 hover:bg-rose-50 hover:text-[#8E1B32] text-stone-700 border border-stone-200 text-[11px] font-semibold inline-flex items-center gap-1"
                            >
                              <Edit3 size={11} /> Изменить Meta
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {subTab === 'indexing' && (
              <div className="space-y-6">
                {/* Sitemaps Status */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-stone-500">
                    Файлы Sitemap в Google Search Console
                  </h4>
                  {sitemaps.length === 0 ? (
                    <p className="text-xs text-stone-500">
                      Войдите через Google (Sign in with Google), чтобы проверить статус <code className="bg-stone-100 px-1 rounded">sitemap.xml</code>.
                    </p>
                  ) : (
                    <div className="grid sm:grid-cols-2 gap-3">
                      {sitemaps.map(sm => (
                        <div key={sm.path} className="p-3 rounded-xl bg-stone-50 border border-stone-200 text-xs space-y-1">
                          <div className="font-mono font-semibold text-stone-900 break-all">{sm.path}</div>
                          <div className="text-[11px] text-stone-600 flex flex-wrap gap-3">
                            <span>Загружен Google: {sm.lastDownloaded ? sm.lastDownloaded.slice(0, 10) : '—'}</span>
                            <span>Ошибки: {sm.errors || '0'}</span>
                            <span>Предупреждения: {sm.warnings || '0'}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Live URL Inspection API */}
                <div className="space-y-3 pt-4 border-t border-stone-100">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-stone-500">
                    Проверка индексации страницы (URL Inspection API)
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    <input
                      type="url"
                      value={inspectTargetUrl}
                      onChange={e => setInspectTargetUrl(e.target.value)}
                      placeholder="https://aneri.lv/frizetava-riga"
                      className="flex-1 min-w-[240px] px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl font-mono text-xs text-stone-800 focus:outline-none focus:border-primary"
                    />
                    <button
                      type="button"
                      onClick={handleInspectUrl}
                      disabled={isInspecting || !gscToken}
                      className="px-4 py-2 rounded-xl bg-stone-900 hover:bg-[#8E1B32] disabled:opacity-50 text-white text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5 transition-colors"
                    >
                      <FileSearch size={14} />
                      <span>{isInspecting ? 'Проверка...' : 'Проверить URL'}</span>
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {[
                      'https://aneri.lv/',
                      'https://aneri.lv/frizetava-riga',
                      'https://aneri.lv/ru/parikmaherskaya-riga',
                      'https://aneri.lv/manikirs-pedikirs-riga',
                      'https://aneri.lv/prices'
                    ].map(u => (
                      <button
                        key={u}
                        type="button"
                        onClick={() => setInspectTargetUrl(u)}
                        className="px-2 py-1 rounded-lg bg-stone-100 hover:bg-stone-200 text-[11px] font-mono text-stone-700"
                      >
                        {u.replace('https://aneri.lv', '') || '/'}
                      </button>
                    ))}
                  </div>

                  {inspectionData?.inspectionResult?.indexStatusResult && (
                    <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 text-xs space-y-2">
                      {(() => {
                        const idxRes = inspectionData.inspectionResult!.indexStatusResult!;
                        const isPass = idxRes.verdict === 'PASS';
                        return (
                          <>
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className={`px-2.5 py-1 rounded-lg font-bold ${
                                  isPass ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                                }`}
                              >
                                Вердикт Google: {idxRes.verdict} — {idxRes.coverageState}
                              </span>
                              {toSafeHttpUrl(inspectionData.inspectionResult?.inspectionResultLink) && (
                                <a
                                  href={toSafeHttpUrl(inspectionData.inspectionResult?.inspectionResultLink)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-[#8E1B32] hover:underline inline-flex items-center gap-1 font-semibold"
                                >
                                  Открыть в Search Console <ExternalLink size={12} />
                                </a>
                              )}
                            </div>
                            <div className="grid sm:grid-cols-2 gap-2 text-[11px] text-stone-700 pt-1">
                              <div>robots.txt: <strong>{idxRes.robotsTxtState || '—'}</strong></div>
                              <div>Индексация: <strong>{idxRes.indexingState || '—'}</strong></div>
                              <div>Последнее сканирование: <strong>{idxRes.lastCrawlTime || '—'}</strong></div>
                              <div>Робот: <strong>{idxRes.crawledAs || '—'}</strong></div>
                              <div className="sm:col-span-2 font-mono">
                                Canonical Google: <strong>{idxRes.googleCanonical || '—'}</strong>
                              </div>
                            </div>
                          </>
                        );
                      })()}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </>
      )}

      {/* 4. Live D1 SEO Overrides Editor (Zero-Rebuild Title/Description/H1 Updates) */}
      <div
        id="seo-override-editor"
        className="bg-white rounded-2xl p-6 shadow-sm border border-stone-200 space-y-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-stone-100">
          <div className="space-y-1 max-w-2xl">
            <h3 className="text-lg font-serif font-bold text-stone-900 flex items-center gap-2">
              <Edit3 size={18} className="text-[#8E1B32] shrink-0" />
              <span>Быстрые SEO-правки без пересборки сайта (Cloudflare D1 + Edge)</span>
            </h3>
            <p className="text-xs text-stone-600 leading-relaxed">
              Переопределяет <code className="bg-stone-100 px-1 rounded">Title</code>, <code className="bg-stone-100 px-1 rounded">Description</code>, <code className="bg-stone-100 px-1 rounded">Keywords</code> и <code className="bg-stone-100 px-1 rounded">H1</code> прямо на уровне сервера Cloudflare — мгновенно для Googlebot и посетителей без нового деплоя.
            </p>
          </div>
          {isSandboxOnly && (
            <span className="text-[11px] px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 font-semibold">
              Только просмотр в песочнице (сохранение в D1 на aneri.lv/admin)
            </span>
          )}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4 text-xs">
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="seo-route-select" className="block text-stone-500 font-bold uppercase mb-1.5">
                  Выбрать страницу из списка
                </label>
                <select
                  id="seo-route-select"
                  value={PRESET_SEO_ROUTES.some(r => r.path === selectedOverridePath) ? selectedOverridePath : ''}
                  onChange={e => {
                    if (e.target.value) setSelectedOverridePath(e.target.value);
                  }}
                  className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl text-stone-800 focus:outline-none focus:border-primary"
                >
                  <option value="">Произвольный путь...</option>
                  {PRESET_SEO_ROUTES.map(r => (
                    <option key={r.path} value={r.path}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="seo-route-input" className="block text-stone-500 font-bold uppercase mb-1.5">
                  Путь URL (route_path)
                </label>
                <input
                  id="seo-route-input"
                  type="text"
                  value={selectedOverridePath}
                  onChange={e => setSelectedOverridePath(e.target.value)}
                  placeholder="/frizetava-riga"
                  className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl font-mono text-stone-800 focus:outline-none focus:border-primary"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="seo-title-input" className="text-stone-500 font-bold uppercase">
                  SEO Title (оптимально 50–65 символов)
                </label>
                <span className={`font-mono text-[11px] ${draftTitle.length > 68 ? 'text-amber-600 font-bold' : 'text-stone-400'}`}>
                  {draftTitle.length} симв.
                </span>
              </div>
              <input
                id="seo-title-input"
                type="text"
                value={draftTitle}
                onChange={e => setDraftTitle(e.target.value)}
                maxLength={180}
                className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl text-stone-900 font-medium focus:outline-none focus:border-primary"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="seo-desc-input" className="text-stone-500 font-bold uppercase">
                  Meta Description (оптимально 120–160 символов)
                </label>
                <span className={`font-mono text-[11px] ${draftDescription.length > 165 ? 'text-amber-600 font-bold' : 'text-stone-400'}`}>
                  {draftDescription.length} симв.
                </span>
              </div>
              <textarea
                id="seo-desc-input"
                rows={3}
                value={draftDescription}
                onChange={e => setDraftDescription(e.target.value)}
                maxLength={320}
                className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl text-stone-900 focus:outline-none focus:border-primary"
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="seo-h1-input" className="block text-stone-500 font-bold uppercase mb-1.5">
                  H1 (Edge SSR)
                </label>
                <input
                  id="seo-h1-input"
                  type="text"
                  value={draftH1}
                  onChange={e => setDraftH1(e.target.value)}
                  maxLength={200}
                  className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl text-stone-800 focus:outline-none focus:border-primary"
                />
              </div>
              <div>
                <label htmlFor="seo-keywords-input" className="block text-stone-500 font-bold uppercase mb-1.5">
                  Meta Keywords
                </label>
                <input
                  id="seo-keywords-input"
                  type="text"
                  value={draftKeywords}
                  onChange={e => setDraftKeywords(e.target.value)}
                  maxLength={320}
                  className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl text-stone-800 focus:outline-none focus:border-primary"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  const defaults = getEdgeSeoPayload(selectedOverridePath);
                  setDraftTitle(defaults.title || '');
                  setDraftDescription(defaults.description || '');
                  setDraftKeywords(defaults.keywords || '');
                  setDraftH1(defaults.h1 || '');
                }}
                className="px-3.5 py-2 rounded-xl border border-stone-200 bg-stone-50 hover:bg-stone-100 text-stone-600 text-xs font-semibold"
              >
                Сбросить к стандарту
              </button>
              <button
                type="button"
                onClick={handleSaveSeoOverride}
                disabled={isSavingOverride || isSandboxOnly || !isD1Live}
                className="px-5 py-2.5 rounded-xl bg-primary hover:bg-rose-700 disabled:opacity-50 text-white text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5 transition-colors shadow-sm"
              >
                <Check size={14} />
                <span>{isSavingOverride ? 'Сохранение...' : 'Сохранить в D1 (Живой сайт)'}</span>
              </button>
            </div>
          </div>

          {/* Active Overrides List */}
          <div className="bg-stone-50 rounded-2xl p-4 border border-stone-200 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-stone-600">
              Активные правки в D1 ({overridesList.length})
            </h4>
            {overridesList.length === 0 ? (
              <p className="text-xs text-stone-500 leading-relaxed">
                Пока используются встроенные SEO-настройки кода. Любая сохранённая здесь правка сразу переопределит теги страницы в Cloudflare.
              </p>
            ) : (
              <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                {overridesList.map(item => (
                  <div
                    key={item.route_path}
                    className={`p-3 rounded-xl border text-xs space-y-1.5 transition-colors ${
                      selectedOverridePath === item.route_path
                        ? 'bg-white border-[#8E1B32] shadow-sm'
                        : 'bg-white border-stone-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedOverridePath(item.route_path)}
                        className="font-mono font-bold text-[#8E1B32] hover:underline truncate text-left"
                      >
                        {item.route_path}
                      </button>
                      {confirmDeleteRoute === item.route_path ? (
                        <div className="inline-flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleDeleteSeoOverride(item.route_path)}
                            className="px-2 py-0.5 rounded bg-rose-600 text-white text-[10px] font-bold"
                          >
                            Да
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteRoute(null)}
                            className="px-2 py-0.5 rounded bg-stone-200 text-stone-700 text-[10px] font-bold"
                          >
                            Нет
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteRoute(item.route_path)}
                          title="Удалить переопределение"
                          className="text-stone-400 hover:text-rose-600 shrink-0"
                        >
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>
                    {item.title && (
                      <p className="text-[11px] text-stone-700 line-clamp-2 font-medium">{item.title}</p>
                    )}
                    {item.updated_at && (
                      <p className="text-[10px] font-mono text-stone-400">{item.updated_at}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SeoGrowthTab;
