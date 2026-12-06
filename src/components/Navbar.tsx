import { useState, useEffect } from 'react'
import { Link, useLocation } from '@tanstack/react-router'
import { ArrowRight, Menu, X } from 'lucide-react'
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
import bbLogo from '@/assets/images/bb-logo.png'
import { trackAuditClick } from '@/lib/analytics'

const navLinkClass =
  'px-4 py-2 text-sm text-zinc-400 hover:text-white rounded-lg hover:bg-white/5 transition-all duration-200 cursor-pointer'

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const onServicePage = useLocation({ select: (location) => location.pathname.startsWith('/services') })

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handler, { passive: true })
    return () => window.removeEventListener('scroll', handler)
  }, [])

  return (
    <header className="fixed top-0 left-0 right-0 z-50 flex justify-center pt-4 px-4">
      <nav
        className={cn(
          'w-full max-w-5xl rounded-2xl px-5 py-3 transition-all duration-300',
          scrolled
            ? 'bg-zinc-950/90 backdrop-blur-xl border border-white/10 shadow-2xl shadow-black/50'
            : 'bg-zinc-950/60 backdrop-blur-md border border-white/8',
        )}
      >
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 cursor-pointer group">
            <img src={bbLogo} alt="Billings Builds" className="h-8 w-8 rounded-lg" />
            <div className='flex gap-1'>
            <span
              className="text-white text-base tracking-tight"
              style={{ fontFamily: "'Conneqt', sans-serif" }}
            >
              Billings
            </span>
            <span
              className="text-base tracking-tight"
              style={{ fontFamily: "'Conneqt', sans-serif" }}
            >Builds</span>
            </div>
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
                  <div className="w-[34rem] p-2">
                    <ul className="grid grid-cols-2 gap-1">
                      {services.map(({ slug, icon: Icon, title, summary }) => (
                        <li key={slug}>
                          <NavigationMenuLink asChild>
                            <Link
                              to="/services/$slug"
                              params={{ slug }}
                              className="group/item flex h-full gap-3 rounded-xl p-3 transition-colors hover:bg-white/5 focus:bg-white/5 focus:outline-none"
                            >
                              <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-zinc-400 transition-colors group-hover/item:border-red-500/40 group-hover/item:text-red-500">
                                <Icon className="h-4 w-4" aria-hidden="true" />
                              </span>
                              <span>
                                <span className="block text-sm font-medium text-white">{title}</span>
                                <span className="mt-1 block text-xs leading-relaxed text-zinc-500">
                                  {summary}
                                </span>
                              </span>
                            </Link>
                          </NavigationMenuLink>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-2 flex items-center justify-between gap-4 rounded-xl border border-white/5 bg-white/[0.02] px-4 py-3">
                      <p className="text-xs text-zinc-500">Not sure what you need? We'll audit it for free.</p>
                      <NavigationMenuLink asChild>
                        <Link
                          to="/contact"
                          onClick={() => trackAuditClick('nav_services_menu')}
                          className="group/cta inline-flex flex-shrink-0 items-center text-xs font-medium text-red-500 hover:text-red-400"
                        >
                          Get a free audit
                          <ArrowRight className="ml-1 h-3 w-3 transition-transform group-hover/cta:translate-x-0.5" />
                        </Link>
                      </NavigationMenuLink>
                    </div>
                  </div>
                </NavigationMenuContent>
              </NavigationMenuItem>

              <NavigationMenuItem>
                <NavigationMenuLink asChild>
                  <Link
                    to="/about"
                    className={navLinkClass}
                    activeProps={{ className: 'text-white bg-white/5' }}
                  >
                    About
                  </Link>
                </NavigationMenuLink>
              </NavigationMenuItem>
            </NavigationMenuList>
          </NavigationMenu>

          {/* CTA */}
          <div className="hidden md:flex items-center gap-3">
            <Link to="/contact" onClick={() => trackAuditClick('nav')}>
              <CtaButton size="sm" className="hover:translate-y-0 shadow-lg shadow-red-500/25">
                Free Audit
              </CtaButton>
            </Link>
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
          <div className="md:hidden mt-3 pt-3 border-t border-white/8 flex flex-col gap-1">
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
              to="/about"
              onClick={() => setIsOpen(false)}
              className="mt-2 px-3 py-2.5 text-sm text-zinc-400 hover:text-white rounded-lg hover:bg-white/5 transition-all cursor-pointer"
              activeProps={{ className: 'text-white bg-white/5' }}
            >
              About
            </Link>
            <Link
              to="/contact"
              onClick={() => {
                setIsOpen(false)
                trackAuditClick('nav_mobile')
              }}
            >
              <CtaButton className="w-full mt-2 hover:translate-y-0">
                Free Audit
              </CtaButton>
            </Link>
          </div>
        )}
      </nav>
    </header>
  )
}
