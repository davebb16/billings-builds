// Fades page content in as it scrolls into view. In every <main> > <section> except the first
// (the page hero, which must paint right away for LCP), each top-level block of the section's
// .section-container (heading, paragraph group, card, list...) fades up on its own when it reaches
// the screen. Lists and grids fade their items in one after another instead.
//
// - Runs only in the browser, after hydration, so the prerendered HTML always has everything
//   visible (crawlers, no-JS, and the hydration match are unaffected)
// - Hiding is gated by the `reveal-ready` class this adds to <html>, and the CSS only applies
//   with no reduced-motion preference (see "Scroll reveal" in App.css)
// - Uses data attributes, not classes, so React re-renders never wipe them
// - A MutationObserver picks up the new content after client-side navigation

const CONTAINERS = 'main > section:not(:first-child) .section-container'
const STAGGER_MS = 90
const MAX_DELAY_MS = 450

/** Lists and grids reveal their items one by one */
function isGroup(el: Element) {
  return el.tagName === 'UL' || el.tagName === 'OL' || /(^|\s)(grid|space-y-\S+)(\s|$)/.test(el.className)
}

export function initReveal() {
  if (typeof IntersectionObserver === 'undefined') return

  const seen = new WeakSet<Element>()
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        const el = entry.target
        el.setAttribute('data-revealed', '')
        io.unobserve(el)
        // Once the fade is over, hand transitions back to the element's own styles (hover effects)
        window.setTimeout(() => {
          el.setAttribute('data-reveal-done', '')
          if (el instanceof HTMLElement) el.style.transitionDelay = ''
        }, 1000 + MAX_DELAY_MS)
      }
    },
    // Start once an item is ~10% of the screen above the bottom edge
    { rootMargin: '0px 0px -10% 0px' },
  )

  const watch = (el: Element, delay = 0) => {
    if (seen.has(el)) return
    seen.add(el)
    el.setAttribute('data-reveal', '')
    if (delay && el instanceof HTMLElement) el.style.transitionDelay = `${delay}ms`
    io.observe(el)
  }

  const scan = () => {
    document.querySelectorAll(CONTAINERS).forEach((container) => {
      // Skip containers nested inside another one (they're covered by the outer one)
      if (container.parentElement?.closest('.section-container')) return
      for (const block of container.children) {
        if (isGroup(block) && block.children.length > 1) {
          Array.from(block.children).forEach((item, i) => watch(item, Math.min(i * STAGGER_MS, MAX_DELAY_MS)))
        } else {
          watch(block)
        }
      }
    })
  }

  scan()
  document.documentElement.classList.add('reveal-ready')

  let queued = false
  new MutationObserver(() => {
    if (queued) return
    queued = true
    requestAnimationFrame(() => {
      queued = false
      scan()
    })
  }).observe(document.getElementById('root') ?? document.body, { childList: true, subtree: true })
}
