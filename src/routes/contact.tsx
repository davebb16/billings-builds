import { createFileRoute, Link } from '@tanstack/react-router'
import { ArrowRight, Mail, Phone } from 'lucide-react'
import { SectionBadge } from '@/components/SectionBadge'
import { ContactForm } from '@/components/ContactForm'
import { trackAuditClick, trackEvent } from '@/lib/analytics'
import { CONTACT_EMAIL, CONTACT_PHONE, CONTACT_PHONE_HREF } from '@/lib/contactInfo'

const TITLE = 'Contact | Billings Builds'
const DESCRIPTION =
  'Get in touch with Billings Builds. Email, call, or send us a message and we’ll get back to you soon.'

export const Route = createFileRoute('/contact')({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: 'description', content: DESCRIPTION },
      { property: 'og:type', content: 'website' },
      { property: 'og:title', content: TITLE },
      { property: 'og:description', content: DESCRIPTION },
      { property: 'og:url', content: 'https://billingsbuilds.com/contact' },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:title', content: TITLE },
      { name: 'twitter:description', content: DESCRIPTION },
    ],
    links: [{ rel: 'canonical', href: 'https://billingsbuilds.com/contact' }],
  }),
  component: ContactPage,
})

const details = [
  {
    icon: Phone,
    label: 'Phone',
    value: CONTACT_PHONE,
    href: CONTACT_PHONE_HREF,
    event: 'phone_click',
  },
  {
    icon: Mail,
    label: 'Email',
    value: CONTACT_EMAIL,
    href: `mailto:${CONTACT_EMAIL}`,
    event: 'email_click',
  },
]

function ContactPage() {
  return (
    <main className="min-h-screen pt-32 sm:pb-24">
      <div className="section-container">
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <SectionBadge>Contact</SectionBadge>
          <h1 className="font-display text-4xl sm:text-6xl font-semibold text-white tracking-tight leading-none mb-5">
            Get in touch
          </h1>
          <p className="text-zinc-400 text-lg leading-relaxed">
            Questions, ideas, or just want to talk something through? Let's get in touch.
          </p>
        </div>

        <div className="mx-auto flex max-w-3xl flex-col sm:gap-6">
          <Link
            to="/free-audit"
            onClick={() => trackAuditClick('contact_page')}
            className="group -mx-4 flex flex-col items-center gap-3 rounded-none border-x-0 sm:mx-0 sm:rounded-2xl sm:border-x border border-red-500/25 bg-red-500/[0.06] p-5 text-center transition-colors hover:border-red-500/50 hover:bg-red-500/10 sm:flex-row sm:justify-between sm:text-left"
          >
            <div>
              <p className="font-display text-lg font-medium text-white">Want a free marketing audit?</p>
              <p className="mt-1 text-sm text-zinc-400">
                We'll look at how your business shows up online and show you what's holding it back.
              </p>
            </div>
            <span className="inline-flex flex-shrink-0 items-center text-sm font-medium text-red-400">
              Get my free audit
              <ArrowRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </span>
          </Link>

          {/* Cards are full-bleed bands on phones, rounded cards from sm up */}
          <div className="-mx-4 rounded-none border-x-0 sm:mx-0 sm:border-x glass-card border-white/8 p-6 sm:rounded-3xl sm:p-10">
            <h2 className="font-display text-2xl font-semibold text-white mb-6">Send us a message</h2>
            <ContactForm />
          </div>

          <div className="-mx-4 grid sm:mx-0 sm:grid-cols-2 sm:gap-4">
            {details.map(({ icon: Icon, label, value, href, event }) => (
              <div key={label} className="flex flex-col items-center gap-3 rounded-none border-x-0 glass-card p-5 text-center sm:rounded-2xl sm:border-x">
                <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5">
                  <Icon className="h-5 w-5 text-zinc-500" aria-hidden="true" />
                </span>
                <div>
                  <p className="mb-0.5 text-xs font-medium uppercase tracking-wider text-zinc-500">{label}</p>
                  {href ? (
                    <a
                      href={href}
                      className="font-medium text-white hover:text-red-400 transition-colors"
                      onClick={() => event && trackEvent(event, { location: 'contact_page' })}
                    >
                      {value}
                    </a>
                  ) : (
                    <p className="font-medium text-white">{value}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  )
}
