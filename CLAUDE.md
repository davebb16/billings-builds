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
  - Wordmark: Conneqt (Navbar logo only)
- Routing: TanStack Router (file-based in `/src/routes/`)
  - Pages/layouts in `/src/routes/`
  - Use `<Link />` for internal routes, `<a href>` for external URLs
  - Use `useNavigate`, `<Outlet />`
  - Route tree auto-generates via `@tanstack/router-plugin` — don't edit `routeTree.gen.ts`
- Data: TanStack Query for all fetching, caching, mutations
  - Prefer `useQuery` / `useMutation` / `useSuspenseQuery`
  - Co-locate queries in hooks or components

## Brand & Design System
- **Theme**: Dark-first. No light mode toggle needed.
- **Background**: `oklch(0.071 0 0)` ≈ `#09090B` (zinc-950)
- **Primary / Red accent**: `oklch(0.638 0.239 25)` ≈ `red-500`. Used for CTAs, section labels, and single accent words
- **Card surface**: `oklch(0.115 0 0)` ≈ `#18181B` (zinc-900)
- **Body text**: `zinc-400`; secondary text `zinc-500/600`
- **Border**: `oklch(1 0 0 / 8%)`, or `border-white/10` for list dividers
- **Grain**: `.grain` on the root layout adds a fixed film-grain overlay
- **Section max-width**: `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8` (`.section-container`)
- **Responsive breakpoints**: Mobile-first. `md:` for desktop nav, `lg:` for layout shifts
- **Primary button**: `CtaButton` (red, white text)

### Avoiding the "AI template" look
- Big, tight display type (`font-display font-semibold tracking-tight`); hero headline uses `clamp()` up to ~8.5rem
- No pulsing "status" pills or bouncing scroll hints. Gradient text (`.accent-gradient-text`) and `.violet-glow` are reserved for the home page closing CTA card
- Don't repeat the badge → heading → grid-of-icon-cards pattern; vary section layouts (numbered lists, timelines, statements)
- Hero is centered; prefer left-aligned or asymmetric layouts for the other sections
- Copy: use "we", no em dashes, no "not just X" phrasing. Use concrete details (calls, bookings, Google Maps, ChatGPT) instead of vague marketing language

### Positioning
- Audience: small businesses (not tied to one industry)
- Services: hand-built websites, Google & AI search optimization, Google/Meta ads, hosting & care
- Primary CTA everywhere: **Missing Piece** ("Find My Missing Piece"), linking to `/contact`
- Home page title: `Billings Builds | Websites, SEO & Ads for Small Businesses`. Keep `index.html` meta in sync with the home route's `head()`, because crawlers and link previews read `index.html`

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
| `SignatureLogo` | Inline SVG of David Billings' handwritten signature — uses `currentColor` for theming |
| `Navbar` | Site nav: logo, Home, Services dropdown (shadcn `NavigationMenu`, links to service pages), About, Free Audit CTA |
| `ServiceCard` | Linked card for one service (`compact` shows the one-line summary). Used on home and service pages |
| `AuditCta` | Closing "free audit" CTA card used at the bottom of pages |
| `NotFound` | Branded 404 page, set as the router's `defaultNotFoundComponent` in `main.tsx` |
| `Footer` | Site footer with signature, nav links, social icons |
| `SpaceBackground` | Animated star/space canvas background for hero section |
| `CtaButton` | Red primary CTA button (wraps shadcn `Button`) |
| `SectionBadge` | Small red uppercase section label (wraps shadcn `Badge`) |

### shadcn Primitives (`/src/components/ui/`)
<!-- List installed shadcn components as they are added -->
accordion, badge, button, card, form, input, label, navigation-menu (viewport restyled dark), select, separator, textarea

### Shared data (`/src/lib/`)
- `analytics.ts`: Google Analytics 4 (`G-LQ201750BM`), loaded only in production builds. Use `trackAuditClick(location)` on any new link to `/contact`, `trackEmailClick(location)` on `mailto:` links, and `trackEvent()` for anything else. Never send personal info (names, emails, phones, messages). If tracking changes, update the privacy policy to match
- `services.ts`: the four services and all of their page content (meta, headline, what's included, good-fit list, FAQs). Drives the home page cards, the Navbar dropdown, and `/services/$slug`. To add a service, add an entry here and a `<url>` in `public/sitemap.xml`

## Image Assets (`/src/assets/images/`)
<!-- List image assets as they are added -->
- Import images as ES modules: `import img from "@/assets/images/file.webp"`

## Routes (`/src/routes/`)
| Route file | Path | Purpose |
|---|---|---|
| `__root.tsx` | (layout) | Root layout — wraps all pages with Navbar + Footer |
| `index.tsx` | `/` | Home / landing page |
| `about.tsx` | `/about` | About the business and founder |
| `services/$slug.tsx` | `/services/:slug` | One template for all service pages, content from `src/lib/services.ts` |
| `contact.tsx` | `/contact` | Contact form / free audit request (EmailJS) |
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
