import { Link } from '@tanstack/react-router'
import { Fragment, useEffect, useMemo, useState } from 'react'
import { useForm, useWatch, type Resolver } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation } from '@tanstack/react-query'
import { AlertCircle, ArrowRight, CheckCircle2, Loader2 } from 'lucide-react'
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
import { cn } from '@/lib/utils'
import { trackEvent } from '@/lib/analytics'
import { sendEmail } from '@/lib/email'
import { getVisitorInfo, saveVisitorInfo } from '@/lib/visitorInfo'
import {
  leadFormOrder,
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

// ─── Step 1: contact details ─────────────────────────────────────────────────
const contactSchema = z.object({
  firstName: z.string().trim().min(1, 'Please enter your first name'),
  lastName: z.string().trim().min(1, 'Please enter your last name'),
  businessName: z.string().trim().min(1, 'Please enter your business name'),
  website: z.string().trim(),
  phone: z.string().trim().min(7, 'Please enter a phone number'),
})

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
  return typeof email === 'string' && email ? email : 'Not provided yet'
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
  const business = `Business\n${contact.businessName}\n\nWebsite\n${contact.website || 'Not provided'}`
  const message =
    status === 'New lead'
      ? `NEW LEAD: contact info only so far. If they answer the follow-up questions, a second email with their answers will follow.\n\n${business}`
      : `${business}\n\n${formatAnswers(form, answers ?? {})}`

  await sendEmail({
    lead_status: status,
    from_name: `${contact.firstName} ${contact.lastName}`,
    first_name: contact.firstName,
    last_name: contact.lastName,
    from_email: emailFrom(answers),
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
  /** Which questionnaire step 2 starts on */
  initialType: LeadFormType
  /** Let the visitor switch questionnaires in step 2 (contact page) */
  showTypePicker?: boolean
  /** Where the form lives, for analytics */
  location: 'contact_page' | 'service_page'
  /** Submit button text */
  submitLabel?: string
}

// One form, then a thank-you that offers the questionnaire as optional extra detail

export function LeadForm({
  initialType,
  showTypePicker = false,
  location,
  submitLabel = 'Get My Free Audit',
}: LeadFormProps) {
  const [step, setStep] = useState<1 | 2>(previewStep2)
  const [type, setType] = useState<LeadFormType>(initialType)
  const [finished, setFinished] = useState<'answered' | 'skipped' | null>(null)
  const definition = leadForms[type]

  const contactForm = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { firstName: '', lastName: '', businessName: '', website: '', phone: '' },
  })

  // Fill in anything they already gave us on another form (saved in their browser only). Done after
  // the first render so it matches the prerendered HTML
  useEffect(() => {
    const saved = getVisitorInfo()
    contactForm.reset({
      firstName: saved.firstName ?? '',
      lastName: saved.lastName ?? '',
      businessName: saved.businessName ?? '',
      website: saved.website ?? '',
      phone: saved.phone ?? '',
    })
  }, [contactForm])

  // Email from an earlier form (the contact form asks for it), included in the lead emails
  const knownEmail = () => getVisitorInfo().email ?? ''

  // Step 1 email: the lead itself (name, business, website, phone)
  const lead = useMutation({
    mutationFn: (contact: ContactValues) =>
      // Include their email if they gave it to us on an earlier form
      sendLead('New lead', leadForms[type], contact, { email: knownEmail() }),
    onSuccess: (_data, contact) => {
      saveVisitorInfo(contact)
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
    lead.mutate(contact, { onSuccess: () => setStep(2) })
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
      </div>
    )
  }

  return (
    <div>
      {step === 1 ? (
        <Form {...contactForm}>
          <form onSubmit={contactForm.handleSubmit(onContactSubmit)} className="space-y-5" noValidate>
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

            {lead.isError && (
              <ErrorNote title="Something went wrong sending your info." />
            )}

            <CtaButton
              type="submit"
              size="lg"
              disabled={lead.isPending}
              className="w-full text-sm py-5 hover:translate-y-0 disabled:opacity-60 disabled:cursor-not-allowed"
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
                quick questions so we can prepare for{' '}
                {location === 'contact_page' ? 'your audit' : 'our first call'}.
              </p>
            </div>

          {showTypePicker && (
            <div className="space-y-2">
              <p id="lead-type-label" className={labelClass}>
                What do you need help with?
              </p>
              <ToggleGroup
                type="single"
                value={type}
                onValueChange={(value) => {
                  if (value) setType(value as LeadFormType)
                }}
                aria-labelledby="lead-type-label"
                className="flex-wrap justify-start gap-2"
              >
                {leadFormOrder.map((option) => (
                  <ToggleGroupItem key={option} value={option} className={chipClass}>
                    {leadForms[option].label}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </div>
          )}

          {/* Remount per questionnaire so each starts with a clean form and schema */}
          <AnswersStep
            key={type}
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
}

function ErrorNote({ title, detail }: { title: string; detail?: string }) {
  return (
    <div className="flex items-start gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
      <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
      <div>
        <p className="font-medium">{title}</p>
        <p className="text-red-400/70 mt-0.5">
          {detail && `${detail} `}Please try again, or reach us through our{' '}
          <Link to="/contact" className="underline hover:text-red-300">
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
            className="flex-1 text-sm py-5 hover:translate-y-0 disabled:opacity-60 disabled:cursor-not-allowed"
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
