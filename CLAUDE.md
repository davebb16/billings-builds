# CLAUDE.md – Project Guidelines

Read this fully at the start of every session.
You are working in the **Billings Builds** site — a React + Vite + TypeScript project for Billings Builds LLC (billingsbuilds.com), a freelancing business. Follow these rules strictly.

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
  - `.dot-texture` is a subtle dot pattern (uses `--dot-color`, adapts to both themes). The About Us hero uses it on the text side, next to the full-color KC photo cut on a diagonal. Service page heroes use it (on an opaque `bg-background` with a bottom border) to set them apart from the grid below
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

### Avoiding the "AI template" look
- Big, tight display type (`font-display font-semibold tracking-tight`); hero headline uses `clamp()` up to ~8.5rem
- No pulsing "status" pills. The home hero has a "Scroll" hint at the bottom; don't add more.
- Don't repeat the badge → heading → grid-of-icon-cards pattern; vary section layouts (numbered lists, timelines, statements)
- Hero is centered; prefer left-aligned or asymmetric layouts for the other sections
- Copy: use "we", no em dashes, no "not just X" phrasing. Use concrete details (calls, bookings, Google Maps, ChatGPT) instead of vague marketing language

### Positioning
- Location: **based in Kansas City, serving businesses everywhere.** Say where we're located (the home page "Why Billings Builds" section and the About Us hero, both with David's KC photo) but never position the business as KC-only or "for Kansas City businesses". Nothing about KC in the home hero. Don't name a state or street address
- Audience: businesses selling higher-value services (HVAC is the example used in illustrations). Never describe the business as being for "small businesses" anywhere on the site
- Services (in this order): Build New Websites (includes hosting & care), Optimize for AI (GEO), Google & Meta ads, Optimize for Google (SEO)
- Primary CTA everywhere: **Missing Piece** ("Find My Missing Piece"), linking to `/contact`
- Home page title: `Billings Builds | Websites, SEO, GEO, & Ads`. Page titles, descriptions, canonicals, Open Graph tags, and JSON-LD live only in each route's `head()` (`index.html` holds just charset, viewport, icons, and the two theme colors)

## Build, prerendering & hosting (SEO/GEO)
- Hosted on **Vercel**. `vercel.json` sets `cleanUrls` (so `/about` serves `about.html`) and long-term caching for `/assets/*`. There is no SPA rewrite: unknown URLs get the prerendered `404.html` with a real 404 status
- `npm run build` = type check → client build → SSR build of `src/entry-server.tsx` → `scripts/prerender.mjs`, which writes a full static HTML file for every page (so Google and AI crawlers that don't run JavaScript see the content), `404.html` (noindex), and `llms.txt` (generated from `services.ts`)
- **Pages to prerender come from `public/sitemap.xml`** (plus the legal pages). A new route must be added to the sitemap or it will 404 when loaded directly
- `src/router.tsx` creates the router for both the browser and the prerender. `main.tsx` waits for `router.load()`, then **hydrates** the prerendered HTML (`hydrateRoot`, with `router.ssr` set so the router renders exactly like the server). It does not redraw the page, which keeps Largest Contentful Paint fast. `<HeadContent />` lives in its own small root in `main.tsx` (not in `__root.tsx`), after removing the `[data-prerendered]` head tags
- **Hydration rule:** the first browser render must match the prerendered HTML. Anything that depends on the browser (localStorage, `window`, media queries, dates that can differ) must be read in an effect after mount, e.g. the forms load saved visitor details with `useEffect` + `form.reset`. A mismatch logs `[hydrate]` in the console
- Code must render on the server: no `window`/`document` during render (use effects). Content that animates in (like `StatTile` count-ups) should render its final value on the server (`StatTile` uses `useSyncExternalStore` so hydration still matches)
- **IndexNow** (Bing, Yandex, etc.; Google doesn't use it): after a deploy is live, run `npm run indexnow` (every sitemap page) or `npm run indexnow -- /about` (just the changed pages). The key file is `public/c6c30f514bc5b13539734ac7ac488910.txt` and must stay deployed. Only submit pages that changed
- Link previews (iMessage, social) use David's custom graphic `public/share-favicon.png` (1200×626), set in `__root.tsx`

## Project Structure
```
/src
  /assets/images/       → Image & media assets (import as modules, not URL strings)
  /components/          → Custom composed components (Navbar, HeroSection, Footer, etc.)
  /components/ui/       → shadcn primitives (editable when brand requires it)
  /routes/              → TanStack Router file-based routes
  /hooks/               → Custom hooks (queries, utils) — create as needed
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
| `Navbar` | Site nav (stays dark on the home page via `theme-dark`, follows the theme elsewhere): logo, Home, Services dropdown (shadcn `NavigationMenu`: a simple list of service names with plain icons, plus a "Get a free audit" link), About Us, Contact, Get Started CTA |
| `ServiceCard` | Linked image card for one service: illustration, title, one-line summary. 4 across on `lg` on the home page |
| `ContactForm` | Simple message form for `/contact` (first/last name, email, optional phone, message). Emails a **General inquiry**. Prefills from and saves to `visitorInfo` |
| `AuditCta` | Closing "free audit" CTA card (home, About Us) |
| `LeadForm` | One-step lead form (phone, first/last name, business name required; website optional) that emails a **New lead**, then a thank-you offering optional details (a service-specific questionnaire, or Skip for now) that email **Lead details**. Used on `/free-audit` (audit questions, or a service's questions via `?service=`) and at `#get-started` on each service page. No service picker in step 2: they already asked for an audit. Single-choice questions are dropdowns (shadcn `Select`), multi-choice are chips. Step 2 never asks for email (if the visitor gave one on the contact form earlier, it's included in the lead emails). Questions can start a new titled `section` (the website form opens with "What you’re looking for", then "Tell us about your business"), can be `half` width so two share a row (revenue and customer value), and can have a `showIf` follow-up (e.g. "How many business days?" after "Are you in a rush?" = Yes). Details a visitor already typed (name, phone, email, business, website) are remembered in their browser (`src/lib/visitorInfo.ts`, localStorage) and prefill both forms. To review step 2 without submitting, open a page with the form on the dev server with `?preview=step2` (e.g. `/free-audit?preview=step2`, `/services/website-design?preview=step2#get-started`); it does nothing in production. Failed sends log EmailJS's reason to the console. GA4: `generate_lead` when the first email succeeds, `lead_details` when answers are sent |
| `StatTile` | Cited stat card for service pages: red top accent, number counts up when scrolled into view (skipped for reduced motion), source link |
| `NotFound` | Branded 404 page, set as the router's `defaultNotFoundComponent` in `main.tsx` |
| `Footer` | One-row site footer: copyright (left), page + legal links (centered), social icons (right); stacks on mobile. Socials: Instagram, Facebook, TikTok (via `simple-icons`) and LinkedIn (inline SVG); X is hidden until it has a real profile URL |
| `SpaceBackground` | Animated star/space canvas background for hero section |
| `BeforeAfter` | Drag-to-compare image slider (range input overlay); not currently used on any page. Example images (C and R Window Cleaning) in `/src/assets/images/before-after/` |
| `CtaButton` | Red primary CTA button (wraps shadcn `Button`) |
| `SectionBadge` | Small red uppercase section label (wraps shadcn `Badge`) |

### shadcn Primitives (`/src/components/ui/`)
<!-- List installed shadcn components as they are added -->
accordion, badge, button, card, form, input, label, navigation-menu (viewport restyled dark), select, separator, textarea, toggle, toggle-group (used as option chips in LeadForm)

### Shared data (`/src/lib/`)
- `leadForms.ts`: the step-2 questionnaires for `LeadForm`, keyed by `audit` plus each service slug. Keep each set to 3–5 mostly multiple-choice questions. If you add fields that collect new kinds of info, update the privacy policy's Section 1 list
- `contactInfo.ts`: the public email (david@billingsbuilds.com) and phone. Always use these, never hard-code contact details
- `email.ts`: `sendEmail()`, the one place that talks to EmailJS (checks the keys are set, logs EmailJS's error reason on failure)
- `analytics.ts`: Google Analytics 4 (`G-LQ201750BM`), loaded only on the live domain (`billingsbuilds.com`), never in dev, local production builds, or Vercel previews. Use `trackAuditClick(location)` on any new link to `/contact`, `trackEmailClick(location)` on `mailto:` links, and `trackEvent()` for anything else. Never send personal info (names, emails, phones, messages). If tracking changes, update the privacy policy to match
- `services.ts`: the four services (slug, icon, title, summary, card image) and all of their page content (meta, eyebrow, headline, optional cited stats (with an optional `statsDetail` heading + paragraphs under the cards), FAQs). Drives the home page cards, the Navbar dropdown, and `/services/$slug`. Card images are SVG illustrations in `src/assets/images/services/`, each with a `-light.svg` twin shown in light mode, plus `-plain` / `-light-plain` versions without the colored background for service pages (`ServiceImage variant="plain"`) (16:10, 800×500 viewBox), dark-mode UI windows on two-color Tailwind gradient backgrounds (orange-600→rose-700, violet-600→fuchsia-600, blue-600→indigo-700, emerald-600→teal-700). The example business is an HVAC company. To add a service, add an entry here and a `<url>` in `public/sitemap.xml`

## Image Assets (`/src/assets/images/`)
<!-- List image assets as they are added -->
- Import images as ES modules: `import img from "@/assets/images/file.webp"`

## Routes (`/src/routes/`)
| Route file | Path | Purpose |
|---|---|---|
| `__root.tsx` | (layout) | Root layout — wraps all pages with Navbar + Footer |
| `index.tsx` | `/` | Home / landing page |
| `about.tsx` | `/about` | About the business and founder |
| `services/$slug.tsx` | `/services/:slug` | One template for all service pages, content from `src/lib/services.ts`. Dark hero with the service's graphic (background-free `plain` version), plus a Get Started button that jumps to the `#get-started` form, which ends the page |
| `contact.tsx` | `/contact` | General contact page, one column: free audit banner, then the message form (`ContactForm`), then email and phone cards. Header and footer "Contact" link here |
| `free-audit.tsx` | `/free-audit` | Free audit page with `LeadForm`. Step 2 shows the audit questions, or `?service=<slug>` swaps in that service's questions. Every "free audit" / Get Started button links here |
| `privacy-policy.tsx` | `/privacy-policy` | Privacy policy |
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
