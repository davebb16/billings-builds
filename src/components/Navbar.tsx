import { useState, useEffect } from 'react'
import { Link, useLocation } from '@tanstack/react-router'
import { ArrowRight, Menu, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { services } from '@/lib/services'
import { CtaButton } from '@/components/CtaButton'
import { PromoBar } from '@/components/PromoBar'
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from '@/components/ui/navigation-menu'
import bbLogo from '@/assets/images/bb-logo.webp'
import { trackAuditClick } from '@/lib/analytics'

const navLinkClass =
  'px-4 py-2 text-sm text-zinc-400 hover:text-white rounded-lg hover:bg-white/5 transition-all duration-200 cursor-pointer'

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const onServicePage = useLocation({ select: (location) => location.pathname.startsWith('/services') })
  // The home hero is always dark, so the header stays dark there even in light mode
  const onHomePage = useLocation({ select: (location) => location.pathname === '/' })

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handler, { passive: true })
    return () => window.removeEventListener('scroll', handler)
  }, [])

  return (
    <header className={cn('fixed top-0 left-0 right-0 z-50 pt-4', onHomePage && 'theme-dark')}>
      {/* Same width and side padding as .section-container, so the bar lines up with page content */}
      <div className="section-container">
      <nav
        className={cn(
          // No backdrop-blur on purpose: Chrome re-draws a blurred bar when scrolling stops (under the fixed
          // grain overlay), and it flickered in and out over the hero screenshots. A near-solid background
          // instead (same reason PromoBar has no blur)
          'w-full rounded-2xl px-5 py-3 transition-[background-color,border-color,box-shadow] duration-300',
          scrolled
            ? 'bg-zinc-950/95 border border-white/10 shadow-2xl shadow-black/50'
            : 'bg-zinc-950/80 border border-white/8',
        )}
      >
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 cursor-pointer group">
            <img src={bbLogo} alt="" width={32} height={32} className="h-8 w-8 rounded-lg" />
            <span className="font-['Conneqt'] text-base tracking-tight text-white">Billings Builds</span>
          </Link>

          {/* Desktop nav */}
          <NavigationMenu className="hidden md:flex">
            <NavigationMenuList className="gap-1 space-x-0">
              <NavigationMenuItem>
                <NavigationMenuLink asChild>
                  <Link
                    to="/"
                    className={navLinkClass}
                    activeOptions={{ exact: true, includeHash: false }}
                    activeProps={{ className: 'text-white bg-white/5' }}
                  >
                    Home
                  </Link>
                </NavigationMenuLink>
              </NavigationMenuItem>

              <NavigationMenuItem>
                <NavigationMenuTrigger
                  className={cn(
                    'h-auto bg-transparent px-4 py-2 font-normal text-zinc-400 hover:bg-white/5 hover:text-white focus:bg-white/5 focus:text-white data-[state=open]:bg-white/5 data-[state=open]:text-white data-[state=open]:hover:bg-white/5 data-[state=open]:focus:bg-white/5 cursor-pointer',
                    onServicePage && 'bg-white/5 text-white',
                  )}
                >
                  Services
                </NavigationMenuTrigger>
                <NavigationMenuContent>
                  <div className="w-64 p-2">
                    <ul className="flex flex-col">
                      {services.map(({ slug, icon: Icon, title }) => (
                        <li key={slug}>
                          <NavigationMenuLink asChild>
                            <Link
                              to="/services/$slug"
                              params={{ slug }}
                              className="group/item flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-zinc-300 transition-colors hover:bg-white/5 hover:text-white focus:bg-white/5 focus:text-white focus:outline-none"
                            >
                              <Icon
                                className="h-4 w-4 text-zinc-500 transition-colors group-hover/item:text-white"
                                aria-hidden="true"
                              />
                              {title}
                            </Link>
                          </NavigationMenuLink>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-1 border-t border-white/5 pt-1">
                      <NavigationMenuLink asChild>
                        <Link
                          to="/services"
                          className="flex items-center rounded-lg px-3 py-2.5 text-sm text-zinc-300 transition-colors hover:bg-white/5 hover:text-white focus:bg-white/5 focus:text-white focus:outline-none"
                        >
                          All services
                        </Link>
                      </NavigationMenuLink>
                      <NavigationMenuLink asChild>
                        <Link
                          to="/free-audit"
                          onClick={() => trackAuditClick('nav_services_menu')}
                          className="group/cta flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium text-red-500 transition-colors hover:bg-white/5 hover:text-red-400"
                        >
                          Get a free audit
                          <ArrowRight className="h-4 w-4 transition-transform group-hover/cta:translate-x-0.5" />
                        </Link>
                      </NavigationMenuLink>
                    </div>
                  </div>
                </NavigationMenuContent>
              </NavigationMenuItem>

              <NavigationMenuItem>
                <NavigationMenuLink asChild>
                  <Link
                    to="/contact"
                    className={navLinkClass}
                    activeProps={{ className: 'text-white bg-white/5' }}
                  >
                    Contact
                  </Link>
                </NavigationMenuLink>
              </NavigationMenuItem>

              <NavigationMenuItem>
                <NavigationMenuLink asChild>
                  <Link
                    to="/about"
                    className={navLinkClass}
                    activeProps={{ className: 'text-white bg-white/5' }}
                  >
                    About Us
                  </Link>
                </NavigationMenuLink>
              </NavigationMenuItem>
            </NavigationMenuList>
          </NavigationMenu>

          {/* CTA */}
          <div className="hidden md:flex items-center gap-3">
            <CtaButton asChild size="sm" className="hover:translate-y-0 shadow-lg shadow-red-500/25">
              <Link to="/start" onClick={() => trackAuditClick('nav')}>
                Book a Call
              </Link>
            </CtaButton>
          </div>

          {/* Mobile toggle */}
          <button
            className="md:hidden p-2 text-zinc-400 hover:text-white transition-colors cursor-pointer"
            onClick={() => setIsOpen(!isOpen)}
            aria-expanded={isOpen}
            aria-label={isOpen ? 'Close menu' : 'Open menu'}
          >
            {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile menu */}
        {isOpen && (
          <div className="md:hidden mt-3 pt-3 pb-2 border-t border-white/8 flex flex-col gap-1">
            <Link
              to="/"
              onClick={() => setIsOpen(false)}
              className="px-3 py-2.5 text-sm text-zinc-400 hover:text-white rounded-lg hover:bg-white/5 transition-all cursor-pointer"
            >
              Home
            </Link>
            <p className="px-3 pt-3 pb-1 text-xs font-semibold uppercase tracking-[0.2em] text-zinc-600">
              Services
            </p>
            {services.map(({ slug, icon: Icon, title }) => (
              <Link
                key={slug}
                to="/services/$slug"
                params={{ slug }}
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-3 px-3 py-2.5 text-sm text-zinc-400 hover:text-white rounded-lg hover:bg-white/5 transition-all cursor-pointer"
                activeProps={{ className: 'text-white bg-white/5' }}
              >
                <Icon className="h-4 w-4 text-zinc-500" aria-hidden="true" />
                {title}
              </Link>
            ))}
            <Link
              to="/services"
              activeOptions={{ exact: true }}
              onClick={() => setIsOpen(false)}
              className="px-3 py-2.5 text-sm text-zinc-400 hover:text-white rounded-lg hover:bg-white/5 transition-all cursor-pointer"
              activeProps={{ className: 'text-white bg-white/5' }}
            >
              All services
            </Link>
            <Link
              to="/contact"
              onClick={() => setIsOpen(false)}
              className="mt-2 px-3 py-2.5 text-sm text-zinc-400 hover:text-white rounded-lg hover:bg-white/5 transition-all cursor-pointer"
              activeProps={{ className: 'text-white bg-white/5' }}
            >
              Contact
            </Link>
            <Link
              to="/about"
              onClick={() => setIsOpen(false)}
              className="px-3 py-2.5 text-sm text-zinc-400 hover:text-white rounded-lg hover:bg-white/5 transition-all cursor-pointer"
              activeProps={{ className: 'text-white bg-white/5' }}
            >
              About Us
            </Link>
            <CtaButton asChild className="w-full mt-2 hover:translate-y-0">
              <Link
                to="/start"
                onClick={() => {
                  setIsOpen(false)
                  trackAuditClick('nav_mobile')
                }}
              >
                Book a Call
              </Link>
            </CtaButton>
          </div>
        )}
      </nav>
      <PromoBar />
      </div>
    </header>
  )
}
