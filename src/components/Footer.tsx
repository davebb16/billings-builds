import { Link } from '@tanstack/react-router'
import { ArrowUpRight, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react'
import { services } from '@/lib/services'
import { posts } from '@/lib/blog'
import { LOCATION } from '@/lib/site'
import { BBB_PROFILE_URL, CONTACT_EMAIL, CONTACT_PHONE, CONTACT_PHONE_HREF } from '@/lib/contactInfo'
import { trackCallClick, trackEmailClick, trackStartClick } from '@/lib/analytics'
import { useMobileActionBarVisible } from '@/hooks/useMobileActionBarVisible'
import { cn, isLiveUrl } from '@/lib/utils'
import { siFacebook, siInstagram, siTiktok, siX, type SimpleIcon } from 'simple-icons'

function LinkedinIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  )
}

function brandIcon(icon: SimpleIcon) {
  return function BrandIcon({ className }: { className?: string }) {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d={icon.path} />
      </svg>
    )
  }
}

// TODO: add the real X profile URL, then remove `hidden: true`
const socialLinks = [
  { icon: brandIcon(siInstagram), href: 'https://www.instagram.com/billingsbuilds/', label: 'Instagram', hidden: false },
  { icon: brandIcon(siFacebook), href: 'https://www.facebook.com/profile.php?id=61597009964278', label: 'Facebook', hidden: false },
  { icon: brandIcon(siX), href: 'https://x.com/', label: 'X', hidden: true },
  { icon: brandIcon(siTiktok), href: 'https://www.tiktok.com/@billings.builds7', label: 'TikTok', hidden: false },
  { icon: LinkedinIcon, href: 'https://www.linkedin.com/company/billings-builds/', label: 'LinkedIn', hidden: false },
]

const companyLinks = [
  { to: '/about', label: 'About' },
  { to: '/blog', label: 'Blog' },
  { to: '/faq', label: 'FAQ' },
] as const

const legalLinks = [
  { to: '/privacy-policy', label: 'Privacy Policy' },
  { to: '/terms-of-service', label: 'Terms of Service' },
] as const

function BbbBadge() {
  const className = 'mt-6 inline-flex items-center gap-2.5 rounded-lg border border-white/10 px-3 py-2 text-zinc-400'
  const content = (
    <>
      <ShieldCheck className="h-4 w-4 text-zinc-500" aria-hidden="true" />
      <span>
        <span className="font-semibold text-white">BBB</span> Accredited Business
      </span>
    </>
  )

  if (!isLiveUrl(BBB_PROFILE_URL)) {
    return <p className={className}>{content}</p>
  }

  return (
    <a
      href={BBB_PROFILE_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="BBB Accredited Business. View our BBB profile (opens in a new tab)"
      className={cn(className, 'transition-colors hover:border-white/20 hover:text-white')}
    >
      {content}
      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
    </a>
  )
}

const headingClass = 'mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500'
const linkClass = 'text-zinc-400 transition-colors hover:text-white'

export function Footer() {
  const latestPosts = posts.slice(0, 3)
  // Leave room for the sticky Call / Start a Project bar on phones
  const barVisible = useMobileActionBarVisible()

  return (
    <footer className={cn('border-t border-white/8 text-sm', barVisible && 'pb-20 md:pb-0')}>
      <div className="section-container grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.4fr]">
        <div>
          <p className="font-['Conneqt'] text-lg tracking-tight text-white">Billings Builds</p>
          <p className="mt-3 max-w-xs leading-relaxed text-zinc-400">
            Premium websites for Kansas City builders, remodelers, and high-end service businesses.
          </p>
          <ul className="mt-6 space-y-2.5 text-zinc-400">
            <li className="flex items-center gap-2.5">
              <MapPin className="h-4 w-4 text-zinc-500" aria-hidden="true" />
              Based in {LOCATION.label}
            </li>
            <li>
              <a href={CONTACT_PHONE_HREF} onClick={() => trackCallClick('footer')} className={cn(linkClass, 'flex items-center gap-2.5')}>
                <Phone className="h-4 w-4 text-zinc-500" aria-hidden="true" />
                {CONTACT_PHONE}
              </a>
            </li>
            <li>
              <a href={`mailto:${CONTACT_EMAIL}`} onClick={() => trackEmailClick('footer')} className={cn(linkClass, 'flex items-center gap-2.5')}>
                <Mail className="h-4 w-4 text-zinc-500" aria-hidden="true" />
                {CONTACT_EMAIL}
              </a>
            </li>
          </ul>
          <BbbBadge />
        </div>

        <nav aria-labelledby="footer-services">
          <p id="footer-services" className={headingClass}>Services</p>
          <ul className="space-y-2.5">
            {services.map(({ path, name }) => (
              <li key={path}>
                <Link to={path} className={linkClass}>{name}</Link>
              </li>
            ))}
            <li>
              <Link to="/services" className={linkClass}>All services</Link>
            </li>
          </ul>
        </nav>

        <nav aria-labelledby="footer-company">
          <p id="footer-company" className={headingClass}>Company</p>
          <ul className="space-y-2.5">
            {companyLinks.map(({ to, label }) => (
              <li key={to}>
                <Link to={to} className={linkClass}>{label}</Link>
              </li>
            ))}
            <li>
              <Link to="/start" onClick={() => trackStartClick('footer')} className="font-medium text-red-500 transition-colors hover:text-red-400">
                Start a Project
              </Link>
            </li>
          </ul>
        </nav>

        {latestPosts.length > 0 && (
          <nav aria-labelledby="footer-posts">
            <p id="footer-posts" className={headingClass}>From the blog</p>
            <ul className="space-y-3">
              {latestPosts.map(({ slug, title }) => (
                <li key={slug}>
                  <Link to="/blog/$slug" params={{ slug }} className={cn(linkClass, 'leading-snug')}>{title}</Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>

      <div className="border-t border-white/8">
        <div className="section-container flex flex-col items-center gap-5 py-8 text-zinc-500 sm:flex-row sm:justify-between">
          <div className="flex flex-col items-center gap-3 sm:flex-row sm:gap-6">
            <span>© {__BUILD_YEAR__} Billings Builds LLC</span>
            <nav aria-label="Legal" className="flex gap-6">
              {legalLinks.map(({ to, label }) => (
                <Link key={to} to={to} className="transition-colors hover:text-white">{label}</Link>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-3">
            {socialLinks.filter((link) => !link.hidden).map(({ icon: Icon, href, label }) => (
              <a
                key={label}
                href={href}
                aria-label={label}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/10 text-zinc-500 transition-all duration-200 hover:border-red-500/30 hover:text-red-500"
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}
