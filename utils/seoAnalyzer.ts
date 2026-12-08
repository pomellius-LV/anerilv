export interface GscMetricRow {
  keys: string[];
  clicks: number;
  impressions: number;
  ctr: number; // 0..1
  position: number;
}

export interface AnalyzedQueryItem {
  query: string;
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
  prevClicks: number;
  prevImpressions: number;
  prevPosition: number | null;
  positionDelta: number | null; // positive = improved (moved closer to #1), negative = dropped
  clicksDelta: number;
  topPage?: string;
  competingPages?: string[];
  hasRigaIntent: boolean;
  hasKengaragsIntent: boolean;
  opportunityScore: number;
  recommendation: string;
  suggestedRoute?: string;
}

export interface AnalyzedPageItem {
  page: string;
  path: string;
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
  prevClicks: number;
  prevImpressions: number;
  prevPosition: number | null;
  positionDelta: number | null;
  clicksDelta: number;
}

export interface GscOverviewStats {
  clicks: number;
  impressions: number;
  ctr: number;
  avgPosition: number;
  prevClicks: number;
  prevImpressions: number;
  prevCtr: number;
  prevAvgPosition: number;
  clicksDeltaPct: number | null;
  impressionsDeltaPct: number | null;
  ctrDeltaPp: number;
  positionDelta: number | null;
  totalQueries: number;
  top3Queries: number;
  top10Queries: number;
  rigaQueriesCount: number;
  rigaNonKengaragsCount: number;
  kengaragsQueriesCount: number;
}

export interface GscAnalysisResult {
  siteUrl: string;
  periodDays: number;
  countryFilter: 'ALL' | 'LVA';
  startDate: string;
  endDate: string;
  prevStartDate: string;
  prevEndDate: string;
  overview: GscOverviewStats;
  quickWins: AnalyzedQueryItem[];      // Positions 3.5 .. 18 with impressions upside
  lowCtrOpportunities: AnalyzedQueryItem[]; // Top 10 positions with low CTR
  rigaExpansionGaps: AnalyzedQueryItem[];   // Non-Kengarags Riga intent queries needing top-3 push
  decliningQueries: AnalyzedQueryItem[];    // Position dropped >= 1.5 or significant clicks drop
  cannibalizedQueries: AnalyzedQueryItem[]; // Queries split across 2+ competing pages
  allQueries: AnalyzedQueryItem[];
  pages: AnalyzedPageItem[];
}

export interface GscDateRanges {
  startDate: string;
  endDate: string;
  prevStartDate: string;
  prevEndDate: string;
}

function formatDateIso(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/**
 * GSC Search Analytics lags ~2 days behind real-time.
 * Computes clean non-overlapping Current & Previous periods in UTC.
 */
export function getGscDateRanges(periodDays: 7 | 28 = 28): GscDateRanges {
  const today = new Date();
  const end = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
  end.setUTCDate(end.getUTCDate() - 2);

  const start = new Date(end);
  start.setUTCDate(start.getUTCDate() - (periodDays - 1));

  const prevEnd = new Date(start);
  prevEnd.setUTCDate(prevEnd.getUTCDate() - 1);

  const prevStart = new Date(prevEnd);
  prevStart.setUTCDate(prevStart.getUTCDate() - (periodDays - 1));

  return {
    startDate: formatDateIso(start),
    endDate: formatDateIso(end),
    prevStartDate: formatDateIso(prevStart),
    prevEndDate: formatDateIso(prevEnd)
  };
}

const RIGA_INTENT_REGEX = /\b(rig[aāu]?|riig[aā]|риг[аеуи]?)\b/i;
const KENGARAGS_INTENT_REGEX = /(kengarag|ķengarag|кенгараг)/i;

function suggestRouteForQuery(query: string): string {
  const q = query.toLowerCase();
  if (/(friz|matu|griez|kraso|krāso|airtouch|keratin|стриж|покрас|волос|парикмах|hair)/i.test(q)) {
    return q.match(/[а-яё]/i)
      ? '/ru/parikmaherskaya-riga'
      : q.match(/\b(hair|cut|salon)\b/i) && !q.match(/\b(riga|rīga)\b/)
      ? '/en/hair-salon-riga'
      : '/frizetava-riga';
  }
  if (/(manik|pedik|gelish|gellak|nagu|маник|педик|гель|ногт|nail)/i.test(q)) {
    return q.match(/[а-яё]/i) ? '/ru/manikyur-pedikyur-riga' : '/manikirs-pedikirs-riga';
  }
  if (/(kosmet|sejas|tīr|pīling|prx|пилин|чистк|косметолог|мезотер|facial)/i.test(q)) {
    return q.match(/[а-яё]/i) ? '/ru/kosmetologiya-riga' : '/kosmetologija-riga';
  }
  if (/(permanent|uzac|lūp|перманент|бровей|губ|татуаж)/i.test(q)) {
    return q.match(/[а-яё]/i) ? '/ru/permanentnyj-makiyazh-riga' : '/permanentais-grims-riga';
  }
  if (/(vaks|bikini|epil|вакс|депил|эпил|шугар|wax)/i.test(q)) {
    return q.match(/[а-яё]/i) ? '/ru/vaksaciya-riga' : '/vaksacija-riga';
  }
  if (/(solār|solar|sauļo|ergoline|соляр|загар|абонемент)/i.test(q)) {
    return q.match(/[а-яё]/i) ? '/ru/solyarij-riga' : '/solarijs-riga';
  }
  if (/(cen|cēn|cena|cenrad|прайс|цен[аы]|price)/i.test(q)) {
    return q.match(/[а-яё]/i) ? '/ru/prices' : '/prices';
  }
  return '/';
}

function summarizeTotals(rows: GscMetricRow[]): {
  clicks: number;
  impressions: number;
  ctr: number;
  avgPosition: number;
} {
  let clicks = 0;
  let impressions = 0;
  let weightedPosSum = 0;

  for (const row of rows) {
    clicks += row.clicks || 0;
    const imp = row.impressions || 0;
    impressions += imp;
    weightedPosSum += (row.position || 0) * imp;
  }

  return {
    clicks,
    impressions,
    ctr: impressions > 0 ? clicks / impressions : 0,
    avgPosition: impressions > 0 ? weightedPosSum / impressions : 0
  };
}

function extractPathFromUrl(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl);
    return parsed.pathname || '/';
  } catch {
    return rawUrl.startsWith('/') ? rawUrl : `/${rawUrl}`;
  }
}

export function analyzeGscPerformance(params: {
  siteUrl: string;
  periodDays: number;
  countryFilter: 'ALL' | 'LVA';
  startDate: string;
  endDate: string;
  prevStartDate: string;
  prevEndDate: string;
  currentQueries: GscMetricRow[];
  prevQueries: GscMetricRow[];
  currentPages: GscMetricRow[];
  prevPages: GscMetricRow[];
  queryPagePairs?: GscMetricRow[];
}): GscAnalysisResult {
  const {
    siteUrl,
    periodDays,
    countryFilter,
    startDate,
    endDate,
    prevStartDate,
    prevEndDate,
    currentQueries,
    prevQueries,
    currentPages,
    prevPages,
    queryPagePairs = []
  } = params;

  const prevQueryMap = new Map<string, GscMetricRow>();
  for (const row of prevQueries) {
    const k = (row.keys?.[0] || '').trim().toLowerCase();
    if (k) prevQueryMap.set(k, row);
  }

  const prevPageMap = new Map<string, GscMetricRow>();
  for (const row of prevPages) {
    const p = (row.keys?.[0] || '').trim();
    if (p) prevPageMap.set(p, row);
  }

  // Group competing pages per query
  const pagesByQuery = new Map<string, Array<{ page: string; impressions: number; clicks: number }>>();
  for (const pair of queryPagePairs) {
    const q = (pair.keys?.[0] || '').trim().toLowerCase();
    const p = (pair.keys?.[1] || '').trim();
    if (!q || !p) continue;
    const list = pagesByQuery.get(q) || [];
    list.push({ page: p, impressions: pair.impressions || 0, clicks: pair.clicks || 0 });
    pagesByQuery.set(q, list);
  }

  let top3Queries = 0;
  let top10Queries = 0;
  let rigaQueriesCount = 0;
  let rigaNonKengaragsCount = 0;
  let kengaragsQueriesCount = 0;

  const allQueries: AnalyzedQueryItem[] = currentQueries.map(row => {
    const query = (row.keys?.[0] || '').trim();
    const qKey = query.toLowerCase();
    const prev = prevQueryMap.get(qKey);

    const prevClicks = prev?.clicks || 0;
    const prevImpressions = prev?.impressions || 0;
    const prevPosition = prev ? Number(prev.position.toFixed(1)) : null;

    // Positive delta means position improved (e.g. 8 -> 5 => +3.0)
    const positionDelta = prev ? Number((prev.position - row.position).toFixed(1)) : null;
    const clicksDelta = (row.clicks || 0) - prevClicks;

    const pageEntries = (pagesByQuery.get(qKey) || []).sort(
      (a, b) => b.impressions - a.impressions || b.clicks - a.clicks
    );
    const topPage = pageEntries[0]?.page;
    const competingPages = pageEntries.filter(p => p.impressions >= 2).map(p => extractPathFromUrl(p.page));

    const hasRigaIntent = RIGA_INTENT_REGEX.test(query);
    const hasKengaragsIntent = KENGARAGS_INTENT_REGEX.test(query);

    if (row.position <= 3.4) top3Queries++;
    if (row.position <= 10.4) top10Queries++;
    if (hasRigaIntent) rigaQueriesCount++;
    if (hasKengaragsIntent) kengaragsQueriesCount++;
    if (hasRigaIntent && !hasKengaragsIntent) rigaNonKengaragsCount++;

    const suggestedRoute = suggestRouteForQuery(query);

    // Opportunity scoring for prioritization
    const targetCtr = row.position <= 3 ? 0.18 : row.position <= 6 ? 0.08 : 0.04;
    const ctrGap = Math.max(0.01, targetCtr - (row.ctr || 0));
    const rigaBoost = hasRigaIntent && !hasKengaragsIntent ? 1.4 : 1;
    const opportunityScore = Math.round((row.impressions || 0) * ctrGap * 10 * rigaBoost);

    let recommendation = 'Отслеживать динамику';
    if (row.position >= 3.5 && row.position <= 18) {
      recommendation = `Усилить H1/Title и внутренние ссылки на ${suggestedRoute} для прорыва в ТОП-3`;
    } else if (row.position <= 10.4 && row.ctr < 0.035 && row.impressions >= 10) {
      recommendation = `Переписать Title и Description (добавить цены, бесплатную парковку, 7-й трамвай) для роста CTR`;
    } else if (hasRigaIntent && !hasKengaragsIntent && row.position > 3) {
      recommendation = `Добавить общегородской акцент «для всей Риги» и блок FAQ на ${suggestedRoute}`;
    } else if (competingPages.length >= 2) {
      recommendation = `Каннибализация: запрос делится между ${competingPages.slice(0, 2).join(' и ')}`;
    } else if (positionDelta !== null && positionDelta <= -1.5) {
      recommendation = `Просадка на ${Math.abs(positionDelta)} поз. — обновить контент и проверить индексацию`;
    }

    return {
      query,
      clicks: row.clicks || 0,
      impressions: row.impressions || 0,
      ctr: row.ctr || 0,
      position: Number((row.position || 0).toFixed(1)),
      prevClicks,
      prevImpressions,
      prevPosition,
      positionDelta,
      clicksDelta,
      topPage: topPage ? extractPathFromUrl(topPage) : undefined,
      competingPages: competingPages.length >= 2 ? competingPages : undefined,
      hasRigaIntent,
      hasKengaragsIntent,
      opportunityScore,
      recommendation,
      suggestedRoute
    };
  });

  // Sort Quick Wins (positions 3.5..18)
  const quickWins = allQueries
    .filter(q => q.position >= 3.5 && q.position <= 18 && q.impressions >= 3)
    .sort((a, b) => b.opportunityScore - a.opportunityScore || b.impressions - a.impressions)
    .slice(0, 25);

  // Low CTR Opportunities (top 10 with >= 10 impressions and CTR < 4%)
  const lowCtrOpportunities = allQueries
    .filter(q => q.position <= 10.5 && q.impressions >= 10 && q.ctr < 0.04)
    .sort((a, b) => b.impressions - a.impressions || a.ctr - b.ctr)
    .slice(0, 25);

  // Riga Expansion Gaps (queries with Riga intent without Kengarags, position > 3 or landing on '/')
  const rigaExpansionGaps = allQueries
    .filter(
      q =>
        q.hasRigaIntent &&
        !q.hasKengaragsIntent &&
        (q.position > 3.2 || (q.topPage === '/' && q.suggestedRoute !== '/'))
    )
    .sort((a, b) => b.impressions - a.impressions || a.position - b.position)
    .slice(0, 25);

  // Declining Queries
  const decliningQueries = allQueries
    .filter(
      q =>
        (q.positionDelta !== null && q.positionDelta <= -1.5 && (q.impressions >= 5 || q.prevImpressions >= 5)) ||
        q.clicksDelta <= -3
    )
    .sort((a, b) => (a.positionDelta || 0) - (b.positionDelta || 0) || a.clicksDelta - b.clicksDelta)
    .slice(0, 25);

  // Cannibalization
  const cannibalizedQueries = allQueries
    .filter(q => q.competingPages && q.competingPages.length >= 2)
    .sort((a, b) => b.impressions - a.impressions)
    .slice(0, 20);

  // Analyzed Pages
  const pages: AnalyzedPageItem[] = currentPages
    .map(row => {
      const page = (row.keys?.[0] || '').trim();
      const prev = prevPageMap.get(page);
      const prevClicks = prev?.clicks || 0;
      const prevImpressions = prev?.impressions || 0;
      const prevPosition = prev ? Number(prev.position.toFixed(1)) : null;

      return {
        page,
        path: extractPathFromUrl(page),
        clicks: row.clicks || 0,
        impressions: row.impressions || 0,
        ctr: row.ctr || 0,
        position: Number((row.position || 0).toFixed(1)),
        prevClicks,
        prevImpressions,
        prevPosition,
        positionDelta: prev ? Number((prev.position - row.position).toFixed(1)) : null,
        clicksDelta: (row.clicks || 0) - prevClicks
      };
    })
    .sort((a, b) => b.impressions - a.impressions || b.clicks - a.clicks);

  // Use page-level or query-level sums (page-level tends to be less privacy-filtered, fall back to queries if empty)
  const currTotals = summarizeTotals(currentPages.length > 0 ? currentPages : currentQueries);
  const prevTotals = summarizeTotals(prevPages.length > 0 ? prevPages : prevQueries);

  const clicksDeltaPct =
    prevTotals.clicks > 0
      ? Number((((currTotals.clicks - prevTotals.clicks) / prevTotals.clicks) * 100).toFixed(1))
      : null;
  const impressionsDeltaPct =
    prevTotals.impressions > 0
      ? Number((((currTotals.impressions - prevTotals.impressions) / prevTotals.impressions) * 100).toFixed(1))
      : null;
  const ctrDeltaPp = Number(((currTotals.ctr - prevTotals.ctr) * 100).toFixed(2));
  const positionDelta =
    prevTotals.avgPosition > 0 && currTotals.avgPosition > 0
      ? Number((prevTotals.avgPosition - currTotals.avgPosition).toFixed(1))
      : null;

  return {
    siteUrl,
    periodDays,
    countryFilter,
    startDate,
    endDate,
    prevStartDate,
    prevEndDate,
    overview: {
      clicks: currTotals.clicks,
      impressions: currTotals.impressions,
      ctr: currTotals.ctr,
      avgPosition: Number(currTotals.avgPosition.toFixed(1)),
      prevClicks: prevTotals.clicks,
      prevImpressions: prevTotals.impressions,
      prevCtr: prevTotals.ctr,
      prevAvgPosition: Number(prevTotals.avgPosition.toFixed(1)),
      clicksDeltaPct,
      impressionsDeltaPct,
      ctrDeltaPp,
      positionDelta,
      totalQueries: allQueries.length,
      top3Queries,
      top10Queries,
      rigaQueriesCount,
      rigaNonKengaragsCount,
      kengaragsQueriesCount
    },
    quickWins,
    lowCtrOpportunities,
    rigaExpansionGaps,
    decliningQueries,
    cannibalizedQueries,
    allQueries: allQueries.sort((a, b) => b.clicks - a.clicks || b.impressions - a.impressions),
    pages
  };
}

export function generateWeeklySeoBriefMarkdown(
  analysis: GscAnalysisResult,
  activeOverrides: Array<{ route_path: string; title?: string | null; description?: string | null }> = []
): string {
  const { overview } = analysis;
  const fmtPct = (v: number) => `${(v * 100).toFixed(1)}%`;
  const fmtDelta = (v: number | null, suffix = '') =>
    v === null ? 'n/a' : `${v > 0 ? '+' : ''}${v}${suffix}`;

  const lines: string[] = [
    `# SEO-бриф Salons Aneri (${analysis.siteUrl})`,
    `Период: **${analysis.startDate} — ${analysis.endDate}** (${analysis.periodDays} дн., сравнение с ${analysis.prevStartDate} — ${analysis.prevEndDate}, регион: ${analysis.countryFilter})`,
    '',
    '## 1. Общие показатели',
    `- Клики: **${overview.clicks}** (${fmtDelta(overview.clicksDeltaPct, '%')})`,
    `- Показы: **${overview.impressions}** (${fmtDelta(overview.impressionsDeltaPct, '%')})`,
    `- Средний CTR: **${fmtPct(overview.ctr)}** (${overview.ctrDeltaPp > 0 ? '+' : ''}${overview.ctrDeltaPp} п.п.)`,
    `- Средняя позиция: **${overview.avgPosition}** (${fmtDelta(overview.positionDelta, ' поз.')})`,
    `- Запросы в ТОП-3 / ТОП-10: **${overview.top3Queries} / ${overview.top10Queries}** из ${overview.totalQueries}`,
    `- Запросы по Риге (без Кенгарагса / с Кенгарагсом): **${overview.rigaNonKengaragsCount} / ${overview.kengaragsQueriesCount}**`,
    ''
  ];

  if (analysis.quickWins.length > 0) {
    lines.push('## 2. Точки быстрого роста (позиции 4–18)');
    for (const q of analysis.quickWins.slice(0, 10)) {
      lines.push(
        `- «${q.query}» — поз. **${q.position}** (${fmtDelta(q.positionDelta)}), показы: ${q.impressions}, клики: ${q.clicks}, CTR: ${fmtPct(q.ctr)} → цель: \`${q.suggestedRoute || q.topPage || '/'}\``
      );
    }
    lines.push('');
  }

  if (analysis.lowCtrOpportunities.length > 0) {
    lines.push('## 3. Низкий CTR в ТОП-10 (нужно усилить Title / Description)');
    for (const q of analysis.lowCtrOpportunities.slice(0, 8)) {
      lines.push(
        `- «${q.query}» — поз. **${q.position}**, показы: ${q.impressions}, CTR: **${fmtPct(q.ctr)}** (страница: \`${q.topPage || q.suggestedRoute || '/'}\`)`
      );
    }
    lines.push('');
  }

  if (analysis.rigaExpansionGaps.length > 0) {
    lines.push('## 4. Запросы по всей Риге (расширение за пределы Кенгарагса)');
    for (const q of analysis.rigaExpansionGaps.slice(0, 10)) {
      lines.push(
        `- «${q.query}» — поз. **${q.position}**, показы: ${q.impressions}, сейчас ведёт на \`${q.topPage || 'n/a'}\` (рекомендуется: \`${q.suggestedRoute || '/'}\`)`
      );
    }
    lines.push('');
  }

  if (analysis.decliningQueries.length > 0) {
    lines.push('## 5. Просадки позиций / кликов');
    for (const q of analysis.decliningQueries.slice(0, 6)) {
      lines.push(
        `- «${q.query}» — поз. **${q.position}** (${fmtDelta(q.positionDelta)}), клики: ${q.clicks} (${fmtDelta(q.clicksDelta)})`
      );
    }
    lines.push('');
  }

  if (analysis.pages.length > 0) {
    lines.push('## 6. Топ-страницы сайта в поиске');
    for (const p of analysis.pages.slice(0, 10)) {
      lines.push(
        `- \`${p.path}\` — поз. ${p.position}, показы: ${p.impressions}, клики: ${p.clicks}, CTR: ${fmtPct(p.ctr)}`
      );
    }
    lines.push('');
  }

  if (activeOverrides.length > 0) {
    lines.push(`## 7. Активные SEO-переопределения в D1 (${activeOverrides.length})`);
    for (const ov of activeOverrides.slice(0, 10)) {
      lines.push(`- \`${ov.route_path}\` → Title: "${ov.title || '-'}"`);
    }
    lines.push('');
  }

  lines.push(
    'Задача для ИИ: проанализируй эти реальные данные Search Console, предложи улучшенные Title/Description для страниц с низким CTR и подготовь точечные правки контента/статей/FAQ для выхода в ТОП-1 по всей Риге.'
  );

  return lines.join('\n');
}
