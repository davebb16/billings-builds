import { useLocation } from '@tanstack/react-router'

/** Paths where the phone bar (Call / Start a Project) is hidden: the form is already the main thing */
const HIDDEN_ON = ['/start']

/** Whether MobileActionBar shows on this page. The footer uses it to leave room for the bar */
export function useMobileActionBarVisible() {
  return useLocation({ select: (location) => !HIDDEN_ON.includes(location.pathname) })
}
