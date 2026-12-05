# Anjali Jain — Astrology, Numerology & Vastu

Marketing site for a one-person practice in Palwal, Haryana. Its one job is to
get a visitor to message Anjali on WhatsApp.

Next.js (App Router) · TypeScript · Tailwind CSS v4 · GSAP for scroll reveals.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build
npm run lint
npm test         # vitest unit tests (src/lib, src/content)
```

Environment: copy `.env.example` to `.env.local`. `NEXT_PUBLIC_SITE_URL` sets
canonical URLs and the sitemap; `FORMINIT_API_KEY` is used by the contact form.

## Structure

```
src/
  app/                  Routes only. Each page renders a view; no styling
    (en)/               logic or copy lives here. English pages, own root layout.
    (hi)/hi/            The same pages at /hi, with a Hindi root layout.
    global-not-found.tsx  The 404 for unmatched URLs (two root layouts need it).
    api/contact/
    sitemap.ts, robots.ts  sitemap.xml and robots.txt; page list in lib/site-pages.ts
    sitemap.html/       The same list for people, linked from the footer.

  content/              Every string a visitor reads, in two language bundles.
    index.ts            getContent(locale). Import from '@/content', never from
                        a module directly.
    locale.ts           The locales, and the `Content` type both bundles must
                        satisfy (the English bundle's shape, strings widened).
    shared.ts           Facts that are the same in every language: brand,
                        WhatsApp number, fee, Razorpay Payment Page links, geo, `hindiLive`.
    en/                 The English bundle, one module per area: site,
                        navigation, hero, services, booking, picker, about,
                        teaching, testimonials, faq, contact, privacy,
                        policies, sitemap, blog (the list/post page chrome;
                        the posts themselves come from Sitedesk).
    hi/                 The Hindi bundle: the same modules, same shape. The
                        glossary Hindi copy follows is at the top of hi/index.ts.
    parity.test.ts, identifiers.test.ts
                        Keep the bundles in step: same shape, TODOs in the same
                        places, identifiers and clients' words untouched.

  components/
    ui/                 Primitives with no copy of their own: Button, SmartLink,
                        form fields, icons, Section / Container / SectionHeader.
    layout/             Site chrome on every page: SiteBody, Nav, Footer,
                        StickyWhatsApp.
    pages/              One view per route, shared by the English and Hindi
                        page files: HomePage, AboutPage, ServicePage, ...
    locale/             LocaleProvider, the language toggle, the remembered-
                        language redirect.
    sections/           Page sections: Hero, Services, About, Testimonials,
                        Teaching, Faq, Contact. Composed by the routes.
    art/                The kundli chart and its small mark.
    motion/             The scroll-reveal layer (reads data-* hooks).

  lib/                  Framework-free helpers.
    whatsapp.ts         The only place a WhatsApp link is built.
    links.ts            Internal vs external link rules.
    contact-form.ts     Form validation, shared by browser and API route.
    todo.ts             Hides unsupplied TODO(...) facts at render.
    sections.ts         Which optional sections have content to show.
    locale-routing.ts   localePath / alternatePath / localeMetadata: every
                        internal link goes through localePath so Hindi pages
                        link to Hindi pages.
```

Dependencies point one way: `app → pages/sections/layout → ui/art/locale → lib → content`.
A primitive in `ui/` never imports a section, and nothing imports from `app/`.

## Two languages

The site is built twice: English at its usual URLs, Hindi under `/hi`, every
page static in both.

- **Routes.** `app/(en)/` and `app/(hi)/hi/` are route groups with their own
  root layouts (`<html lang>` and fonts differ). Each page file is a few lines
  that pick a bundle and render a shared view from `components/pages/`.
- **Words reach components two ways.** Server components take the bundle as a
  `c: Content` prop (and `locale` when they build links). Client components
  call `useContent()` from `components/locale/LocaleProvider`, which returns
  `{ c, locale }`; they never import `@/content` for copy.
- **Links.** Content holds English paths; render them through `localePath`
  (`lib/locale-routing.ts`) so a Hindi page links to Hindi pages.
- **Every copy edit goes in both bundles**, `content/en/` and `content/hi/`.
  The `Content` type and `parity.test.ts` fail if the shapes differ or a TODO
  is filled in one language only; `identifiers.test.ts` fails if a slug, icon,
  href or a client's quoted words differ between them.
- **`hindiLive`** (`content/shared.ts`) keeps the Hindi site hidden while it is
  false: `/hi` pages are built but `noindex`, the language toggle is not
  shown, and sitemap.xml leaves them out. Switch it on only after Anjali has
  read the Hindi.
- **`docs/hindi-review/`** holds `hi-site-text.md`, every line of the site in
  English beside Hindi, for her review. It is generated from the bundles;
  regenerate it after changing Hindi copy.

## Blog

The blog is written in Sitedesk (the content dashboard, a separate Worker and repo) and read from it per request.
Only these routes are dynamic; every other page stays static:

- `/blog`, `/blog/[slug]` and their `/hi` twins (`export const dynamic = 'force-dynamic'`)
- `sitemap.xml`, which lists the published posts
- `sitemap.html` (and `/hi/sitemap.html`), the site map for people, which lists them too
- `robots.txt`, which follows Sitedesk's "Let search engines show this site" switch (if Sitedesk cannot be reached the site stays visible)

How it is wired: `lib/sitedesk.ts` is the client (pure, unit-tested); `lib/sitedesk-env.ts` picks the transport. Deployed,
it uses the **service binding `SITEDESK`** (so `SITEDESK_URL` must stay unset in production) (see `wrangler.jsonc`) and the secret **`SITEDESK_READ_TOKEN`** (set with
`wrangler secret put`; never commit it). Locally, `SITEDESK_URL` (plain HTTP, with the same token in `.dev.vars`) takes precedence over the binding.
Sitedesk only ever serves the *published* copy of a live post, already converted to safe HTML.

If Sitedesk cannot be reached, the blog pages say so and the sitemap leaves the blog out; nothing else is affected.
The blog is linked from the footer ("Blog"). The site map for people, `/sitemap.html`, is still served and listed in `sitemap.xml`, but the footer no longer links to it.

## Website content (words edited in Sitedesk)

Anjali can change the words on these pages from Sitedesk's "Website content" section, in English and Hindi. Only words:
links, prices, slugs, icons, images and the shape of each section stay in code.

- `content/editable.ts` decides which strings are editable (by page and section) and lays published changes over the
  copy in `content/en` and `content/hi`. A change is keyed by its path (`hero.lead`, `faq.items.3.a`); a path that no
  longer exists, or is not editable, is ignored. `getContent()` returns the copy with her changes; `codeContent` is the copy as written here.
- `/api/site-text/fields` (static) lists the editable strings with the code's own text. Sitedesk reads it, so a new
  string in an editable module appears there after the next deploy with no other work.
- Published changes arrive **at build time**: `next.config.ts` calls `lib/published-text.ts`, which reads them from
  Sitedesk and puts them in `process.env.SITE_TEXT`. Every page stays prebuilt. Publishing in Sitedesk calls the
  Worker's deploy hook, which starts a Workers Build; the words are live a few minutes later.
- A build that goes live (Workers Builds, `npm run deploy`, `npm run upload`) always reads the published words from
  Sitedesk's public address and stops if it cannot, rather than putting the old words back. Nothing to set up: the
  words are public, so no key is used. `npm run build`, `npm run dev` and the tests use the copy in code and need no
  network; `SITEDESK_BUILD_URL` points one of those at a Sitedesk (a local one, for testing).
- An edit made in code to a string she has changed in Sitedesk does not show until she presses "Use the original
  words" there. `src/content/en/content.test.ts` does not see her changes.

## Conventions

- **Copy lives in `content/en/` and `content/hi/`.** Components take strings
  from there, including screen-reader labels and punctuation that differs by
  language (Hindi ends a sentence with "।"). A heading word wrapped in `*asterisks*` renders as the
  marigold-highlighted accent (see `Accented` in `components/ui/Section.tsx`).
  The Devanagari words the graphics draw (graha names, house numerals, the
  moon's two ends) are the same on both sites and live in `skyChart` in
  `content/shared.ts`.
- **Unknown facts stay as `TODO(...)` markers.** Never invent one. `lib/todo.ts`
  hides them from visitors; `grep -rn "TODO(" src/` lists what is still missing
  before launch.
- **Design tokens** are declared once in the `@theme` block of
  `app/globals.css` (ground, warm, ink, cobalt, marigold, band). Use the token
  classes (`bg-ground`, `text-cobalt`) rather than raw hex values. Marigold is
  never text on a light ground (2.1:1); it is for fills, highlights and lines.
- **Motion is opt-in by attribute.** `data-reveal`, `data-reveal-group` /
  `data-reveal-item`, `data-parallax`, the services stage (`data-stack`), the
  hero's `data-turn` / `data-drift-out`, `data-unveil`, `data-magnetic`,
  `data-ease-open`, `data-band` and `data-scroll-boost` are read by
  `components/motion/Motion.tsx`; its header says what each does. Smooth
  scrolling (Lenis) is `motion/SmoothScroll.tsx`, and pages cross-fade through
  the `<ViewTransition>` in `layout/SiteBody.tsx`. The HTML is always complete
  without JavaScript, and nothing moves under `prefers-reduced-motion`.
- **Links:** use `SmartLink` (or `ButtonLink`) so routes, WhatsApp and
  external links are handled the same way everywhere. WhatsApp URLs come from
  `whatsappHref()`.
- **Pinned WhatsApp button (phones):** it hides while any element marked
  `data-hides-sticky` is on screen, so it never sits beside another WhatsApp
  button. Mark any new section that has its own WhatsApp button.

## Design rules: what not to reintroduce

The site was audited (Sept 2026) because it read as AI-generated. The cause was
one decorative formula stamped on every section. If you are adding a section or
a component, these patterns are out — they are what made it look generated:

- **No coloured bar down the left of a quote or an alert.** Quotes are set with
  a hanging quotation mark; form alerts are a line of text with an icon.
- **No tracked-out caps label above a heading.** The heading says it already.
  (One plain-text label inside the service picker card is the only exception.)
- **No zero-padded `01 / 02 / 03` numbering.** Plain numerals where a sequence
  genuinely matters, none where it does not.
- **No rules boxing in small groups** — contact details, fact lists, stat rows.
  Alignment and space do that job. Ruled tables are kept only where the content
  is a table (the course spec, "at a glance").
- **No boxed stat trio** (`2017 │ Ph.D. │ EN`). Credentials run as a sentence.
- **No pull quote repeating the sentence next to it.**
- **No dashed borders**, and no outlined card around the contact form: its
  fields are ruled lines, not boxes.

What carries the design instead (the "Modern Jyotish" redesign, Dec 2026): a
white ground with ink type, cobalt for the action and the bands, marigold for
the sun; Bricolage Grotesque set heavy and tight for headings, with one
marigold-highlighted accent word per heading (`*asterisks*` in content); square
corners, 2px ink rules and a marigold offset block behind framed things (the
service cards, the portrait); and graphics drawn from the subject itself, in
`components/art/`: the sky wheel around her portrait (27 nakshatras, 12 houses),
the graha ticker, the kundli, the Lo Shu square, the Vastu compass, the moon's
phases as a divider, the turning sun behind the contact section, and her seal
(`components/art/Seal.tsx`) — used three times only, where emphasis is needed.
Each `Seal` needs a unique `id`, since its curved text hangs off path ids.
The graphics keep moving where a visitor can see it: a marigold light steps
round the nakshatra ring once a second, planets travel tilted orbits behind her
portrait, the Lo Shu square lights each line that adds to 15, the Vastu needle
swings and settles on north, a wave runs through the moons. Motion is CSS
(`globals.css`, "The sky graphics") except the planets (SVG `animateMotion`,
stopped by `PauseWhenReduced`) and the Lo Shu cycle (`art/LoShu.tsx`); all of
it holds still under reduced motion. Keep new motion on these drawings, not on
the words.
Gradient washes are out too: the page is flat white, warm and cobalt.