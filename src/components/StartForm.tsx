import { useEffect, type ComponentProps } from 'react'
import { useForm, type Control } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation } from '@tanstack/react-query'
import { AlertCircle, ArrowRight, CalendarDays, CheckCircle2, Loader2 } from 'lucide-react'
import { CtaButton } from '@/components/CtaButton'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { cn, isLiveUrl } from '@/lib/utils'
import { trackBookClick, trackEmailClick, trackEvent } from '@/lib/analytics'
import { sendEmail } from '@/lib/email'
import { BOOKING_URL, CONTACT_EMAIL } from '@/lib/contactInfo'
import { getVisitorInfo, saveVisitorInfo } from '@/lib/visitorInfo'

// ─── Options ─────────────────────────────────────────────────────────────────
// If you add a field that collects a new kind of info, update the privacy policy's Section 1 list

const BUSINESS_TYPES = [
  'Custom home builder',
  'Remodeler',
  'Landscape / outdoor living',
  'Med spa',
  'Other service business',
]
const NEEDS = ['New website', 'Website redesign', 'Google & Meta ads', 'SEO & AI search', 'Not sure yet']
const BUDGETS = ['Under $3K', '$3K–$7K', '$7K–$15K', '$15K+']
const TIMELINES = ['As soon as possible', 'In the next 1–3 months', 'In 3–6 months', 'Just planning ahead']

// ─── Schema ──────────────────────────────────────────────────────────────────

const schema = z.object({
  name: z.string().trim().min(1, 'Please enter your name'),
  businessName: z.string().trim().min(1, 'Please enter your business name'),
  email: z.string().trim().email('Please enter a valid email address'),
  phone: z.string().trim().min(7, 'Please enter a phone number'),
  website: z.string().trim(),
  businessType: z.string().min(1, 'Pick one'),
  needs: z.array(z.string()).min(1, 'Pick at least one'),
  budget: z.string().min(1, 'Pick one'),
  timeline: z.string().min(1, 'Pick one'),
  details: z.string().trim(),
})

type Values = z.infer<typeof schema>
type TextFieldName = 'name' | 'businessName' | 'email' | 'phone' | 'website'
type SelectFieldName = 'businessType' | 'budget' | 'timeline'

const emptyValues: Values = {
  name: '',
  businessName: '',
  email: '',
  phone: '',
  website: '',
  businessType: '',
  needs: [],
  budget: '',
  timeline: '',
  details: '',
}

function send(values: Values) {
  const [firstName, ...rest] = values.name.split(/\s+/)
  const website = values.website || 'Not provided'
  const message = [
    `Business type\n${values.businessType}`,
    `What they need\n${values.needs.join(', ')}`,
    `Budget\n${values.budget}`,
    `Timeline\n${values.timeline}`,
    `Current website\n${website}`,
    `Anything else\n${values.details || 'Nothing added'}`,
  ].join('\n\n')

  return sendEmail({
    lead_status: 'New project inquiry',
    from_name: values.name,
    first_name: firstName,
    last_name: rest.join(' '),
    from_email: values.email,
    phone: values.phone,
    business_name: values.businessName,
    website,
    project_type: `[New project] ${values.needs.join(', ')}`,
    budget: values.budget,
    message,
  })
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const fieldClass =
  'bg-white/5 border-white/10 text-white placeholder:text-zinc-600 focus:border-red-500/50 focus:ring-red-500/20 transition-colors'
const labelClass = 'text-zinc-300 text-sm font-medium'
const chipClass =
  'h-auto min-w-0 cursor-pointer rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-2 text-sm font-normal text-zinc-300 hover:bg-white/[0.07] hover:text-white data-[state=on]:border-red-500/60 data-[state=on]:bg-red-500/15 data-[state=on]:text-white'

function FieldLabel({ children, optional = false }: { children: string; optional?: boolean }) {
  return (
    <FormLabel className={labelClass}>
      {children}
      {optional ? (
        <span className="ml-1 font-normal text-zinc-600">(optional)</span>
      ) : (
        <span className="ml-0.5 text-red-400" aria-hidden="true">*</span>
      )}
    </FormLabel>
  )
}

// ─── Fields ──────────────────────────────────────────────────────────────────

interface TextFieldProps extends Omit<ComponentProps<typeof Input>, 'name'> {
  control: Control<Values>
  name: TextFieldName
  label: string
  optional?: boolean
}

function TextField({ control, name, label, optional, className, ...inputProps }: TextFieldProps) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className={className}>
          <FieldLabel optional={optional}>{label}</FieldLabel>
          <FormControl>
            <Input className={fieldClass} {...inputProps} {...field} />
          </FormControl>
          <FormMessage className="text-red-400 text-xs" />
        </FormItem>
      )}
    />
  )
}

interface SelectFieldProps {
  control: Control<Values>
  name: SelectFieldName
  label: string
  options: string[]
}

function SelectField({ control, name, label, options }: SelectFieldProps) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FieldLabel>{label}</FieldLabel>
          <Select value={field.value} onValueChange={field.onChange}>
            <FormControl>
              <SelectTrigger
                onBlur={field.onBlur}
                className={cn(fieldClass, 'h-10 w-full cursor-pointer data-[placeholder]:text-zinc-600')}
              >
                <SelectValue placeholder="Choose one" />
              </SelectTrigger>
            </FormControl>
            <SelectContent className="border-white/10 bg-card text-white">
              {options.map((option) => (
                <SelectItem key={option} value={option} className="cursor-pointer focus:bg-white/5 focus:text-white">
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FormMessage className="text-red-400 text-xs" />
        </FormItem>
      )}
    />
  )
}

// ─── Form ────────────────────────────────────────────────────────────────────

/** The project inquiry form on /start. Emails a "New project inquiry" through EmailJS */
export function StartForm() {
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: emptyValues })

  // Fill in details they gave us before (saved in their browser only). Done after the first render
  // so it matches the prerendered HTML
  useEffect(() => {
    const saved = getVisitorInfo()
    form.reset({
      ...emptyValues,
      name: saved.name ?? '',
      businessName: saved.businessName ?? '',
      email: saved.email ?? '',
      phone: saved.phone ?? '',
      website: saved.website ?? '',
    })
  }, [form])

  const mutation = useMutation({
    mutationFn: send,
    onSuccess: (_data, { name, businessName, email, phone, website, businessType, budget }) => {
      saveVisitorInfo({ name, businessName, email, phone, website })
      // No personal info goes to Google Analytics
      trackEvent('generate_lead', { business_type: businessType, budget, location: 'start_page' })
    },
  })

  if (mutation.isSuccess) {
    const firstName = form.getValues('name').split(/\s+/)[0]
    return (
      <div className="flex flex-col items-center justify-center px-4 py-12 text-center" role="status">
        <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full border border-red-500/20 bg-red-500/10">
          <CheckCircle2 className="h-8 w-8 text-red-400" aria-hidden="true" />
        </div>
        <h2 className="mb-3 font-display text-2xl font-semibold text-white">Got it. Thanks, {firstName}.</h2>
        <p className="max-w-sm leading-relaxed text-zinc-400">
          We'll look over your details and get back to you within 24 hours to set up a time to talk.
        </p>
        {isLiveUrl(BOOKING_URL) && (
          <div className="mt-8 w-full max-w-sm border-t border-white/10 pt-8">
            <p className="font-medium text-white">Want to talk sooner?</p>
            <CtaButton asChild size="lg" className="mt-4 w-full px-8 py-5 text-sm">
              <a href={BOOKING_URL} target="_blank" rel="noopener noreferrer" onClick={() => trackBookClick('start_form_success')}>
                <CalendarDays className="mr-2 h-4 w-4" aria-hidden="true" />
                Pick a time
                <span className="sr-only">(opens Google Calendar in a new tab)</span>
              </a>
            </CtaButton>
          </div>
        )}
      </div>
    )
  }

  const { control } = form

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit((values) => mutation.mutate(values))} className="space-y-8" noValidate>
        <fieldset className="space-y-5">
          <legend className="mb-5 font-display text-xl font-medium text-white">About you</legend>
          <div className="grid gap-5 sm:grid-cols-2 sm:gap-4">
            <TextField control={control} name="name" label="Name" autoComplete="name" placeholder="Jane Smith" />
            <TextField
              control={control}
              name="businessName"
              label="Business"
              autoComplete="organization"
              placeholder="Smith Custom Homes"
            />
            <TextField
              control={control}
              name="email"
              label="Email"
              type="email"
              autoComplete="email"
              placeholder="you@yourbusiness.com"
            />
            <TextField
              control={control}
              name="phone"
              label="Phone"
              type="tel"
              autoComplete="tel"
              placeholder="(913) 555-0123"
            />
            <TextField
              control={control}
              name="website"
              label="Current website"
              optional
              inputMode="url"
              autoComplete="url"
              placeholder="yourbusiness.com"
              className="sm:col-span-2"
            />
          </div>
        </fieldset>

        <fieldset className="space-y-5 border-t border-white/10 pt-8">
          {/* float-left + w-full keeps the legend inside the fieldset instead of sitting on its border */}
          <legend className="float-left mb-5 w-full font-display text-xl font-medium text-white">
            About the project
          </legend>
          <div className="clear-left">
            <SelectField control={control} name="businessType" label="Type of business" options={BUSINESS_TYPES} />
          </div>

          <FormField
            control={control}
            name="needs"
            render={({ field }) => (
              <FormItem>
                <FieldLabel>What do you need?</FieldLabel>
                <FormControl>
                  <ToggleGroup
                    type="multiple"
                    value={field.value}
                    onValueChange={field.onChange}
                    aria-label="What do you need? Pick any that apply"
                    className="flex-wrap justify-start gap-2"
                  >
                    {NEEDS.map((option) => (
                      <ToggleGroupItem key={option} value={option} className={chipClass}>
                        {option}
                      </ToggleGroupItem>
                    ))}
                  </ToggleGroup>
                </FormControl>
                <FormMessage className="text-red-400 text-xs" />
              </FormItem>
            )}
          />

          <div className="grid gap-5 sm:grid-cols-2 sm:gap-4">
            <SelectField control={control} name="budget" label="Budget" options={BUDGETS} />
            <SelectField control={control} name="timeline" label="Timeline" options={TIMELINES} />
          </div>

          <FormField
            control={control}
            name="details"
            render={({ field }) => (
              <FormItem>
                <FieldLabel optional>Anything else we should know?</FieldLabel>
                <FormControl>
                  <Textarea
                    rows={4}
                    placeholder="What you build, where you work, what's not working now…"
                    className={cn(fieldClass, 'resize-none')}
                    {...field}
                  />
                </FormControl>
                <FormMessage className="text-red-400 text-xs" />
              </FormItem>
            )}
          />
        </fieldset>

        {mutation.isError && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" aria-hidden="true" />
            <div>
              <p className="font-medium">Something went wrong sending your info.</p>
              <p className="mt-0.5 text-red-400/70">
                Please try again, or email us at{' '}
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="underline hover:text-red-300"
                  onClick={() => trackEmailClick('start_form_error')}
                >
                  {CONTACT_EMAIL}
                </a>
                .
              </p>
            </div>
          </div>
        )}

        <div className="space-y-4">
          <CtaButton
            type="submit"
            size="lg"
            disabled={mutation.isPending}
            className="w-full py-5 text-sm hover:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {mutation.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
                Sending…
              </>
            ) : (
              <>
                Start a Project
                <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
              </>
            )}
          </CtaButton>
          <p className="text-center text-xs leading-relaxed text-zinc-500">
            By submitting, you agree that Billings Builds can call, text, or email you about your
            project. Message and data rates may apply. Reply STOP to opt out of texts.
          </p>
        </div>
      </form>
    </Form>
  )
}
