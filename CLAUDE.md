# CLAUDE.md – Project Guidelines

Read this fully at the start of every session.
You are working in the **Billings Builds** site, a React + Vite + TypeScript project for Billings Builds LLC (billingsbuilds.com): premium websites for Kansas City builders, remodelers, and high-end service businesses. Follow these rules strictly.

## Stack & Tools
- React 19+ (hooks only)
- Vite 7+ for dev/build
- TypeScript (strict, no `any`)
- Tailwind CSS v4 (utility-first + `cn` from `@/lib/utils`)
  - Tailwind is loaded via `@tailwindcss/vite` plugin (not PostCSS)
  - `tailwind.config.ts` at project root, referenced from `App.css` via `@config`
  - Animation support via `tailwindcss-animate` + `tw-animate-css`
- **shadcn/ui is the foundation for all UI**:
  - Style: New York, base color: Neutral, icons: Lucide
  - Base every component on shadcn primitives (Button, Card, Input, Dialog, etc.)
  - Add missing shadcn components via CLI: `npx shadcn@latest add [component]`
  - Extend with `cva` for variants when needed
  - Reuse existing custom components from `/src/components/` if they fit
  - shadcn primitives in `/src/components/ui/` may be edited when default styles conflict with the brand
- **Icons**: Lucide (`lucide-react`)
- **Fonts** (self-hosted in `/src/assets/fonts/`, Fontshare free license):
  - Display: Clash Display (`font-display`), applied to `h1`–`h3` by default
  - Body: General Sans (`font-sans`, the body default)
  - Wordmark: Conneqt (Navbar logo only). `Conneqt-Wordmark.woff2` (~2 KB, small enough that Vite inlines it in the CSS) holds only the letters in "Billings Builds"; if the wordmark text changes, re-subset `Conneqt-Regular.woff2` (Latin) with `pyftsubset --text=...`
  - Navbar logo: `bb-logo.webp` (96×96, ~2 KB, inlined by Vite). `bb-logo.png` is the 1000px source; don't import it directly
- Routing: TanStack Router (file-based in `/src/routes/`)
  - Pages/layouts in `/src/routes/`
  - Use `<Link />` for internal routes, `<a href>` for external URLs
  - Use `useNavigate`, `<Outlet />`
  - Route tree auto-generates via `@tanstack/router-plugin` — don't edit `routeTree.gen.ts`
- Data: TanStack Query for all fetching, caching, mutations
  - Prefer `useQuery` / `useMutation` / `useSuspenseQuery`
  - Co-locate queries in hooks or components

## Brand & Design System
- **Theme**: Dark by default, with an **automatic light mode** that follows the visitor's system setting (`prefers-color-scheme`, no toggle). How it works (`App.css`):
  - Light mode overrides the theme tokens and **flips Tailwind's `white` and `zinc` scale** (white ↔ near-black, zinc-950 ↔ zinc-50…), so classes like `text-white`, `bg-white/5`, `text-zinc-400` adapt automatically. Keep using those classes
  - `black` and the brand reds don't flip (red-300/400 deepen for contrast). For text that must stay white on red, use `text-on-red` (`CtaButton` does)
  - Don't hardcode white/black in CSS (`oklch(1 0 0 / x)`, `#fff`); use a variable that both themes define (`--grid-line`, `--glass-bg`, `--glass-border`, `--border`)
  - Light mode uses a light gray page background (with the grid) and white cards (`bg-card`, `.glass-card`) so cards stand out. Use those for card surfaces rather than translucent zinc
  - `.dot-texture` is a subtle dot pattern (uses `--dot-color`, adapts to both themes). Page heroes use it on an opaque `bg-background` with a bottom border (`PageHero`, service page heroes, blog posts), and the About hero uses it next to the full-color KC photo cut on a diagonal
  - Add `theme-dark` to a section to keep it on the dark palette in light mode. The home hero (starfield) uses it
- **Background**: `oklch(0.071 0 0)` ≈ `#09090B` (zinc-950)
- **Primary / Red accent**: `oklch(0.638 0.239 25)` ≈ `red-500`. Used for CTAs, section labels, and single accent words
- **Card surface**: `oklch(0.115 0 0)` ≈ `#18181B` (zinc-900)
- **Body text**: `zinc-400`; secondary text `zinc-500/600`
- **Border**: `oklch(1 0 0 / 8%)`, or `border-white/10` for list dividers
- **Grain**: `.grain` on the root layout adds a fixed film-grain overlay
- **Grid**: `.grid-texture` on the root layout adds a subtle 32px line grid behind every page. Sections stay transparent so it shows through; textured areas (home hero, CTA card, image placeholders) use an opaque background to cover it
- **Section max-width**: `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8` (`.section-container`)
- **Responsive breakpoints**: Mobile-first. `md:` for desktop nav, `lg:` for layout shifts
- **One red for text, labels, links, and icons: `red-500`** (hover `red-400`). Don't use `red-300`/`red-400` as a resting color. Filled buttons are the only exception (below)
- **Primary button**: `CtaButton` (`red-600` with white text, hover `red-700`). Not `red-500`: white on red-500 fails WCAG AA contrast (3.8:1)
- **Service colors**: each service's color lives only in its card image on the home page. Service pages use the background-free (`plain`) version of the graphic and stay brand red everywhere else
- **Shadows**: one soft shadow for every card, bar, and screenshot: `shadow-soft` (`--soft-shadow` in `App.css`, stronger in dark mode, lighter in light mode). Don't add `shadow-lg`/`shadow-2xl` or custom shadows. Red buttons get their glow from `CtaButton` only; don't override it
- `light:` variant (light mode only) is there for the few styles the flipped colors get wrong, like the `/start` step tabs
- **Buttons that navigate** are links: `<CtaButton asChild><Link to="/start">…</Link></CtaButton>` (or shadcn `Button asChild` for the outline style). Never put a button inside a link

### Avoiding the "AI template" look
- Big, tight display type (`font-display font-semibold tracking-tight`); hero headline uses `clamp()` up to 5.25rem
- No pulsing "status" pills
- Home hero (David's copy, keep it exactly): a monospace pill ("Kansas City's Best Web Design Agency"), which is the page's **`h1`** (the search phrase; keep it the only `h1`), then "Let's Build Your" with "Premium Website" in red below it (plain text, no frame, no period), the intro "We'll build a lead-generation machine custom to your niche. Your work is high-quality. Your website should be too.", one "Book a Call" button, then three project sites as browser windows along the bottom (`HeroShots`), always shown in full (never cut off at the bottom): the middle one in front with the two smaller side ones vertically centered on it, with space at the screen edges and never wider than the header on big screens (`max-w-[90.4rem]` on the row and its spacer). The hero (and its starfield) ends halfway down the screenshots: `HeroShots` has a negative bottom margin and a spacer after the section makes room for the rest. Projects repeat to fill three. On phones the side screenshots line up with the page margins (`px-4`), and the Book a Call button sits under the screenshots instead of above them, except on short screens (700px tall or less), where it stays above them; the phone hero spacing is tightened so the button is always above the fold The section right after the hero is "Why Billings Builds"
- Don't repeat the badge → heading → grid-of-icon-cards pattern; vary section layouts (numbered lists, timelines, statements)
- Hero is centered; prefer left-aligned or asymmetric layouts for the other sections

- **Phone headings:** no heading is bigger than the home hero headline (34px) below `sm`, and big display headings get `max-sm:leading-[1.12]` so they aren't cramped

### Copy rules
- Short. Plain language a contractor would use. Use "we"
- Banned words: elevate, unlock, leverage, seamless, cutting-edge, empower, solutions, digital presence
- No em dashes. No "X, not Y" phrasing. No generic filler paragraphs
- No fake stats or fake testimonials. Stats must link to their source (`StatTile`)
- Use `[BRACKETED]` placeholders (`[PRICE]`, `[PROJECT NAME]`) for real info that isn't known yet, never made-up values
- Concrete details (calls, quotes, project photos, Google Maps, ChatGPT) over vague marketing language

### Positioning
- **Premium websites for Kansas City builders, remodelers, and high-end service businesses.** Websites are the main service; Google & Meta ads and SEO/AI search are supporting services
- Audience: custom home builders, remodelers, landscape/outdoor living, med spas. Never "small businesses"
- Location: **based in Olathe, KS**, serving the Kansas City metro (both sides of the state line). KC is the focus: name Kansas City and metro cities in titles, headings, and copy where it reads naturally. No street address anywhere. Projects outside KC happen over video calls
- David meets clients in person and works on every project personally
- Services (in this order): Website Design (`/website-design`), Google & Meta Ads (`/ads`), SEO & AI Search (`/seo-ai-search`)
- **Don't add the phone number to new places.** David doesn't want it all over the site. Use Book a Call (→ `/start`) for CTAs; only keep the phone where it already is unless he asks for it somewhere new
- Primary CTA everywhere (Navbar, home hero, service pages, `StartCta`, mobile bar, footer, 404): **Book a Call**, linking to `/start`, which has the live free audit form (`LeadForm`); its thank-you screen offers booking a call. Don't pair it with the phone number (see the rule above)
- No portfolio page or niche/industry pages yet; featured work lives on the homepage
- Page titles, descriptions, canonicals, Open Graph tags, and JSON-LD live only in each route's `head()`, built with `pageHead()` from `src/lib/site.ts` (`index.html` holds just charset, viewport, icons, and the two theme colors)
- Schema: `LocalBusiness` (as `ProfessionalService`, `src/lib/business.ts`) on the homepage only; `WebSite` on every page (`__root.tsx`); `Service` + `BreadcrumbList` on service pages; `FAQPage` on `/faq` only; `BlogPosting` on posts; `AboutPage` on `/about`

## Build, prerendering & hosting (SEO/GEO)
- Hosted on **Vercel**. `vercel.json` sets `cleanUrls` (so `/about` serves `about.html`), long-term caching for `/assets/*`, (no redirects right now: `/contact` and `/free-audit` are live pages again). There is no SPA rewrite: unknown URLs get the prerendered `404.html` with a real 404 status
- `npm run build` = type check → client build → SSR build of `src/entry-server.tsx` → `scripts/prerender.mjs`, which writes a full static HTML file for every page (so Google and AI crawlers that don't run JavaScript see the content), `404.html` (noindex), **`sitemap.xml`**, and `llms.txt` (from `services.ts` and the blog)
- **Pages to prerender are the `pages` list in `scripts/prerender.mjs`** (plus the legal pages): `/`, the four `/services/<slug>` pages (from `services`), `/about`, `/start`, `/contact`, `/free-audit`. A new route must be added there or it will 404 when loaded directly. Update a page's `lastmod` there when its content changes. **The blog and `/faq` are off for now** (routes removed; `src/content/blog/`, `blog.ts`, and the FAQ groups in `faqs.ts` are kept for when they come back) There is no `public/sitemap.xml`
- `src/router.tsx` creates the router for both the browser and the prerender. `main.tsx` waits for `router.load()`, then **hydrates** the prerendered HTML (`hydrateRoot`, with `router.ssr` set so the router renders exactly like the server). It does not redraw the page, which keeps Largest Contentful Paint fast. `<HeadContent />` lives in its own small root in `main.tsx` (not in `__root.tsx`), after removing the `[data-prerendered]` head tags
- **Hydration rule:** the first browser render must match the prerendered HTML. Anything that depends on the browser (localStorage, `window`, media queries, dates that can differ) must be read in an effect after mount, e.g. `StartForm` loads saved visitor details with `useEffect` + `form.reset`. The footer year comes from `__BUILD_YEAR__` (a Vite `define`), not `new Date()`. A mismatch logs `[hydrate]` in the console
- Code must render on the server: no `window`/`document` during render (use effects). Content that animates in (like `StatTile` count-ups) should render its final value on the server (`StatTile` uses `useSyncExternalStore` so hydration still matches)
- **Keep route `head()` code light.** Route options (including `head`) ship in the main bundle; only components are code-split. Import head helpers from small modules (`src/lib/serviceHead.ts`), never from a page component file, or the whole component lands in every page's JavaScript
- **Scroll reveal:** in every `<main>` > `<section>` after the first, each top-level block of the section's `.section-container` (heading, text, card) fades up on its own as it scrolls into view; lists and grids (`ul`/`ol`, `grid`, `space-y-*`) fade their items in one after another (`src/lib/reveal.ts`, started in `main.tsx` after hydration; CSS under "Scroll reveal" in `App.css`). The prerendered HTML is never hidden, and reduced motion turns it off. New pages get it automatically if their content sits in a `.section-container` inside a section that's a direct child of `<main>`; the first section (the hero) is never hidden
- **Accordions with content search engines should read** (FAQs) use `AccordionContent forceMount`: closed answers stay in the HTML, hidden by `data-[state=closed]:hidden` (`ui/accordion.tsx`)
- **IndexNow** (Bing, Yandex, etc.; Google doesn't use it): after a deploy is live, run `npm run indexnow` (every page in the live sitemap) or `npm run indexnow -- /about` (just the changed pages). The key file is `public/c6c30f514bc5b13539734ac7ac488910.txt` and must stay deployed. Only submit pages that changed
- Link previews (iMessage, social) use David's custom graphic `public/share-favicon.png` (1200×626), set in `__root.tsx`

## Project Structure
```
/src
  /assets/images/       → Image & media assets (import as modules, not URL strings)
  /components/          → Custom composed components (Navbar, HeroSection, Footer, etc.)
  /components/ui/       → shadcn primitives (editable when brand requires it)
  /routes/              → TanStack Router file-based routes
  /content/blog/        → Blog posts as Markdown (see Blog below)
  /hooks/               → Custom hooks (`useMobileActionBarVisible`)
  /lib/                 → Utilities (utils.ts with `cn` helper)
  /types/               → Shared TypeScript types — create as needed
  App.css               → Single CSS entry point (Tailwind, theme vars, base styles)
  main.tsx              → App entry point (imports App.css, sets up Router + QueryClient)
```
- Aliases: `@/*` → `./src/*`
- `App.css` is the sole CSS entry point imported in `main.tsx`

## Existing Components

### Custom (`/src/components/`)
| Component | Purpose |
|---|---|
| `Navbar` | The live site's header, restored: logo, Home, Services dropdown (the four `/services/<slug>` pages + "Get a free audit" → `/free-audit`), Contact (→ `/contact`), About Us, Book a Call button (→ `/start`). Hamburger menu below `md`: the icon animates into an X, and the menu fills the screen (blurred page behind it, light in light mode, also on the home page; the offer bar hides while it's open; Escape closes it). Stays dark on the home page (`theme-dark`). No `backdrop-blur` on the bar (it flickered in Chrome when scrolling stopped); near-solid background instead. The offer bar (`PromoBar`) renders inside its fixed header, under the nav |
| `PromoBar` | Calm offer bar (one sentence + inline red "Claim ›" link, Apple-store style; larger text, no badges or flashing) under the Navbar on every page while `PROMO.active` (rendered inside the fixed header, same width as the nav, rounded like it; slightly see-through background from `--promo-bg` (dark in dark mode, white in light mode, also over the dark home hero), no `backdrop-blur`) (`src/lib/promo.ts`): "End-of-year offer: $500 off website projects started by Dec 31.", on the left; on the right "Ends in" plus a bold countdown ("3 Days" while a day or more is left, then a live "05h 12m 09s"; it compares against the fixed deadline instant, so it is right in any time zone, and the bar hides itself the moment the deadline passes) to `PROMO.endsAt` (Dec 31, 11:59 PM Central; rendered only after mount so hydration matches), a "Claim" link to `/start`. No dismiss X (David wants it always shown until the deadline). The room it takes is the CSS variable `--promo-h` (its height plus the gap above: 3.25rem; the bar is one line on every screen, phones show "$500 off website projects · Ends in 3 Days" (`PROMO.short`) on the left (all one style: white, medium weight) and a small red "Claim" button on the right. **While `PROMO.active`, the sticky `MobileActionBar` is off** (`useMobileActionBarVisible`), since Claim does the same job; it comes back when the offer is turned off); **every page's first section adds it to its top padding** (`pt-[calc(8rem+var(--promo-h))]`), so a new page hero must too. A `<head>` script added in `vite.config.ts` (`promoHeadScript`) sets `data-promo-expired` on `<html>` before paint, so an ended offer never flashes. After the deadline, set `active: false` and deploy |
| `MobileActionBar` | Below `md`: bar pinned to the bottom with Call and Book a Call. Hidden on `/start` (see `src/hooks/useMobileActionBarVisible.ts`, which the footer also uses to add bottom padding) |
| `Footer` | The live site's simple footer, restored: © year (`__BUILD_YEAR__`), Home / About / Contact (→ `/contact`) / Privacy Policy / Terms of Service, and social icons (Instagram, Facebook, TikTok, LinkedIn; X hidden). BBB's official accredited-business seal (no text, links to the BBB profile) sits at the far left, before the copyright. Keep it one footer row, no extra rows. Adds bottom padding on phones for the mobile bar |
| `PageHero` | Plain left-aligned page header (FAQ, blog, start): red eyebrow, big `h1`, intro, optional children, optional `aside` shown right of the title from `lg` up (the `/start` "How it works" card; the Investment card and contact links sit above and below the form) |
| `WorkCard` | Featured project on the homepage (`caption={false}` hides the name/type when the section already shows them): large screenshot, name, type, optional "Concept" label, and a Visit site link once `url` is a real http(s) URL. A `large` card for a project with a `before` screenshot shows `RevealCompare` instead |
| `RevealCompare` | A client's old site with a **Fix this site** button in the middle. With a mouse, moving over it pushes ink around a small GPU fluid simulation (`src/lib/fluidReveal.ts`, WebGL2, loaded with a dynamic import only near the card and only on devices with a mouse) and the new site shows wherever the ink is, with the old site dragged and heavily blurred wherever the liquid moves (it clears once the liquid settles); small leftover bits of the old site are see-through and firm up as they grow, like landonorris.com's hover reveal. Clicking the button fades the old site out to the new one; "See the old site" fades it back. Reduced motion, touch, or no WebGL2: no fluid, the button still works. GA4: `fix_site_click` |
| `BeforeAfterSlider` | Homepage case study: old site on the left, new on the right, muted handle to drag between them (an invisible range input over the image, so drag, tap, and arrow keys work). Starts on the old site; the first time it scrolls into view the handle glides open a sliver (about 180px of the new site; gradual slowdown, `cubicBezier` easing) and the After tag shimmers, then every 2 seconds it gives a subtle damped bounce (about 8px) while on screen, until someone drags it (sits open that sliver with reduced motion). Before/After tags (small text, chunky padding; After in the Dallah site's amber) that get covered along with their side |
| `FaqList` | FAQ accordion (answers force-mounted so they're in the HTML) |
| `LeadForm` | The live site's service-page lead form (restored with `leadForms.ts`): phone, name, business, website, then follow-up questions per service. Emails through `sendEmail()`; GA4 `generate_lead` / `lead_details` (no personal info) |
| `StartForm` | The `/start` project inquiry form: name, business, email, phone, current website (optional), business type, what they need (chips), budget, timeline, anything else (optional). Emails a **New project inquiry** through `sendEmail()` (same EmailJS template fields as before). Prefills from and saves to `visitorInfo`. GA4: `generate_lead` with business type and budget only |
| `CalBooking` | Cal.com booking calendar for step 2 of the `/start` form (only loaded when step 2 opens). Prefills the name and email from step 1 |
| `ContactForm` | The `/contact` message form (live site's, restored). Prefills from and saves to `visitorInfo` |
| `AuditCta` | Closing card on the homepage and About: "Ready for a website as good as your work?", "Book a free call with an expert. We'll look at your current site, talk through your business, and show you what we'd build.", one Book a Call button (→ `/start`). No phone number, no photo |
| `StartCta` | Closing "Let's build something worth showing off." card with Book a Call + phone (most pages) |
| `StatTile` | Cited stat card for service pages: red top accent, number counts up when scrolled into view (skipped for reduced motion), source link |
| `ServiceImage` | Service illustration that swaps to its light version in light mode (`card` or `plain` variant) |
| `NotFound` | Branded 404 page, set as the router's `defaultNotFoundComponent` |
| `SpaceBackground` | Animated star canvas for the home hero (respects reduced motion). Keeps its stars and redraws right away on resize. Don't put `backdrop-blur` on anything over it (Chrome re-blurs it every frame, a flicker risk) |
| `CtaButton` | Red primary CTA button (wraps shadcn `Button`; use `asChild` with a `Link`). Hover stays clean and quiet: the red deepens to `red-700`, and a trailing `ArrowRight`, which rests as a chevron, draws its line in and slides forward (200ms). Presses in slightly on click; no movement with reduced motion. No lift, light sweep, growing glow, or color fill (David rejected those) |
| `SectionRail` | Vertical section marker in the left margin (number, line, label). Not used on the homepage anymore (David removed the markers); kept for later |
| `SectionBadge` | Small uppercase section label (wraps shadcn `Badge`), Optional `number` ("01") adds a step number and short rule before it (the homepage sections are no longer numbered) |

### shadcn Primitives (`/src/components/ui/`)
<!-- List installed shadcn components as they are added -->
accordion, badge, button, card, form, input, label, navigation-menu (viewport restyled dark), select, separator, textarea, toggle, toggle-group (used as option chips in StartForm). `accordion` supports `forceMount` with hidden closed panels (see FaqList)

### Shared data (`/src/lib/`)
- `site.ts`: `SITE_URL`, `LOCATION` (Olathe, KS), `SERVICE_AREA` (metro cities for schema), and `pageHead()` (title, description, canonical, OG/Twitter, optional JSON-LD) used by every route
- `business.ts`: the homepage `LocalBusiness` JSON-LD and `BUSINESS_ID` other schema points to
- `services.ts`: the three services (id, path, icon, name, summary, illustration) and their page content (eyebrow, meta, headline, intro, what's included, cited stats, detail paragraphs). Drives the homepage cards, the Navbar dropdown, the footer, the service pages, and `llms.txt`
- `serviceHead.ts`: `<head>` for service pages (Service + BreadcrumbList schema)
- `faqs.ts`: every FAQ, grouped (`general` plus one group per service id), and the `investment` starting prices (`[PRICE]` placeholders) for `/faq`
- `work.ts`: featured projects for the homepage (2–3). Screenshots go in `src/assets/images/work/` at 800 and 1600px wide (WebP). `showcase` is the first project with a `before` screenshot (Dallah Coffee Co.): it's the before/after reveal card right after the hero; the rest show under "More projects"
- `blog.ts`: `posts` (published metadata, newest first), `getPost(slug)`, `formatDate()`
- `contactInfo.ts`: the public email (david@billingsbuilds.com) and phone, plus the Google reviews, BBB profile, and booking page (Cal.com, synced with the Workspace Google Calendar; `CAL_LINK` for the embed) links. BBB profile and official seal (`BBB_SEAL_SRC`, loaded from BBB) are live; Google reviews is live; anything using them only links once `isLiveUrl()` (`utils.ts`) is true. The booking link is live: "Book a call" shows on `/start`, in `StartCta`, and as "Pick a time" on the `StartForm` thank-you screen. Bookings go through Cal.com and land on Google Calendar (both in the privacy policy). Always use these, never hard-code contact details
- `email.ts`: `sendEmail()`, the one place that talks to EmailJS (checks the keys are set, logs EmailJS's error reason on failure)
- `analytics.ts`: Google Analytics 4 (`G-LQ201750BM`), loaded only on the live domain (`billingsbuilds.com`), never in dev, local production builds, or Vercel previews. Use `trackStartClick(location)` on any new link to `/start`, `trackCallClick(location)` on `tel:` links, `trackEmailClick(location)` on `mailto:` links, `trackBookClick(location)` on links to the booking page, and `trackEvent()` for anything else. Never send personal info (names, emails, phones, messages). **Google Ads** (`AW-18663157319`) has one conversion, a finished call booking: `trackCallBooked()`, called only from Cal.com's `bookingSuccessful` event in `CalBooking` (never from clicks or form submissions); ad personalization is off. If tracking changes, update the privacy policy to match
- `visitorInfo.ts`: remembers name, email, phone, business, and website in localStorage to prefill `StartForm`. If a form starts collecting new kinds of info, update the privacy policy's Section 1 list

### Blog
- Posts are Markdown files in `src/content/blog/<slug>.md` with frontmatter: `title`, `description`, `date` (YYYY-MM-DD), optional `updated`, optional `draft: true`
- The `blog-posts` plugin in `vite.config.ts` turns them into HTML at build time (`marked`); `?meta` imports give just the metadata for the blog list and footer
- **Drafts** show on the dev server only. Production builds leave them out of the blog list, footer, sitemap, and prerender, and don't include their text at all. Remove `draft: true` to publish, then build and deploy
- Post styles: `.prose-post` in `App.css`. Links to our own pages (like `/start`) go through the router

## Image Assets (`/src/assets/images/`)
- Import images as ES modules: `import img from "@/assets/images/file.webp"`
- Below-the-fold images: `loading="lazy"` + `decoding="async"`, real `width`/`height`, and `srcSet`/`sizes` when there are multiple sizes
- `work/`: project screenshots (Dallah Coffee Co., C&R Window Cleaners, Aether Comfort). `services/`: service illustrations (HVAC example business; to be replaced with builder-themed versions). `kc-skyline*.webp`, `founder.webp`: About and homepage photos

## Routes (`/src/routes/`)
| Route file | Path | Purpose |
|---|---|---|
| `__root.tsx` | (layout) | Navbar, page, Footer, MobileActionBar; `WebSite` schema |
| `index.tsx` | `/` | Homepage, in David's flow. Sections alternate backgrounds below the hero: grid (transparent) for Who we are, Case study, and the CTA; plain opaque `bg-background` for The Problem and FAQ (both white in light mode, `light:bg-card`). Every section has a `border-white/10` line above it (the first one is on the spacer under the hero, behind the screenshots) and the CTA has one below too, so each section is lined above and below. Keep that pattern when adding sections: **Hero** (starfield, pill `h1`, "Let's Build Your / Premium Website", stacked project screenshots) → **Who we are** (unnumbered, kept short: "Who we are" label, "KC-based agency that prioritizes quality and speed." (all white), and 5 stars on Google + small muted "Read reviews" link on the left; David's latest two paragraphs (keep exactly) on the right; transparent so the page grid shows from the middle of the hero screenshots) → **The Problem** (the KC photo on the right of its opening, cut on a diagonal like the About hero (below `lg`: photo first, fading into the background, with the text starting over its faded bottom); mono h2 "What local businesses are telling us", "Choosing the wrong web designer is an expensive mistake", David's paragraph, then the `comparison` rows (no heading or column labels; X for the typical problem, red check for us); on phones 14px text with extra room around the divider lines) → **Case study** (`#work`: mono "Featured Before and After", big "Dallah Coffee Co." (all white), David's story paragraphs (`story.intro`). Then the before/after drag slider (`BeforeAfterSlider`, full section width) with its caption (the domain links to the site) and "Visit site"; the full-width "What we fixed" / Before / After list, styled like The Problem's comparison (X before, check after; stacks on phones, with the same 14px text and roomy divider spacing on phones). Last, as the payoff: his Google review with a "Let's Redesign Your Site" card ("Schedule a call to see how we would help your business.", then Book a Call → `/start`, GA4 location `case_study`) on its right (the card is hidden on phones) word for word (`story.review`), styled like a review on Google (white card in both modes, Roboto/Arial, Google's sizes and colors, initial avatar, G logo, "See it on Google" link). All from `story` in `work.ts`) → **FAQ** (left column: red "FAQ" label, "Frequently asked questions", "Answers to our most frequent questions. Have another question? Schedule a call with an expert.", red "Book a call →" link to `/start` (GA4 location `faq`); four of the Website Development page's questions from `services.ts`, picked and ordered by `HOME_FAQ_QUESTIONS` in `index.tsx`; no FAQPage schema here) → `AuditCta` (the live site's closing card). Don't edit David's own text. `LocalBusiness` schema |
| `services/index.tsx` | `/services` | Simple services page: `PageHero` ("Services" / "What we do"), the four `ServiceCard`s (restored from the old homepage), `AuditCta`. Linked from "Services" in the Navbar (desktop: hover opens the dropdown, clicking goes to the page) and the service page breadcrumb |
| `services/$slug.tsx` | `/services/<slug>` | The live site's four service pages, restored as they were (Website Development, GEO: Optimize for AI, Google & Meta ads, SEO: Optimize for Google), driven by `services.ts`, each with its own lead form (`LeadForm`) at `#get-started` |
| `about.tsx` | `/about` | David's original About page (kept as he wrote it, don't rework its copy or layout): hero with KC photo, Our story, then `AuditCta` ("Are you ready to scale your business?" → `/start`) |
| `contact.tsx` | `/contact` | The live site's contact page, restored: "Get in touch", a link card to `/free-audit`, the message form (`ContactForm`: name, email, phone, message; emails a General inquiry), phone and email cards |
| `free-audit.tsx` | `/free-audit` | The live site's free marketing audit page, restored: `LeadForm` (contact info, then the follow-up questions; `?service=` picks the questionnaire) |
| `start.tsx` | `/start` | The live site's free audit page layout (centered, one column): badge, `h1`, intro, the Investment card, then `LeadForm` with `bookCall`: step tabs ("Step 1: Your Details" / "Step 2: Pick a Time"); step 1 is the contact fields plus email (only this form asks for it, so the calendar doesn't have to), average monthly revenue and "ready to invest?" (Yes/No), and emails the lead; step 2 (step 1 tab shows "Received ✓") shows the Cal.com booking calendar (`CalBooking`, lazy-loaded, `@calcom/embed-react`; dark/light follows the visitor, brand red) with their name and email filled in (event details hidden: just the calendar). Cal.com is synced with the Google Workspace calendar (checks conflicts, adds bookings). GA4 `call_booked` on a finished booking. Every Book a Call button links here. `StartForm` is unused for now |
| `privacy-policy.tsx` | `/privacy-policy` | Privacy policy (contact requests go to the email address) |
| `terms-of-service.tsx` | `/terms-of-service` | Terms of service |

## Rules
- Always TypeScript + responsive + accessible (ARIA where needed)
- No inline styles, no `!important`, no raw div/button soup
- Use `cn` for class merging
- Handle loading/error states properly (especially with TanStack Query)
- External links use `<a href>`, internal links use TanStack Router `<Link to>`
- Always run `npm run build` after changes to verify TypeScript + Vite pass
- For new pages from images/screenshots/designs:
  1. Analyze attached image for design, content, and structure
  2. Describe layout & map to shadcn + existing/custom components
  3. Add missing/needed shadcn components via CLI: `npx shadcn@latest add [component]`

When in doubt, ask for clarification.
Update this file as conventions, component listings, and structures evolve.
