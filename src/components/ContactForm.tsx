import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation } from '@tanstack/react-query'
import { AlertCircle, ArrowRight, CheckCircle2, Loader2 } from 'lucide-react'
import { CtaButton } from '@/components/CtaButton'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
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
import { CONTACT_EMAIL } from '@/lib/contactInfo'
import { getVisitorInfo, saveVisitorInfo } from '@/lib/visitorInfo'

const fieldClass =
  'bg-white/5 border-white/10 text-white placeholder:text-zinc-600 focus:border-red-500/50 focus:ring-red-500/20 transition-colors'
const labelClass = 'text-zinc-300 text-sm font-medium'

const schema = z.object({
  firstName: z.string().trim().min(1, 'Please enter your first name'),
  lastName: z.string().trim().min(1, 'Please enter your last name'),
  email: z.string().trim().email('Please enter a valid email address'),
  phone: z.string().trim(),
  message: z.string().trim().min(1, 'Please enter a message'),
})

type Values = z.infer<typeof schema>

function send(values: Values) {
  return sendEmail({
    lead_status: 'General inquiry',
    from_name: `${values.firstName} ${values.lastName}`,
    first_name: values.firstName,
    last_name: values.lastName,
    from_email: values.email,
    phone: values.phone || 'Not provided',
    business_name: 'Not provided',
    website: 'Not provided',
    project_type: '[General inquiry] Contact page',
    budget: 'Not provided',
    message: values.message,
  })
}

/** General "send us a message" form for the contact page. Free audit requests use LeadForm. */
export function ContactForm() {
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { firstName: '', lastName: '', email: '', phone: '', message: '' },
  })

  // Fill in anything they already gave us on another form (saved in their browser only). Done after
  // the first render so it matches the prerendered HTML
  useEffect(() => {
    const saved = getVisitorInfo()
    const [firstName = '', ...rest] = (saved.name ?? '').split(/\s+/).filter(Boolean)
    form.reset({
      firstName,
      lastName: rest.join(' '),
      email: saved.email ?? '',
      phone: saved.phone ?? '',
      message: '',
    })
  }, [form])

  const mutation = useMutation({
    mutationFn: send,
    onSuccess: (_data, { firstName, lastName, email, phone }) => {
      saveVisitorInfo({ name: `${firstName} ${lastName}`.trim(), email, phone })
      trackEvent('contact_message', { location: 'contact_page' })
    },
  })

  if (mutation.isSuccess) {
    return (
      <div className="flex flex-col items-center justify-center text-center py-12 px-4">
        <div className="h-16 w-16 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center mb-6">
          <CheckCircle2 className="h-8 w-8 text-red-400" />
        </div>
        <h3 className="font-display text-2xl font-semibold text-white mb-3">Message sent</h3>
        <p className="text-zinc-400 max-w-sm leading-relaxed">
          Thanks, {form.getValues('firstName')}. We'll get back to you soon.
        </p>
      </div>
    )
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit((values) => mutation.mutate(values))} className="space-y-5" noValidate>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-4">
          <FormField
            control={form.control}
            name="firstName"
            render={({ field }) => (
              <FormItem>
                <FormLabel className={labelClass}>
                  First name <span className="text-red-400" aria-hidden="true">*</span>
                </FormLabel>
                <FormControl>
                  <Input autoComplete="given-name" placeholder="Jane" className={fieldClass} {...field} />
                </FormControl>
                <FormMessage className="text-red-400 text-xs" />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="lastName"
            render={({ field }) => (
              <FormItem>
                <FormLabel className={labelClass}>
                  Last name <span className="text-red-400" aria-hidden="true">*</span>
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
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel className={labelClass}>
                  Email <span className="text-red-400" aria-hidden="true">*</span>
                </FormLabel>
                <FormControl>
                  <Input
                    type="email"
                    autoComplete="email"
                    placeholder="you@yourbusiness.com"
                    className={fieldClass}
                    {...field}
                  />
                </FormControl>
                <FormMessage className="text-red-400 text-xs" />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="phone"
            render={({ field }) => (
              <FormItem>
                <FormLabel className={labelClass}>
                  Phone <span className="font-normal text-zinc-600">(optional)</span>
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
        </div>
        <FormField
          control={form.control}
          name="message"
          render={({ field }) => (
            <FormItem>
              <FormLabel className={labelClass}>
                Message <span className="text-red-400" aria-hidden="true">*</span>
              </FormLabel>
              <FormControl>
                <Textarea
                  rows={5}
                  placeholder="How can we help?"
                  className={cn(fieldClass, 'resize-none')}
                  {...field}
                />
              </FormControl>
              <FormMessage className="text-red-400 text-xs" />
            </FormItem>
          )}
        />

        {mutation.isError && (
          <div className="flex items-start gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
            <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium">Something went wrong sending your message.</p>
              <p className="text-red-400/70 mt-0.5">
                Please try again, or email us at{' '}
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="underline hover:text-red-300"
                  onClick={() => trackEvent('email_click', { location: 'contact_form_error' })}
                >
                  {CONTACT_EMAIL}
                </a>
                .
              </p>
            </div>
          </div>
        )}

        <CtaButton
          type="submit"
          size="lg"
          disabled={mutation.isPending}
          className="w-full text-sm py-5 hover:translate-y-0 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {mutation.isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Sending…
            </>
          ) : (
            <>
              Send Message
              <ArrowRight className="ml-2 h-4 w-4" />
            </>
          )}
        </CtaButton>
        <p className="text-center text-xs leading-relaxed text-zinc-500">
          By submitting, you agree that Billings Builds can call, text, or email you about your
          inquiry. Message and data rates may apply. Reply STOP to opt out of texts.
        </p>
      </form>
    </Form>
  )
}
