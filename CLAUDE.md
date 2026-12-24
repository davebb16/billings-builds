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
- **Primary button**: `CtaButton` (`red-600` with white text, hover `red-700`). Not `red-500`: white on red-500 fails WCAG AA contrast (3.8:1)
- **Service colors**: each service's color lives only in its card image on the home page. Service pages use the background-free (`plain`) version of the graphic and stay brand red everywhere else
- **Buttons that navigate** are links: `<CtaButton asChild><Link to="/start">…</Link></CtaButton>` (or shadcn `Button asChild` for the outline style). Never put a button inside a link

### Avoiding the "AI template" look
- Big, tight display type (`font-display font-semibold tracking-tight`); hero headline uses `clamp()` up to 5.25rem
- No pulsing "status" pills
- Home hero: a monospace pill ("Best Web Design Agency in Kansas City"), then "Billings Builds" in a design-tool selection frame (`SelectionBox`: thin red border, white corner handles, red "Kansas City" tag), "premium websites." below ("premium websites" in red), one "Get my Website" button, then three project sites as browser windows along the bottom (`HeroShots`), always shown in full (never cut off at the bottom): the middle one in front with the two smaller side ones vertically centered on it, with space at the screen edges. The hero (and its starfield) ends halfway down the screenshots: `HeroShots` has a negative bottom margin and a spacer after the section makes room for the rest. Projects repeat to fill three. The Google rating sits in the "Why choose us" section
- Don't repeat the badge → heading → grid-of-icon-cards pattern; vary section layouts (numbered lists, timelines, statements)
- Hero is centered; prefer left-aligned or asymmetric layouts for the other sections

### Copy rules
- Short. Plain language a contractor would use. Use "we"
- Banned words: elevate, unlock, leverage, seamless, cutting-edge, empower, solutions, digital presence, scale
- No em dashes. No "not just X" or "X, not Y" phrasing. No generic filler paragraphs
- No fake stats or fake testimonials. Stats must link to their source (`StatTile`)
- Use `[BRACKETED]` placeholders (`[PRICE]`, `[PROJECT NAME]`) for real info that isn't known yet, never made-up values
- Concrete details (calls, quotes, project photos, Google Maps, ChatGPT) over vague marketing language

### Positioning
- **Premium websites for Kansas City builders, remodelers, and high-end service businesses.** Websites are the main service; Google & Meta ads and SEO/AI search are supporting services
- Audience: custom home builders, remodelers, landscape/outdoor living, med spas. Never "small businesses"
- Location: **based in Olathe, KS**, serving the Kansas City metro (both sides of the state line). KC is the focus: name Kansas City and metro cities in titles, headings, and copy where it reads naturally. No street address anywhere. Projects outside KC happen over video calls
- David meets clients in person and works on every project personally
- Services (in this order): Website Design (`/website-design`), Google & Meta Ads (`/ads`), SEO & AI Search (`/seo-ai-search`)
- Primary CTA everywhere: **Start a Project**, linking to `/start`. Exceptions: the Navbar button says **Get Started** and the home hero button says **Get my Website** (same link). Secondary: the phone number (`CONTACT_PHONE_HREF`)
- No portfolio page or niche/industry pages yet; featured work lives on the homepage
- Page titles, descriptions, canonicals, Open Graph tags, and JSON-LD live only in each route's `head()`, built with `pageHead()` from `src/lib/site.ts` (`index.html` holds just charset, viewport, icons, and the two theme colors)
- Schema: `LocalBusiness` (as `ProfessionalService`, `src/lib/business.ts`) on the homepage only; `WebSite` on every page (`__root.tsx`); `Service` + `BreadcrumbList` on service pages; `FAQPage` on `/faq` only; `BlogPosting` on posts; `AboutPage` on `/about`

## Build, prerendering & hosting (SEO/GEO)
- Hosted on **Vercel**. `vercel.json` sets `cleanUrls` (so `/about` serves `about.html`), long-term caching for `/assets/*`, and **301 redirects from old URLs** (`/services/<old slug>`, `/free-audit`, `/contact`). There is no SPA rewrite: unknown URLs get the prerendered `404.html` with a real 404 status
- `npm run build` = type check → client build → SSR build of `src/entry-server.tsx` → `scripts/prerender.mjs`, which writes a full static HTML file for every page (so Google and AI crawlers that don't run JavaScript see the content), `404.html` (noindex), **`sitemap.xml`**, and `llms.txt` (from `services.ts` and the blog)
- **Pages to prerender are the `pages` list in `scripts/prerender.mjs`** (plus the legal pages). A new route must be added there or it will 404 when loaded directly. Update a page's `lastmod` there when its content changes. Published blog posts are added automatically. There is no `public/sitemap.xml`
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
| `Navbar` | Site nav (stays dark on the home page via `theme-dark`, follows the theme elsewhere): logo, Services dropdown (shadcn `NavigationMenu`: Website Design, Ads for Service Businesses (the ads service's `navName`), SEO & AI Search), About, Blog, FAQ, Start a Project button. Hamburger menu below `md` |
| `PromoBar` | Muted sale strip pinned to the top of every page while `PROMO.active` (`src/lib/promo.ts`): dark bar, red label, "Start a project" link to `/start`. Reserves its own height, and the Navbar sits below it (`top-9`). Turn the sale off there |
| `ServiceCard` | Linked card for one service on `/services`: illustration, name, summary. `featured` (website design) spans the row and lists what's included |
| `MobileActionBar` | Below `md`: bar pinned to the bottom with Call and Start a Project. Hidden on `/start` (see `src/hooks/useMobileActionBarVisible.ts`, which the footer also uses to add bottom padding) |
| `Footer` | Brand blurb + "Based in Olathe, KS" + phone/email, Services links, Company links, latest 3 blog posts (column hides when there are none), then copyright, legal links, and socials. Socials: Instagram, Facebook, TikTok (via `simple-icons`) and LinkedIn (inline SVG); X is hidden until it has a real profile URL |
| `PageHero` | Plain left-aligned page header (FAQ, blog, start): red eyebrow, big `h1`, intro, optional children, optional `aside` shown right of the title from `lg` up (the `/start` "How it works" card; the Investment card and contact links sit above and below the form) |
| `ServicePage` | Shared layout for the three service routes: hero (plain illustration + Start a Project), What's included, cited stats (`StatTile`), that service's FAQs, `StartCta`. Head tags come from `serviceHead()` in `src/lib/serviceHead.ts` |
| `WorkCard` | Featured project on the homepage: large screenshot, name, type, optional "Concept" label, and a Visit site link once `url` is a real http(s) URL. A `large` card for a project with a `before` screenshot shows `RevealCompare` instead |
| `RevealCompare` | A client's old site with a **Fix this site** button in the middle. With a mouse, moving over it pushes ink around a small GPU fluid simulation (`src/lib/fluidReveal.ts`, WebGL2, loaded with a dynamic import only near the card and only on devices with a mouse) and the new site shows wherever the ink is, with the old site dragged and heavily blurred wherever the liquid moves (it clears once the liquid settles); small leftover bits of the old site are see-through and firm up as they grow, like landonorris.com's hover reveal. Clicking the button fades the old site out to the new one; "See the old site" fades it back. Reduced motion, touch, or no WebGL2: no fluid, the button still works. GA4: `fix_site_click` |
| `FaqList` | FAQ accordion (answers force-mounted so they're in the HTML) |
| `StartForm` | The `/start` project inquiry form: name, business, email, phone, current website (optional), business type, what they need (chips), budget, timeline, anything else (optional). Emails a **New project inquiry** through `sendEmail()` (same EmailJS template fields as before). Prefills from and saves to `visitorInfo`. GA4: `generate_lead` with business type and budget only |
| `StartCta` | Closing "Let's build something worth showing off." card with Start a Project + phone (most pages) |
| `StatTile` | Cited stat card for service pages: red top accent, number counts up when scrolled into view (skipped for reduced motion), source link |
| `ServiceImage` | Service illustration that swaps to its light version in light mode (`card` or `plain` variant) |
| `NotFound` | Branded 404 page, set as the router's `defaultNotFoundComponent` |
| `SpaceBackground` | Animated star canvas for the home hero (respects reduced motion) |
| `CtaButton` | Red primary CTA button (wraps shadcn `Button`; use `asChild` with a `Link`) |
| `SectionBadge` | Small red uppercase section label (wraps shadcn `Badge`) |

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
- `contactInfo.ts`: the public email (david@billingsbuilds.com) and phone, plus the Google reviews, BBB profile, and booking page (Google Calendar appointment schedule on the Workspace account) links. Google reviews and BBB are still `[PLACEHOLDER]`s; anything using them only links once `isLiveUrl()` (`utils.ts`) is true. The booking link is live: "Book a call" shows on `/start`, in `StartCta`, and as "Pick a time" on the `StartForm` thank-you screen. Bookings go through Google Calendar (in the privacy policy). Always use these, never hard-code contact details
- `email.ts`: `sendEmail()`, the one place that talks to EmailJS (checks the keys are set, logs EmailJS's error reason on failure)
- `analytics.ts`: Google Analytics 4 (`G-LQ201750BM`), loaded only on the live domain (`billingsbuilds.com`), never in dev, local production builds, or Vercel previews. Use `trackStartClick(location)` on any new link to `/start`, `trackCallClick(location)` on `tel:` links, `trackEmailClick(location)` on `mailto:` links, `trackBookClick(location)` on links to the booking page, and `trackEvent()` for anything else. Never send personal info (names, emails, phones, messages). If tracking changes, update the privacy policy to match
- `visitorInfo.ts`: remembers name, email, phone, business, and website in localStorage to prefill `StartForm`. If a form starts collecting new kinds of info, update the privacy policy's Section 1 list

### Blog
- Posts are Markdown files in `src/content/blog/<slug>.md` with frontmatter: `title`, `description`, `date` (YYYY-MM-DD), optional `updated`, optional `draft: true`
- The `blog-posts` plugin in `vite.config.ts` turns them into HTML at build time (`marked`); `?meta` imports give just the metadata for the blog list and footer
- **Drafts** show on the dev server only. Production builds leave them out of the blog list, footer, sitemap, and prerender, and don't include their text at all. Remove `draft: true` to publish, then build and deploy
- Post styles: `.prose-post` in `App.css`. Links to our own pages (like `/start`) go through the router

## Image Assets (`/src/assets/images/`)
- Import images as ES modules: `import img from "@/assets/images/file.webp"`
- Below-the-fold images: `loading="lazy"` + `decoding="async"`, real `width`/`height`, and `srcSet`/`sizes` when there are multiple sizes
- `work/`: project screenshots (C&R Window Cleaners). `services/`: service illustrations (HVAC example business; to be replaced with builder-themed versions). `kc-skyline*.webp`, `founder.webp`: About and homepage photos

## Routes (`/src/routes/`)
| Route file | Path | Purpose |
|---|---|---|
| `__root.tsx` | (layout) | Navbar, page, Footer, MobileActionBar; `WebSite` schema |
| `index.tsx` | `/` | Homepage: hero (starfield, pill + headline, stacked project screenshots), "Why choose us" label + "Choosing the wrong web designer is an expensive mistake" (David's exact wording: intro + a card on the right with "The three most common issues we hear about", numbered 01–03; don't edit it), "Why Billings Builds" (David's live-site section, copied exactly: "KC-based agency that prioritizes quality and speed" + skyline photo; don't edit it), "Why choose us" (5-star Google reviews, see the work, new company with years of experience; holds the Google rating), "Why it matters" copy + before/after reveal card (`RevealCompare`, `#work`), `StartCta`. `LocalBusiness` schema |
| `website-design.tsx` | `/website-design` | Main service page (`ServicePage`) |
| `ads.tsx` | `/ads` | Google & Meta ads (`ServicePage`) |
| `seo-ai-search.tsx` | `/seo-ai-search` | SEO, Google Maps, and AI search on one page (`ServicePage`) |
| `about.tsx` | `/about` | David's original About page (kept as he wrote it, don't rework its copy or layout): hero with KC photo, Our story, then `AuditCta` ("Are you ready to scale your business?" → `/start`) |
| `services.tsx` | `/services` | All three services as cards (`ServiceCard`), website design featured |
| `faq.tsx` | `/faq` | All FAQs by group + Investment (starting prices). `FAQPage` schema |
| `blog/index.tsx` | `/blog` | Blog index |
| `blog/$slug.tsx` | `/blog/:slug` | Blog post (loader → `getPost`; 404 for unknown or draft slugs in production) |
| `start.tsx` | `/start` | Project inquiry form (`StartForm`). Every Start a Project button links here |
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
