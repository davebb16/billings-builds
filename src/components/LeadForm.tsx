import { Link } from '@tanstack/react-router'
import { Fragment, lazy, Suspense, useEffect, useMemo, useState } from 'react'
import { useForm, useWatch, type Resolver } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation } from '@tanstack/react-query'
import { AlertCircle, ArrowRight, CalendarDays, Check, CheckCircle2, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CtaButton } from '@/components/CtaButton'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { cn, isLiveUrl } from '@/lib/utils'
import { BOOKING_URL, CONTACT_EMAIL } from '@/lib/contactInfo'
import { trackBookClick, trackEvent } from '@/lib/analytics'
import { sendEmail } from '@/lib/email'
import { getVisitorInfo, saveVisitorInfo } from '@/lib/visitorInfo'
import {
  leadForms,
  type LeadFormDefinition,
  type LeadFormType,
  type LeadQuestion,
} from '@/lib/leadForms'

// ─── Shared styles ───────────────────────────────────────────────────────────
const fieldClass =
  'bg-white/5 border-white/10 text-white placeholder:text-zinc-600 focus:border-red-500/50 focus:ring-red-500/20 transition-colors'
const labelClass = 'text-zinc-300 text-sm font-medium'
const chipClass =
  'h-auto min-w-0 cursor-pointer rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-2 text-sm font-normal text-zinc-300 hover:bg-white/[0.07] hover:text-white data-[state=on]:border-red-500/60 data-[state=on]:bg-red-500/15 data-[state=on]:text-white'

// Cal.com's calendar, loaded only when step 2 opens
const CalBooking = lazy(() => import('@/components/CalBooking'))

// ─── Step 1: contact details ─────────────────────────────────────────────────
const contactSchema = z.object({
  firstName: z.string().trim().min(1, 'Please enter your first name'),
  lastName: z.string().trim().min(1, 'Please enter your last name'),
  businessName: z.string().trim().min(1, 'Please enter your business name'),
  website: z.string().trim(),
  phone: z.string().trim().min(7, 'Please enter a phone number'),
  // Only asked on /start (the book-a-call flow)
  email: z.string().trim(),
  revenue: z.string(),
  ready: z.string(),
})

/** /start also asks for their email and two more questions before they pick a time */
const bookCallSchema = contactSchema.extend({
  email: z.string().trim().email('Please enter a valid email address'),
  revenue: z.string().min(1, 'Please choose a range'),
  ready: z.string().min(1, 'Please choose yes or no'),
})

const REVENUE_RANGES = ['Under $50k', '$50k–$100k', '$100k–$250k', '$250k–$500k', '$500k+']

type ContactValues = z.infer<typeof contactSchema>

// ─── Step 2: questionnaire ───────────────────────────────────────────────────
type AnswerValues = Record<string, string | string[]>

/** Follow-up questions (`showIf`) only appear, and only count, once their trigger answer is picked */
function isShown(q: LeadQuestion, answers: AnswerValues) {
  return !q.showIf || answers[q.showIf.id] === q.showIf.equals
}

function buildAnswersSchema(questions: LeadQuestion[]) {
  const shape: Record<string, z.ZodType> = { notes: z.string() }
  for (const q of questions) {
    // Follow-ups are checked below, since they're only required when shown
    const required = q.required && !q.showIf
    if (q.kind === 'multi') {
      shape[q.id] = required ? z.array(z.string()).min(1, 'Pick at least one') : z.array(z.string())
    } else if (q.kind === 'choice') {
      shape[q.id] = required ? z.string().min(1, 'Pick one') : z.string()
    } else {
      shape[q.id] = required ? z.string().trim().min(1, 'Please fill this in') : z.string()
    }
  }
  return z.object(shape).superRefine((answers, ctx) => {
    for (const q of questions) {
      if (!q.showIf || !q.required || !isShown(q, answers as AnswerValues)) continue
      const value = answers[q.id]
      const empty = Array.isArray(value) ? value.length === 0 : !String(value ?? '').trim()
      if (empty) ctx.addIssue({ code: 'custom', path: [q.id], message: 'Please fill this in' })
    }
  })
}

function emptyAnswers(questions: LeadQuestion[]): AnswerValues {
  const values: AnswerValues = { notes: '' }
  for (const q of questions) values[q.id] = q.kind === 'multi' ? [] : ''
  return values
}

// ─── Email ───────────────────────────────────────────────────────────────────
type LeadStatus = 'New lead' | 'Lead details'

function formatAnswers(form: LeadFormDefinition, answers: AnswerValues) {
  const blocks = form.questions.filter((q) => isShown(q, answers)).map((q) => {
    const value = answers[q.id]
    const text = Array.isArray(value) ? value.join(', ') : value
    return `${q.label}\n${text || '(skipped)'}`
  })
  const notes = answers.notes
  if (typeof notes === 'string' && notes.trim()) blocks.push(`Anything else\n${notes.trim()}`)
  return blocks.join('\n\n')
}

function emailFrom(answers?: AnswerValues) {
  const email = answers?.email
  return typeof email === 'string' && email ? email : ''
}

function budgetFrom(answers?: AnswerValues) {
  const budget = answers?.budget ?? answers?.adBudget
  return typeof budget === 'string' && budget ? budget : 'Not provided'
}

async function sendLead(
  status: LeadStatus,
  form: LeadFormDefinition,
  contact: ContactValues,
  answers?: AnswerValues,
) {
  const business = `Business\n${contact.businessName}\n\nWebsite\n${contact.website || 'Not provided'}\n\nEmail\n${emailFrom(answers) || 'Not provided (call or text them)'}`
  const qualifiers =
    contact.revenue || contact.ready
      ? `\n\nAverage monthly revenue\n${contact.revenue || 'Not provided'}\n\nReady to invest now?\n${contact.ready || 'Not provided'}`
      : ''
  const message =
    status === 'New lead' && qualifiers
      ? `NEW LEAD from /start: they're on to picking a time for a call.\n\n${business}${qualifiers}`
      : status === 'New lead'
      ? `NEW LEAD: contact info only so far. If they answer the follow-up questions, a second email with their answers will follow.\n\n${business}`
      : `${business}\n\n${formatAnswers(form, answers ?? {})}`

  const email = emailFrom(answers)
  await sendEmail({
    lead_status: status,
    from_name: `${contact.firstName} ${contact.lastName}`,
    first_name: contact.firstName,
    last_name: contact.lastName,
    // EmailJS rejects the send if this isn't a real address (the template uses it as Reply-To), so
    // fall back to our own address and say in the message that they didn't give one
    from_email: email || CONTACT_EMAIL,
    phone: contact.phone,
    business_name: contact.businessName,
    website: contact.website || 'Not provided',
    project_type: `[${status}] ${form.label}`,
    budget: budgetFrom(answers),
    message,
  })
}

// ─── Components ──────────────────────────────────────────────────────────────

/** Dev only: add `?preview=step2` to any page with this form to open it on the questions */
function previewStep2(): 1 | 2 {
  if (!import.meta.env.DEV || typeof window === 'undefined') return 1
  return new URLSearchParams(window.location.search).get('preview') === 'step2' ? 2 : 1
}

interface LeadFormProps {
  /** Which questionnaire step 2 shows */
  initialType: LeadFormType
  /** Where the form lives, for analytics */
  location: 'contact_page' | 'service_page'
  /** Submit button text */
  submitLabel?: string
  /** /start: two steps, "Your details" (with revenue and ready-to-invest) then "Pick a time" (the booking calendar) */
  bookCall?: boolean
}

// One form, then a thank-you that offers the questionnaire as optional extra detail

export function LeadForm({
  initialType,
  location,
  submitLabel = 'Get My Free Audit',
  bookCall = false,
}: LeadFormProps) {
  const [step, setStep] = useState<1 | 2>(previewStep2)
  const type = initialType
  const [finished, setFinished] = useState<'answered' | 'skipped' | null>(null)
  const definition = leadForms[type]

  const contactForm = useForm<ContactValues>({
    resolver: zodResolver(bookCall ? bookCallSchema : contactSchema),
    defaultValues: { firstName: '', lastName: '', businessName: '', website: '', phone: '', email: '', revenue: '', ready: '' },
  })

  // Fill in anything they already gave us on another form (saved in their browser only). Done after
  // the first render so it matches the prerendered HTML
  useEffect(() => {
    const saved = getVisitorInfo()
    const [firstName = '', ...rest] = (saved.name ?? '').split(/\s+/).filter(Boolean)
    contactForm.reset({
      firstName,
      lastName: rest.join(' '),
      businessName: saved.businessName ?? '',
      website: saved.website ?? '',
      phone: saved.phone ?? '',
      email: saved.email ?? '',
      revenue: '',
      ready: '',
    })
  }, [contactForm])

  // Email from an earlier form (the contact form asks for it), included in the lead emails
  const knownEmail = () => getVisitorInfo().email ?? ''

  // Step 1 email: the lead itself (name, business, website, phone)
  const lead = useMutation({
    mutationFn: (contact: ContactValues) =>
      // Forms that don't ask for an email still include it if they gave it to us on an earlier form
      sendLead('New lead', leadForms[type], contact, { email: contact.email || knownEmail() }),
    onSuccess: (_data, contact) => {
      saveVisitorInfo({
        name: `${contact.firstName} ${contact.lastName}`.trim(),
        phone: contact.phone,
        email: contact.email,
        businessName: contact.businessName,
        website: contact.website,
      })
      // Key event in GA4: we have someone to call. Never send personal details to GA.
      trackEvent('generate_lead', { service: leadForms[type].label, location })
    },
  })

  // Step 2 email: their answers
  const details = useMutation({
    mutationFn: (answers: AnswerValues) =>
      sendLead('Lead details', definition, contactForm.getValues(), { ...answers, email: knownEmail() }),
    onSuccess: (_data, answers) => {
      setFinished('answered')
      // If the step 1 email failed, this is the first time we actually captured the lead
      if (!lead.isSuccess) trackEvent('generate_lead', { service: definition.label, location })
      trackEvent('lead_details', { service: definition.label, budget: budgetFrom(answers), location })
    },
  })

  function onContactSubmit(contact: ContactValues) {
    // Only show the thank-you once the lead has actually been sent
    lead.mutate(contact, {
      onSuccess: () => {
        setStep(2)
        // /start: bring the step tabs and calendar into view instead of leaving them mid-page
        if (bookCall) {
          requestAnimationFrame(() =>
            document.getElementById('book-call-steps')?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
          )
        }
      },
    })
  }

  if (finished) {
    return (
      <div className="flex flex-col items-center justify-center text-center py-12 px-4">
        <div className="h-16 w-16 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center mb-6">
          <CheckCircle2 className="h-8 w-8 text-red-400" />
        </div>
        <h3 className="font-display text-2xl font-semibold text-white mb-3">You're all set</h3>
        <p className="text-zinc-400 max-w-sm leading-relaxed">
          {finished === 'answered'
            ? `Thanks, ${contactForm.getValues('firstName')}. We'll review your answers and get back to you soon.`
            : `Thanks, ${contactForm.getValues('firstName')}. We'll be in touch soon.`}
        </p>
        {isLiveUrl(BOOKING_URL) && (
          <div className="mt-8 w-full max-w-sm border-t border-white/10 pt-8">
            <p className="mb-4 text-zinc-400">Want to talk sooner? Pick a time that works for you.</p>
            <CtaButton asChild size="lg" className="w-full px-8 py-5 text-sm">
              <a href={BOOKING_URL} target="_blank" rel="noopener noreferrer" onClick={() => trackBookClick('lead_form')}>
                <CalendarDays className="mr-2 h-4 w-4" aria-hidden="true" />
                Book a Call
                <span className="sr-only">(opens our booking page in a new tab)</span>
              </a>
            </CtaButton>
          </div>
        )}
      </div>
    )
  }

  const body = (
    <div>
      {step === 1 ? (
        <Form {...contactForm}>
          <form onSubmit={contactForm.handleSubmit(onContactSubmit)} className="space-y-5" noValidate>
            <div className={cn('grid grid-cols-1 gap-5 sm:gap-4', bookCall && 'sm:grid-cols-2')}>
              <FormField
                control={contactForm.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className={labelClass}>
                      Phone <RequiredMark />
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="tel"
                        autoComplete="tel"
                        placeholder="(555) 000-0000"
                        className={fieldClass}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage className="text-red-400 text-xs" />
                  </FormItem>
                )}
              />
              {/* /start only: the calendar needs it, so we ask once here and fill it in there */}
              {bookCall && (
                <FormField
                  control={contactForm.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className={labelClass}>
                        Email <RequiredMark />
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="email"
                          autoComplete="email"
                          placeholder="jane@yourbusiness.com"
                          className={fieldClass}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage className="text-red-400 text-xs" />
                    </FormItem>
                  )}
                />
              )}
            </div>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-4">
              <FormField
                control={contactForm.control}
                name="firstName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className={labelClass}>
                      First name <RequiredMark />
                    </FormLabel>
                    <FormControl>
                      <Input autoComplete="given-name" placeholder="Jane" className={fieldClass} {...field} />
                    </FormControl>
                    <FormMessage className="text-red-400 text-xs" />
                  </FormItem>
                )}
              />
              <FormField
                control={contactForm.control}
                name="lastName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className={labelClass}>
                      Last name <RequiredMark />
                    </FormLabel>
                    <FormControl>
                      <Input autoComplete="family-name" placeholder="Smith" className={fieldClass} {...field} />
                    </FormControl>
                    <FormMessage className="text-red-400 text-xs" />
                  </FormItem>
                )}
              />
            </div>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-4">
              <FormField
                control={contactForm.control}
                name="businessName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className={labelClass}>
                      Business name <RequiredMark />
                    </FormLabel>
                    <FormControl>
                      <Input
                        autoComplete="organization"
                        placeholder="Smith Heating & Air"
                        className={fieldClass}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage className="text-red-400 text-xs" />
                  </FormItem>
                )}
              />
              <FormField
                control={contactForm.control}
                name="website"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className={labelClass}>
                      {type === 'website-design' ? 'Current website' : 'Website'}
                      <span className="ml-1 font-normal text-zinc-600">(if applicable)</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        autoComplete="url"
                        placeholder="yourbusiness.com"
                        className={fieldClass}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage className="text-red-400 text-xs" />
                  </FormItem>
                )}
              />
            </div>

            {bookCall && (
              <div className="space-y-5">
                <FormField
                  control={contactForm.control}
                  name="revenue"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className={labelClass}>
                        Average monthly revenue <RequiredMark />
                      </FormLabel>
                      <Select value={field.value} onValueChange={field.onChange}>
                        <FormControl>
                          <SelectTrigger
                            onBlur={field.onBlur}
                            className={cn(fieldClass, 'h-10 w-full cursor-pointer data-[placeholder]:text-zinc-600')}
                          >
                            <SelectValue placeholder="Select a range" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="border-white/10 bg-card text-white">
                          {REVENUE_RANGES.map((range) => (
                            <SelectItem key={range} value={range} className="cursor-pointer focus:bg-white/5 focus:text-white">
                              {range}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage className="text-red-400 text-xs" />
                    </FormItem>
                  )}
                />
                <FormField
                  control={contactForm.control}
                  name="ready"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className={labelClass}>
                        Are you ready to invest in growing your business right now? <RequiredMark />
                      </FormLabel>
                      <FormControl>
                        <ToggleGroup
                          type="single"
                          value={field.value}
                          onValueChange={(value) => value && field.onChange(value)}
                          aria-label="Are you ready to invest in growing your business right now?"
                          className="grid w-full grid-cols-2 gap-3"
                        >
                          {['Yes', 'No'].map((option) => (
                            <ToggleGroupItem
                              key={option}
                              value={option}
                              className={cn(chipClass, 'w-full rounded-xl py-3 font-medium')}
                            >
                              {option}
                            </ToggleGroupItem>
                          ))}
                        </ToggleGroup>
                      </FormControl>
                      <FormMessage className="text-red-400 text-xs" />
                    </FormItem>
                  )}
                />
              </div>
            )}

            {lead.isError && (
              <ErrorNote title="Something went wrong sending your info." />
            )}

            <CtaButton
              type="submit"
              size="lg"
              disabled={lead.isPending}
              className="w-full text-sm py-5 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {lead.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Sending…
                </>
              ) : (
                <>
                  {submitLabel}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </>
              )}
            </CtaButton>
            <div className="space-y-1 text-center text-xs leading-relaxed">
              <p className="text-zinc-500">
                By submitting, you agree that Billings Builds can call, text, or email you about your
                inquiry. Message and data rates may apply. Reply STOP to opt out of texts.
              </p>
            </div>
          </form>
        </Form>
      ) : bookCall ? (
        <PickATime
          firstName={contactForm.getValues('firstName')}
          name={`${contactForm.getValues('firstName')} ${contactForm.getValues('lastName')}`.trim()}
          email={contactForm.getValues('email')}
        />
      ) : (
        <div className="space-y-6">
          <div className="border-b border-white/10 pb-6">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-red-500/20 bg-red-500/10">
                <CheckCircle2 className="h-6 w-6 text-red-400" />
              </div>
              <h3 className="font-display text-2xl font-semibold text-white">
                Thank you for your submission!
              </h3>
              <p className="mt-2 text-zinc-400 leading-relaxed">
                We'll be in touch soon. Please answer a few
                quick questions so we can prepare for our first call.
              </p>
            </div>

          <AnswersStep
            definition={definition}
            isPending={details.isPending}
            isError={details.isError}
            contactSaved={lead.isSuccess}
            onSkip={() => setFinished('skipped')}
            onSubmit={(answers) => details.mutate(answers)}
          />
        </div>
      )}
    </div>
  )

  if (!bookCall) return body

  return (
    <div>
      <StepTabs step={step} />
      {/* Full-bleed band on phones, rounded card from sm up. Step 2 drops the padding so the calendar
          fills the card edge to edge */}
      <div
        className={cn(
          '-mx-4 mt-4 overflow-hidden rounded-none border-x-0 sm:mx-0 sm:border-x glass-card border-white/8 sm:rounded-3xl',
          step === 1 ? 'p-6 sm:p-10' : 'p-0',
        )}
      >
        {body}
      </div>
    </div>
  )
}

/** "Step 1: Your Details" / "Step 2: Pick a Time" above the /start form */
function StepTabs({ step }: { step: 1 | 2 }) {
  return (
    <ol id="book-call-steps" className="scroll-mt-40 grid grid-cols-2 gap-3">
      {(['Your Details', 'Pick a Time'] as const).map((label, i) => {
        const current = step === i + 1
        return (
          <li
            key={label}
            aria-current={current ? 'step' : undefined}
            className={cn(
              // Light mode: white cards like the form below, and a soft gray number instead of a black one
              'flex items-center gap-3 rounded-2xl border px-4 py-3.5 text-sm font-medium light:bg-card sm:px-5 sm:text-base',
              current ? 'border-white/20 bg-white/[0.08] text-white light:shadow-soft' : 'border-white/8 bg-transparent text-zinc-500',
            )}
          >
            <span
              className={cn(
                'flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold',
                current ? 'bg-white text-zinc-950 light:bg-zinc-800 light:text-zinc-200' : 'bg-white/5 text-zinc-500',
              )}
            >
              {i + 1}
            </span>
            <span>
              <span className="hidden sm:inline">Step {i + 1}: </span>
              {label}
            </span>
            {i === 0 && step === 2 && (
              <span className="ml-auto flex items-center gap-1 text-xs font-medium text-zinc-400 sm:text-sm">
                <Check className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">Received</span>
                <span className="sr-only sm:hidden">Received</span>
              </span>
            )}
          </li>
        )
      })}
    </ol>
  )
}

/** Step 2 on /start: the Cal.com booking calendar, embedded, with their name filled in */
function PickATime({ firstName, name, email }: { firstName: string; name: string; email: string }) {
  return (
    <div>
      <div className="px-6 pt-6 pb-5 sm:px-10 sm:pt-8">
      <h3 className="font-display text-2xl font-semibold text-white">
        {firstName ? `Got it, ${firstName}. Pick a time for your call.` : 'Pick a time for your call.'}
      </h3>
      </div>
      <div className="px-2 pb-4 sm:px-4 sm:pb-6">
        <Suspense
          fallback={
            <div className="flex h-[560px] items-center justify-center text-zinc-500">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
              Loading the calendar…
            </div>
          }
        >
          <CalBooking name={name} email={email} />
        </Suspense>
      </div>
    </div>
  )
}

function ErrorNote({ title, detail }: { title: string; detail?: string }) {
  return (
    <div className="flex items-start gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
      <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
      <div>
        <p className="font-medium">{title}</p>
        <p className="text-red-400/70 mt-0.5">
          {detail && `${detail} `}Please try again, or reach us through our{' '}
          <Link to="/start" className="underline hover:text-red-300">
            contact page
          </Link>
          .
        </p>
      </div>
    </div>
  )
}

function RequiredMark() {
  return (
    <span className="text-red-400" aria-hidden="true">
      *
    </span>
  )
}

interface AnswersStepProps {
  definition: LeadFormDefinition
  isPending: boolean
  isError: boolean
  /** Whether the step 1 email went through, so the error message stays honest */
  contactSaved: boolean
  onSkip?: () => void
  onSubmit: (answers: AnswerValues) => void
}

function AnswersStep({
  definition,
  isPending,
  isError,
  contactSaved,
  onSkip,
  onSubmit,
}: AnswersStepProps) {
  const schema = useMemo(() => buildAnswersSchema(definition.questions), [definition])
  const form = useForm<AnswerValues>({
    resolver: zodResolver(schema) as Resolver<AnswerValues>,
    defaultValues: emptyAnswers(definition.questions),
  })
  // Live answers, so follow-up questions appear as soon as their trigger is picked
  const answers = useWatch({ control: form.control }) as AnswerValues

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6" noValidate>
        <h3 className="font-display text-xl font-medium text-white">{definition.heading}</h3>

        {/* Two columns on larger screens: `half` questions share a row, everything else spans both */}
        <div className="grid items-end gap-6 sm:grid-cols-2">
          {definition.questions.filter((q) => isShown(q, answers)).map((q) => (
            <Fragment key={q.id}>
              {q.section && (
                <h3 className="border-t border-white/10 pt-6 font-display text-xl font-medium text-white sm:col-span-2">
                  {q.section}
                </h3>
              )}
              <FormField
                control={form.control}
                name={q.id}
                render={({ field }) => (
                  <FormItem className={cn(!q.half && 'sm:col-span-2')}>
                    <FormLabel className={labelClass}>
                      {q.label}
                      {q.required ? (
                        <> <RequiredMark /></>
                      ) : (
                        <span className="ml-1 font-normal text-zinc-600">(optional)</span>
                      )}
                    </FormLabel>
                    {/* Pick one: dropdown. Pick any number: chips */}
                    {q.kind === 'choice' ? (
                      <Select
                        value={typeof field.value === 'string' ? field.value : ''}
                        onValueChange={field.onChange}
                      >
                        <FormControl>
                          <SelectTrigger
                            onBlur={field.onBlur}
                            className={cn(fieldClass, 'h-10 cursor-pointer data-[placeholder]:text-zinc-600')}
                          >
                            <SelectValue placeholder="Choose one" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="border-white/10 bg-card text-white">
                          {q.options.map((option) => (
                            <SelectItem
                              key={option}
                              value={option}
                              className="cursor-pointer focus:bg-white/5 focus:text-white"
                            >
                              {option}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    ) : (
                      <FormControl>
                        {q.kind === 'multi' ? (
                          <ToggleGroup
                            type="multiple"
                            value={Array.isArray(field.value) ? field.value : []}
                            onValueChange={field.onChange}
                            aria-label={q.label}
                            className="flex-wrap justify-start gap-2"
                          >
                            {q.options.map((option) => (
                              <ToggleGroupItem key={option} value={option} className={chipClass}>
                                {option}
                              </ToggleGroupItem>
                            ))}
                          </ToggleGroup>
                        ) : q.kind === 'textarea' ? (
                          <Textarea
                            rows={3}
                            placeholder={q.placeholder}
                            className={cn(fieldClass, 'resize-none')}
                            {...field}
                            value={typeof field.value === 'string' ? field.value : ''}
                          />
                        ) : (
                          <Input
                            placeholder={'placeholder' in q ? q.placeholder : undefined}
                          inputMode={'inputMode' in q ? q.inputMode : undefined}
                            className={fieldClass}
                            {...field}
                            value={typeof field.value === 'string' ? field.value : ''}
                          />
                        )}
                      </FormControl>
                    )}
                    <FormMessage className="text-red-400 text-xs" />
                  </FormItem>
                )}
              />
            </Fragment>
          ))}
        </div>

        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel className={labelClass}>
                Anything else we should know?
                <span className="ml-1 font-normal text-zinc-600">(optional)</span>
              </FormLabel>
              <FormControl>
                <Textarea
                  rows={3}
                  className={cn(fieldClass, 'resize-none')}
                  {...field}
                  value={typeof field.value === 'string' ? field.value : ''}
                />
              </FormControl>
            </FormItem>
          )}
        />

        {isError && (
          <ErrorNote
            title="Something went wrong sending your answers."
            detail={contactSaved ? 'We already have your contact info, so we’ll still reach out.' : undefined}
          />
        )}

        <div className="flex flex-col-reverse gap-3 sm:flex-row">
          {onSkip && (
            <Button
              type="button"
              variant="ghost"
              size="lg"
              onClick={onSkip}
              className="text-zinc-400 hover:bg-white/5 hover:text-white cursor-pointer py-5"
            >
              Skip for now
            </Button>
          )}
          <CtaButton
            type="submit"
            size="lg"
            disabled={isPending}
            className="flex-1 text-sm py-5 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Sending…
              </>
            ) : (
              <>
                Send
                <ArrowRight className="ml-2 h-4 w-4" />
              </>
            )}
          </CtaButton>
        </div>
      </form>
    </Form>
  )
}
