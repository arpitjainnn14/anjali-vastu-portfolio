# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

Marketing site for Anjali Jain's astrology, numerology and Vastu practice. Its job is to get a visitor to message her on WhatsApp (and to pay online for a consultation, then fix the time on WhatsApp). Next.js 16 App Router, React 19, TypeScript, Tailwind v4, GSAP.

The site is bilingual: English at its usual URLs and Hindi under `/hi`, with copy in `src/content/en` and `src/content/hi` (every copy edit goes in both; see "Two languages" in `README.md`).

**Read `README.md` before changing UI or copy.** It holds the source-of-truth conventions: the directory layout and one-way dependency rule (`app → pages/sections/layout → ui/art/locale → lib → content`), copy living in `src/content/` (imported via `@/content`), `TODO(...)` markers for unknown facts, design tokens, `data-reveal` motion hooks, `SmartLink`/`whatsappHref()`, `data-hides-sticky`, and the list of design patterns banned after the Sept 2026 "reads as AI-generated" audit.

## Commands

```bash
npm run dev          # next dev, with Cloudflare bindings via initOpenNextCloudflareForDev()
npm run build        # plain Next build
npm run lint         # eslint
npm test             # vitest unit tests (src/lib, src/content)
npx tsc --noEmit     # type check (no npm script for it)
npm run preview      # OpenNext build + run the real Worker locally in workerd
npm run deploy       # OpenNext build + deploy to Cloudflare
```

`npm test` runs Vitest unit tests for the plain-TypeScript modules in `src/lib` and `src/content`; there are no component or browser tests. `src/content/en/content.test.ts` scans every content file for promises that online booking made false ("booking desk", "no payment is asked", fees "not listed here"), so reword any copy it flags rather than deleting the test. Verify UI changes with lint, a type check, `npm test`, `npm run build`, and — for anything touching routing, API routes or env — `npm run preview`, since the Worker runtime can diverge from `next dev`.

## Hosting: Cloudflare Workers Free

Deployed through `@opennextjs/cloudflare` (`wrangler.jsonc`, `open-next.config.ts`), not Vercel; some older comments and `.env.example` still say Vercel. Constraints that shape code:

- **Stay inside free limits.** No paid Cloudflare products or other paid services; Razorpay fees are the only allowed running cost.
- **Every page is static, except the blog.** `/blog`, `/blog/[slug]`, their `/hi` twins, `sitemap.xml`, `sitemap.html` (and its `/hi` twin) and `robots.txt` are rendered per request from Sitedesk (README "Blog"). The incremental cache serves every other prerendered page from Workers Static Assets. Adding `revalidate`/ISR to a page requires changing `open-next.config.ts` (and would need R2/KV).
- **`NEXT_PUBLIC_SITE_URL` must be set at build time.** `src/lib/site-url.ts` throws on a production or Workers CI build without it, so canonicals never point at localhost. Build absolute URLs with `siteUrl`/`absoluteUrl()` rather than a hardcoded host.
- Secrets (`FORMINIT_API_KEY`, Razorpay keys) live in the Cloudflare dashboard in production and `.env.local` / `.dev.vars` locally. API routes run with `runtime = 'nodejs'`.

## Server boundaries

- `src/app/api/contact/route.ts` proxies the contact form to Forminit so the key stays server-side; validation is shared with the browser through `src/lib/contact-form.ts`. Forminit's responses are logged, never shown to visitors.
- Razorpay: `src/lib/razorpay.ts`, `/api/create-order`, `/api/verify-payment` and `/pay-test` are a **dev-only learning sandbox** — every entry point returns 404 when `NODE_ENV === 'production'`. Real bookings are paid on Razorpay Payment Pages that the site only links to (`paymentPages` in `src/content/shared.ts`); Razorpay redirects back to `/booked/<service>`, and the time is agreed with Anjali on WhatsApp. `src/lib/payments.ts` is the live side: `/api/payment-status` asks Razorpay whether a payment id is really captured before `/booked` may say "paid" (never trust the URL), and `/api/payment-webhook` (signed, once per payment, double payments flagged) alerts Anjali on Telegram. It never moves money. Cal ID was removed in Dec 2026; the Sept 2026 booking spec and plan in `docs/superpowers/` describe the old Cal ID flow. The sandbox server fixes the amount; the browser never sends one.
