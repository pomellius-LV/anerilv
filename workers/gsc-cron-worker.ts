// Standalone Cloudflare Scheduled Worker for Weekly Automated GSC Sync
// Deploy optionally via: npx wrangler deploy -c wrangler.gsc-cron.jsonc
// Secrets required on this worker: GSC_CLIENT_EMAIL, GSC_PRIVATE_KEY (and D1 binding DB)

import { GscEnv, runServiceAccountGscSync } from '../functions/lib/gscServer';

export default {
  async scheduled(_controller: unknown, env: GscEnv, ctx: { waitUntil(p: Promise<unknown>): void }) {
    ctx.waitUntil(
      Promise.all([
        runServiceAccountGscSync(env, {
          periodDays: 7,
          countryFilter: 'LVA',
          source: 'cron',
          createdBy: 'cloudflare-cron'
        }),
        runServiceAccountGscSync(env, {
          periodDays: 28,
          countryFilter: 'ALL',
          source: 'cron',
          createdBy: 'cloudflare-cron'
        })
      ])
    );
  }
};
