// Cloudflare Pages Function: Automated Cron Trigger Webhook for Weekly GSC Sync
// POST /api/cron/gsc-sync
// Protected strictly by constant-time Bearer CRON_SECRET verification

import { GscEnv, runServiceAccountGscSync, sha256TimingSafeEqual } from '../../lib/gscServer';

const jsonHeaders = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store'
};

export const onRequestPost = async (context: { request: Request; env: GscEnv }) => {
  const { request, env } = context;

  const expectedSecret = env.CRON_SECRET?.trim();
  if (!expectedSecret) {
    return new Response(
      JSON.stringify({ ok: false, error: 'CRON_SECRET is not configured on the server' }),
      { status: 503, headers: jsonHeaders }
    );
  }

  const authHeader = request.headers.get('Authorization') || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token || !(await sha256TimingSafeEqual(token, expectedSecret))) {
    return new Response(JSON.stringify({ ok: false, error: 'Unauthorized cron trigger' }), {
      status: 401,
      headers: jsonHeaders
    });
  }

  try {
    // Pull both 7-day LVA (week-over-week Latvia) and 28-day ALL snapshots automatically
    const [weeklyLva, monthlyAll] = await Promise.all([
      runServiceAccountGscSync(env, {
        periodDays: 7,
        countryFilter: 'LVA',
        source: 'cron',
        createdBy: 'cron-scheduler'
      }),
      runServiceAccountGscSync(env, {
        periodDays: 28,
        countryFilter: 'ALL',
        source: 'cron',
        createdBy: 'cron-scheduler'
      })
    ]);

    return new Response(
      JSON.stringify({
        ok: true,
        snapshots: [weeklyLva.snapshotId, monthlyAll.snapshotId],
        weeklyClicks: weeklyLva.analysis.overview.clicks,
        weeklyImpressions: weeklyLva.analysis.overview.impressions,
        monthlyClicks: monthlyAll.analysis.overview.clicks,
        monthlyImpressions: monthlyAll.analysis.overview.impressions
      }),
      { status: 200, headers: jsonHeaders }
    );
  } catch (e: any) {
    return new Response(
      JSON.stringify({ ok: false, error: e?.message || 'Cron GSC sync failed' }),
      { status: 500, headers: jsonHeaders }
    );
  }
};
