import {bindings, defineConfig, triggers} from 'cf/config';

/**
 * Secrets the app reads (see .dev.vars.example). `cf dev` only passes `.dev.vars` values for
 * declared secrets, so declare them in development mode. They are not declared for deploys:
 * there, a declared secret becomes required, and DEV_ROLE is local-only. APP_PUBLIC_URL is here too:
 * a declared text var is not overridden by `.dev.vars` (Wrangler let `.dev.vars` win), so without this
 * local dev would build links to the production URL.
 */
const localDevSecrets = {
  APP_PUBLIC_URL: bindings.secret(),
  DEV_ROLE: bindings.secret(),
  RESEND_API_KEY: bindings.secret(),
  SENTRY_DSN: bindings.secret(),
  SESSION_SECRET: bindings.secret(),
};

export default defineConfig((ctx) => ({
  accountId: '28cb21eb78ddb822672cc9e9e1c2606c',
  worker: {
    name: 'bhe-teacher-grants',
    compatibilityDate: '2026-08-22',
    compatibilityFlags: ['nodejs_compat'],
    entrypoint: 'worker.ts',
    observability: {
      enabled: true,
      logs: {
        enabled: true,
        headSamplingRate: 1,
      },
      traces: {
        enabled: true,
        headSamplingRate: 0.1,
      },
    },
    assets: {
      notFoundHandling: 'none',
    },
    domains: ['grants.bheeagles.com'],
    triggers: [
      triggers.scheduled({
        schedule: '0 13 * * *',
      }),
    ],
    env: {
      APP_PUBLIC_URL: bindings.text('https://grants.bheeagles.com'),
      DB: bindings.d1({
        name: 'bhe-teacher-grants-db',
        id: '54debc70-793b-4dd1-83d0-013594bc89eb',
      }),
      FILES_BUCKET: bindings.r2({
        name: 'bhe-teacher-grant-files',
      }),
      AI: bindings.ai({
        dev: {
          remote: true,
        },
      }),
      CF_VERSION_METADATA: bindings.versionMetadata(),
      ASSETS: bindings.assets(),
      ...(ctx.mode === 'development' ? localDevSecrets : {}),
    },
  },
}));
