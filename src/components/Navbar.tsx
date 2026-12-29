import { useState, useEffect, useRef } from 'react'
import { Link, useLocation } from '@tanstack/react-router'
import { ArrowRight, ChevronDown } from 'lucide-react'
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

// One line of the hamburger icon
const menuLineClass =
  'absolute left-0 h-0.5 w-5 rounded-full bg-current transition-[translate,rotate,scale,opacity] duration-300 ease-out motion-reduce:transition-none'
// Home, Services, Contact, and About Us share one all-caps style
const mobileLinkClass = 'py-3.5 text-sm font-semibold uppercase tracking-[0.2em] text-zinc-400 aria-[current=page]:text-red-500'
const mobileServiceClass = 'flex items-center gap-3 py-2.5 text-lg text-zinc-300 aria-[current=page]:text-red-500'

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const onServicePage = useLocation({ select: (location) => location.pathname.startsWith('/services') })
  // The home hero is always dark, so the nav bar stays dark there even in light mode (the offer bar and the open phone menu don't)
  const onHomePage = useLocation({ select: (location) => location.pathname === '/' })

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handler, { passive: true })
    return () => window.removeEventListener('scroll', handler)
  }, [])

  // While the full-screen phone menu is open: the page behind can't scroll or take focus, Escape closes it,
  // and so does growing past the phone layout (rotating a tablet)
  useEffect(() => {
    if (!isOpen) return
    const root = document.documentElement
    const behind = document.querySelectorAll('main, footer')
    const desktop = window.matchMedia('(min-width: 768px)')
    const close = () => setIsOpen(false)
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      close()
      toggleRef.current?.focus()
    }
    root.classList.add('overflow-hidden')
    behind.forEach((el) => el.setAttribute('inert', ''))
    document.addEventListener('keydown', onKeyDown)
    desktop.addEventListener('change', close)
    return () => {
      root.classList.remove('overflow-hidden')
      behind.forEach((el) => el.removeAttribute('inert'))
      document.removeEventListener('keydown', onKeyDown)
      desktop.removeEventListener('change', close)
    }
  }, [isOpen])

  return (
    <header className="fixed top-0 left-0 right-0 z-50 pt-4">
      {/* Same width and side padding as .section-container, so the bar lines up with page content */}
      <div className="section-container relative z-10">
      <nav
        className={cn(
          // No backdrop-blur on purpose: Chrome re-draws a blurred bar when scrolling stops (under the fixed
          // grain overlay), and it flickered in and out over the hero screenshots. A near-solid background
          // instead (same reason PromoBar has no blur)
          'w-full rounded-2xl px-5 py-3 transition-[background-color,border-color,box-shadow] duration-300',
          // Open phone menu: the bar melts into the full-screen menu behind it
          isOpen
            ? 'border border-transparent'
            : scrolled
              ? 'bg-zinc-950/95 border border-white/10 shadow-soft'
              : 'bg-zinc-950/80 border border-white/8 shadow-soft',
          onHomePage && !isOpen && 'theme-dark',
        )}
      >
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link to="/" onClick={() => setIsOpen(false)} className="flex items-center gap-2.5 cursor-pointer group">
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
                  asChild
                  className={cn(
                    'h-auto bg-transparent px-4 py-2 font-normal text-zinc-400 hover:bg-white/5 hover:text-white focus:bg-white/5 focus:text-white data-[state=open]:bg-white/5 data-[state=open]:text-white data-[state=open]:hover:bg-white/5 data-[state=open]:focus:bg-white/5 cursor-pointer',
                    onServicePage && 'bg-white/5 text-white',
                  )}
                >
                  {/* Hover opens the dropdown; clicking goes to the page with all the services */}
                  <Link to="/services">
                    Services
                    <ChevronDown
                      className="relative top-px ml-1 h-3 w-3 transition duration-300 group-data-[state=open]:rotate-180"
                      aria-hidden="true"
                    />
                  </Link>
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
            <CtaButton asChild size="sm" className="hover:translate-y-0">
              <Link to="/start" onClick={() => trackAuditClick('nav')}>
                Book a Call
              </Link>
            </CtaButton>
          </div>

          {/* Mobile toggle: the three lines turn into an X (and back) */}
          <button
            ref={toggleRef}
            type="button"
            className="md:hidden -mr-1 p-3 text-zinc-400 hover:text-white transition-colors cursor-pointer"
            onClick={() => setIsOpen(!isOpen)}
            aria-expanded={isOpen}
            aria-controls="mobile-menu"
            aria-label={isOpen ? 'Close menu' : 'Open menu'}
          >
            <span aria-hidden="true" className="relative block h-3.5 w-5">
              <span className={cn(menuLineClass, 'top-0', isOpen && 'translate-y-1.5 rotate-45')} />
              <span className={cn(menuLineClass, 'top-1.5', isOpen && 'scale-x-0 opacity-0')} />
              <span className={cn(menuLineClass, 'top-3', isOpen && '-translate-y-1.5 -rotate-45')} />
            </span>
          </button>
        </div>
      </nav>
      {/* Hidden, not removed, behind the open phone menu, so the page keeps its spacing */}
      <div className={cn(isOpen && 'max-md:hidden')}>
        <PromoBar />
      </div>
      </div>

      {/* Phone menu: fills the screen behind the logo and X, blurs the page, and follows the visitor's light/dark
          mode (also on the home page). Always in the page so it can fade both ways; `inert` + `invisible` while closed */}
      <div
        id="mobile-menu"
        inert={!isOpen}
        className={cn(
          'fixed inset-0 h-dvh overflow-y-auto overscroll-contain bg-background/80 backdrop-blur-xl light:bg-background/90 md:hidden',
          'transition-[opacity,visibility] duration-300 ease-out motion-reduce:transition-none',
          isOpen ? 'visible opacity-100' : 'invisible opacity-0',
        )}
      >
        <nav
          aria-label="Menu"
          className={cn(
            'flex min-h-full flex-col px-9 pt-24 pb-[max(2rem,env(safe-area-inset-bottom))] transition-[translate] duration-300 ease-out motion-reduce:transition-none',
            !isOpen && '-translate-y-3',
          )}
        >
          <Link to="/" activeOptions={{ exact: true, includeHash: false }} onClick={() => setIsOpen(false)} className={mobileLinkClass}>
            Home
          </Link>
          <Link
            to="/services"
            activeOptions={{ exact: true }}
            onClick={() => setIsOpen(false)}
            className={cn(mobileLinkClass, 'pb-1.5')}
          >
            Services
          </Link>
          {services.map(({ slug, icon: Icon, title }) => (
            <Link
              key={slug}
              to="/services/$slug"
              params={{ slug }}
              onClick={() => setIsOpen(false)}
              className={mobileServiceClass}
             
            >
              <Icon className="h-4 w-4 text-zinc-500" aria-hidden="true" />
              {title}
            </Link>
          ))}
          <Link to="/contact" onClick={() => setIsOpen(false)} className={cn(mobileLinkClass, 'mt-2')}>
            Contact
          </Link>
          <Link to="/about" onClick={() => setIsOpen(false)} className={mobileLinkClass}>
            About Us
          </Link>
          <div className="mt-auto pt-6">
            <CtaButton asChild size="lg" className="w-full py-6 text-base hover:translate-y-0">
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
        </nav>
      </div>
    </header>
  )
}
