import { Link } from '@tanstack/react-router'
import { ArrowRight, Phone } from 'lucide-react'
import { CtaButton } from '@/components/CtaButton'
import { CONTACT_PHONE_HREF } from '@/lib/contactInfo'
import { trackCallClick, trackStartClick } from '@/lib/analytics'
import { useMobileActionBarVisible } from '@/hooks/useMobileActionBarVisible'


/** Phones and small tablets: a bar pinned to the bottom with Call and Book a Call (to /start) */
export function MobileActionBar() {
  const visible = useMobileActionBarVisible()
  if (!visible) return null

  return (
    <nav
      aria-label="Quick actions"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-zinc-950/90 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-xl md:hidden"
    >
      <div className="grid grid-cols-[auto_1fr] gap-3">
        <a
          href={CONTACT_PHONE_HREF}
          onClick={() => trackCallClick('mobile_bar')}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-white/15 px-5 text-sm font-medium text-white transition-colors hover:bg-white/5"
        >
          <Phone className="h-4 w-4" aria-hidden="true" />
          Call
        </a>
        <CtaButton asChild className="h-11 text-sm hover:translate-y-0">
          <Link to="/start" onClick={() => trackStartClick('mobile_bar')}>
            Book a Call
            <ArrowRight className="ml-1.5 h-4 w-4" aria-hidden="true" />
          </Link>
        </CtaButton>
      </div>
    </nav>
  )
}
