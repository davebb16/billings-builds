import { useLocation } from '@tanstack/react-router'
import { PROMO } from '@/lib/promo'

/** Paths where the phone bar (Call / Book a Call) is hidden: the form is already the main thing */
const HIDDEN_ON = ['/start']

/** Whether MobileActionBar shows on this page. The footer uses it to leave room for the bar. Off while the
 *  offer bar (PromoBar) is running: its Claim it button does the same job on phones */
export function useMobileActionBarVisible() {
  const onPage = useLocation({ select: (location) => !HIDDEN_ON.includes(location.pathname) })
  return onPage && !PROMO.active
}
