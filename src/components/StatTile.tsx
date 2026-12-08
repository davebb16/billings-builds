import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import type { ServiceStat } from '@/lib/services'

const DURATION_MS = 1200

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** True once the element has scrolled into view (stays true) */
function useInView<T extends Element>() {
  const ref = useRef<T>(null)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true)
          observer.disconnect()
        }
      },
      { threshold: 0.4 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return { ref, inView }
}

/** Splits "+32%" into "+", 32, "%" so the number can count up */
function parseValue(value: string) {
  const match = value.match(/^([^\d]*)([\d.]+)(.*)$/)
  if (!match) return null
  const [, prefix, number, suffix] = match
  const decimals = number.includes('.') ? number.split('.')[1].length : 0
  return { prefix, target: parseFloat(number), suffix, decimals }
}

const noopSubscribe = () => () => {}

/** False when the page is being prerendered, so the static HTML (what search engines and AI crawlers read) shows real numbers */
function useIsBrowser() {
  return useSyncExternalStore(noopSubscribe, () => true, () => false)
}

function CountUp({ value, start }: { value: string; start: boolean }) {
  const parsed = parseValue(value)
  const isBrowser = useIsBrowser()
  const [current, setCurrent] = useState(0)

  useEffect(() => {
    if (!start || !parsed || prefersReducedMotion()) return
    let frame = 0
    const began = performance.now()
    const tick = (now: number) => {
      const t = Math.min((now - began) / DURATION_MS, 1)
      const eased = 1 - Math.pow(1 - t, 3)
      setCurrent(parsed.target * eased)
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [start])

  // No animation possible: just show the value
  if (!parsed || !isBrowser || prefersReducedMotion()) return <>{value}</>
  // Waiting to scroll into view: start from zero (screen readers get the real value from the sr-only text)
  if (!start) {
    return (
      <>
        {parsed.prefix}
        {(0).toFixed(parsed.decimals)}
        {parsed.suffix}
      </>
    )
  }

  return (
    <>
      {parsed.prefix}
      {current.toFixed(parsed.decimals)}
      {parsed.suffix}
    </>
  )
}

/** Cited stat card: red top accent, number counts up when scrolled into view */
export function StatTile({ stat }: { stat: ServiceStat }) {
  const { ref, inView } = useInView<HTMLLIElement>()
  const { value, label, source, url } = stat

  return (
    <li ref={ref} className="relative flex flex-col overflow-hidden rounded-2xl glass-card p-6">
      <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-red-500" />
      <span className="font-display text-5xl font-semibold tracking-tight tabular-nums text-white">
        {/* Screen readers get the real number, not the count-up */}
        <span className="sr-only">{value}</span>
        <span aria-hidden="true">
          <CountUp value={value} start={inView} />
        </span>
      </span>
      <p className="mt-3 text-sm leading-relaxed text-zinc-400">{label}</p>
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-auto pt-5 text-xs text-zinc-500 underline-offset-4 hover:text-white hover:underline"
      >
        Source: {source}
      </a>
    </li>
  )
}
