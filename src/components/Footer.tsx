import { useMobileActionBarVisible } from '@/hooks/useMobileActionBarVisible'
import { cn, isLiveUrl } from '@/lib/utils'
import { BBB_PROFILE_URL, BBB_SEAL_SRC } from '@/lib/contactInfo'
import { Link } from '@tanstack/react-router'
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

const footerLinks = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
  { to: '/privacy-policy', label: 'Privacy Policy' },
  { to: '/terms-of-service', label: 'Terms of Service' },
] as const

export function Footer() {
  // Leave room for the sticky Call / Book a Call bar on phones
  const barVisible = useMobileActionBarVisible()

  return (
    <footer className={cn('border-t border-white/8', barVisible && 'pb-20 md:pb-0')}>
      <div className="section-container flex flex-col items-center gap-6 py-10 text-sm text-zinc-500 lg:grid lg:grid-cols-[1fr_auto_1fr]">
        {/* Far left: BBB's official seal (loaded from BBB and linked to our profile, as their seal code requires),
            then the copyright */}
        <div className="order-last flex items-center gap-8 lg:order-none lg:justify-self-start">
          {isLiveUrl(BBB_PROFILE_URL) && (
            <a href={`${BBB_PROFILE_URL}/#sealclick`} target="_blank" rel="nofollow noopener noreferrer" className="shrink-0">
              <img
                src={BBB_SEAL_SRC}
                alt="Billings Builds, LLC BBB Business Review"
                width={69}
                height={145}
                loading="lazy"
                decoding="async"
                className="h-20 w-auto"
              />
            </a>
          )}
          <span>© {__BUILD_YEAR__} Billings Builds LLC</span>
        </div>

        <nav aria-label="Footer" className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
          {footerLinks.map(({ to, label }) => (
            <Link key={to} to={to} className="hover:text-white transition-colors">
              {label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3 lg:justify-self-end">
          {socialLinks.filter((link) => !link.hidden).map(({ icon: Icon, href, label }) => (
            <a
              key={label}
              href={href}
              aria-label={label}
              target="_blank"
              rel="noopener noreferrer"
              className="h-8 w-8 rounded-lg border border-white/10 flex items-center justify-center text-zinc-500 hover:text-red-500 hover:border-red-500/30 transition-all duration-200 cursor-pointer"
            >
              <Icon className="h-4 w-4" />
            </a>
          ))}
        </div>
      </div>
    </footer>
  )
}
