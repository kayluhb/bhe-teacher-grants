# BHE Teacher Grant Portal

Barton Hills Elementary PTA portal for teacher grant requests, committee voting, treasurer fulfillment, and cycle budget actuals.

## Local development

```bash
pnpm install
cp .dev.vars.example .dev.vars
cf auth login   # once; the AI binding runs remotely in dev
pnpm dev:migrate
pnpm dev
```

`cloudflare.config.ts` declares the `.dev.vars` keys as secrets in development mode. Only declared keys reach the app in dev, so add new local secrets there too. Local D1/R2 state lives in `.cloudflare/state`.

In development the app signs you in as the seeded user for `DEV_ROLE` (default treasurer). Switch roles without email:

```bash
DEV_ROLE=teacher pnpm dev
```

`DEV_ROLE=chairman` signs in as the seeded chairman (`chair@bheeagles.com`, stored as committee). A teacher assigned to the committee uses `/portal` for their grants and `/review` to vote.

To try the OTP login form locally, set `DEV_ROLE=otp`. Codes print to the server log when Resend is not configured. You can request another code after a 60s cooldown (5 per hour).

Seeded accounts: treasurer (`treasurer@bheeagles.com`; `DEV_ROLE=admin` or `treasurer`), `teacher` (also a Fall 2026 committee reviewer), `committee`, `principal`, and `chairman`. AISD (`@austinisd.org`) emails are teachers. Other emails are committee.

## Scripts

| Command | What it does |
| --- | --- |
| `pnpm dev` | Vinext dev server with the Cloudflare Vite plugin |
| `pnpm test` | Vitest (votes, fulfillment, wishlist, login) |
| `pnpm typecheck` | `tsc -b` |
| `pnpm lint` | Biome |
| `pnpm dev:migrate` | Apply D1 migrations locally (`cf d1 migrations apply --local`) |

## Production

The production hostname is `https://grants.bheeagles.com`. Create a real D1 database and R2 bucket, put their IDs in `cloudflare.config.ts` (and `wrangler.jsonc`, kept for `wrangler types`), then:

```bash
wrangler secret put SESSION_SECRET
wrangler secret put RESEND_API_KEY
pnpm prod:migrate   # cf d1 migrations apply <database-id>
pnpm prod:deploy    # vinext build, then cf deploy --prebuilt
```

Deploys use the [`cf` CLI](https://developers.cloudflare.com/cf/). Run `cf auth login` once first; cf doesn't reuse the Wrangler login.

Sign-in is a one-time code emailed to you. Teachers use `@austinisd.org`; other emails can sign in as committee.
