// Cloudflare Pages Function: Protected Google Search Console Admin API
// GET /api/admin/gsc  -> returns server Service Account status + stored D1 snapshots
// POST /api/admin/gsc -> saves OAuth snapshot to D1 OR runs server-side Service Account sync

import {
  GscEnv,
  getLatestGscSnapshots,
  runServiceAccountGscSync,
  saveGscSnapshotToD1
} from '../../lib/gscServer';
import { GscAnalysisResult } from '../../../utils/seoAnalyzer';

const jsonHeaders = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store'
};

export const onRequestGet = async (context: { env: GscEnv }) => {
  const { env } = context;
  const serviceAccountConfigured = !!(env.GSC_CLIENT_EMAIL?.trim() && env.GSC_PRIVATE_KEY?.trim());
  const defaultSiteUrl = env.GSC_SITE_URL?.trim() || 'sc-domain:aneri.lv';

  if (!env.DB) {
    return new Response(
      JSON.stringify({
        ok: true,
        status: 'offline',
        serviceAccountConfigured,
        defaultSiteUrl,
        snapshots: []
      }),
      { status: 200, headers: jsonHeaders }
    );
  }

  try {
    const snapshots = await getLatestGscSnapshots(env.DB, 12);
    return new Response(
      JSON.stringify({
        ok: true,
        status: 'ok',
        serviceAccountConfigured,
        defaultSiteUrl,
        snapshots
      }),
      { status: 200, headers: jsonHeaders }
    );
  } catch (e: any) {
    return new Response(
      JSON.stringify({
        ok: false,
        error: e?.message || 'Failed to read GSC snapshots from D1'
      }),
      { status: 500, headers: jsonHeaders }
    );
  }
};

export const onRequestPost = async (context: {
  request: Request;
  env: GscEnv;
  data?: Record<string, unknown>;
}) => {
  const { request, env, data } = context;
  const adminEmail = (data?.adminEmail as string) || 'pomellius@gmail.com';

  let body: any;
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ ok: false, error: 'Invalid JSON request body' }), {
      status: 400,
      headers: jsonHeaders
    });
  }

  const action = body?.action;

  if (action === 'sync_service_account') {
    try {
      const periodDays: 7 | 28 = Number(body?.periodDays) === 7 ? 7 : 28;
      const countryFilter: 'ALL' | 'LVA' = body?.countryFilter === 'LVA' ? 'LVA' : 'ALL';
      const siteUrl = typeof body?.siteUrl === 'string' && body.siteUrl.trim() ? body.siteUrl.trim() : undefined;

      const result = await runServiceAccountGscSync(env, {
        siteUrl,
        periodDays,
        countryFilter,
        source: 'service_account',
        createdBy: adminEmail
      });

      return new Response(
        JSON.stringify({
          ok: true,
          snapshotId: result.snapshotId,
          analysis: result.analysis
        }),
        { status: 200, headers: jsonHeaders }
      );
    } catch (e: any) {
      return new Response(
        JSON.stringify({
          ok: false,
          error: e?.message || 'Service Account GSC sync failed'
        }),
        { status: 502, headers: jsonHeaders }
      );
    }
  }

  if (action === 'save_snapshot') {
    if (!env.DB) {
      return new Response(
        JSON.stringify({ ok: false, error: 'Cloudflare D1 binding DB is not connected' }),
        { status: 503, headers: jsonHeaders }
      );
    }

    const analysis = body?.analysis as GscAnalysisResult | undefined;
    if (!analysis || !analysis.siteUrl || !analysis.startDate || !analysis.endDate || !analysis.overview) {
      return new Response(
        JSON.stringify({ ok: false, error: 'Missing required GSC analysis snapshot fields' }),
        { status: 400, headers: jsonHeaders }
      );
    }

    try {
      const snapshotId = await saveGscSnapshotToD1(env.DB, analysis, 'oauth', adminEmail);
      return new Response(
        JSON.stringify({ ok: true, snapshotId }),
        { status: 200, headers: jsonHeaders }
      );
    } catch (e: any) {
      return new Response(
        JSON.stringify({ ok: false, error: e?.message || 'Failed to persist GSC snapshot in D1' }),
        { status: 500, headers: jsonHeaders }
      );
    }
  }

  return new Response(JSON.stringify({ ok: false, error: 'Unsupported action' }), {
    status: 400,
    headers: jsonHeaders
  });
};
