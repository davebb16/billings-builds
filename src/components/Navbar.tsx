import { useState, useEffect } from 'react'
import { Link, useLocation } from '@tanstack/react-router'
import { ArrowRight, Menu, X } from 'lucide-react'
import { PROMO } from '@/lib/promo'
import { cn } from '@/lib/utils'
import { services } from '@/lib/services'
import { CtaButton } from '@/components/CtaButton'
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from '@/components/ui/navigation-menu'
import bbLogo from '@/assets/images/bb-logo.webp'
import { trackStartClick } from '@/lib/analytics'

const navLinkClass =
  'px-4 py-2 text-sm text-zinc-400 hover:text-white rounded-lg hover:bg-white/5 transition-all duration-200 cursor-pointer'
const mobileLinkClass =
  'flex items-center gap-3 px-3 py-2.5 text-sm text-zinc-400 hover:text-white rounded-lg hover:bg-white/5 transition-all cursor-pointer'
const activeProps = { className: 'text-white bg-white/5' }

const pageLinks = [
  { to: '/about', label: 'About' },
  { to: '/blog', label: 'Blog' },
  { to: '/faq', label: 'FAQ' },
] as const

const servicePaths: string[] = ['/services', ...services.map((service) => service.path)]

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const onServicePage = useLocation({ select: (location) => servicePaths.includes(location.pathname) })
  // The home hero is always dark, so the header stays dark there even in light mode
  const onHomePage = useLocation({ select: (location) => location.pathname === '/' })

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handler, { passive: true })
    return () => window.removeEventListener('scroll', handler)
  }, [])

  const close = () => setIsOpen(false)

  return (
    <header className={cn('fixed left-0 right-0 z-50 pt-4', PROMO.active ? 'top-9' : 'top-0', onHomePage && 'theme-dark')}>
      {/* Same width and side padding as .section-container, so the bar lines up with page content */}
      <div className="section-container">
        <nav
          aria-label="Main"
          className={cn(
            'w-full rounded-2xl px-5 py-3 transition-all duration-300',
            scrolled
              ? 'bg-zinc-950/90 backdrop-blur-xl border border-white/10 shadow-2xl shadow-black/50'
              : 'bg-zinc-950/60 backdrop-blur-md border border-white/8',
          )}
        >
          <div className="flex items-center justify-between">
            <Link to="/" className="group flex cursor-pointer items-center gap-2.5" aria-label="Billings Builds home">
              <img src={bbLogo} alt="" width={32} height={32} className="h-8 w-8 rounded-lg" />
              <span className="font-['Conneqt'] text-base tracking-tight text-white">Billings Builds</span>
            </Link>

            {/* Desktop nav */}
            <NavigationMenu className="hidden md:flex">
              <NavigationMenuList className="gap-1 space-x-0">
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
                    <ul className="flex w-64 flex-col p-2">
                      {services.map(({ path, icon: Icon, name, navName }) => (
                        <li key={path}>
                          <NavigationMenuLink asChild>
                            <Link
                              to={path}
                              className="group/item flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-zinc-300 transition-colors hover:bg-white/5 hover:text-white focus:bg-white/5 focus:text-white focus:outline-none"
                            >
                              <Icon
                                className="h-4 w-4 text-zinc-500 transition-colors group-hover/item:text-white"
                                aria-hidden="true"
                              />
                              {navName ?? name}
                            </Link>
                          </NavigationMenuLink>
                        </li>
                      ))}
                      <li className="mt-1 border-t border-white/8 pt-1">
                        <NavigationMenuLink asChild>
                          <Link
                            to="/services"
                            className="group/item flex items-center gap-1.5 rounded-lg px-3 py-2.5 text-sm font-medium text-red-500 transition-colors hover:bg-white/5 hover:text-red-400 focus:bg-white/5 focus:outline-none"
                          >
                            All services
                            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover/item:translate-x-0.5" aria-hidden="true" />
                          </Link>
                        </NavigationMenuLink>
                      </li>
                    </ul>
                  </NavigationMenuContent>
                </NavigationMenuItem>

                {pageLinks.map(({ to, label }) => (
                  <NavigationMenuItem key={to}>
                    <NavigationMenuLink asChild>
                      <Link to={to} className={navLinkClass} activeProps={activeProps}>
                        {label}
                      </Link>
                    </NavigationMenuLink>
                  </NavigationMenuItem>
                ))}
              </NavigationMenuList>
            </NavigationMenu>

            <CtaButton asChild size="sm" className="hidden shadow-lg shadow-red-500/25 hover:translate-y-0 md:inline-flex">
              <Link to="/start" onClick={() => trackStartClick('nav')}>
                Get Started
              </Link>
            </CtaButton>

            {/* Mobile toggle */}
            <button
              type="button"
              className="cursor-pointer p-2 text-zinc-400 transition-colors hover:text-white md:hidden"
              onClick={() => setIsOpen(!isOpen)}
              aria-expanded={isOpen}
              aria-controls="mobile-menu"
              aria-label={isOpen ? 'Close menu' : 'Open menu'}
            >
              {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>

          {/* Mobile menu */}
          {isOpen && (
            <div id="mobile-menu" className="mt-3 flex flex-col gap-1 border-t border-white/8 pt-3 pb-2 md:hidden">
              <p className="px-3 pt-1 pb-1 text-xs font-semibold uppercase tracking-[0.2em] text-zinc-600">Services</p>
              {services.map(({ path, icon: Icon, name, navName }) => (
                <Link key={path} to={path} onClick={close} className={mobileLinkClass} activeProps={activeProps}>
                  <Icon className="h-4 w-4 text-zinc-500" aria-hidden="true" />
                  {navName ?? name}
                </Link>
              ))}
              <Link to="/services" onClick={close} className={mobileLinkClass} activeProps={activeProps}>
                All services
              </Link>
              <div className="my-2 border-t border-white/8" />
              {pageLinks.map(({ to, label }) => (
                <Link key={to} to={to} onClick={close} className={mobileLinkClass} activeProps={activeProps}>
                  {label}
                </Link>
              ))}
              <CtaButton asChild className="mt-2 w-full hover:translate-y-0">
                <Link
                  to="/start"
                  onClick={() => {
                    close()
                    trackStartClick('nav_mobile')
                  }}
                >
                  Get Started
                  <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
                </Link>
              </CtaButton>
            </div>
          )}
        </nav>
      </div>
    </header>
  )
}
