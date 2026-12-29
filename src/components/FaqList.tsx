import { Link } from '@tanstack/react-router'
import { ArrowRight } from 'lucide-react'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import type { Faq } from '@/lib/faqs'
import { cn } from '@/lib/utils'

/**
 * Question-and-answer accordion. `forceMount` keeps closed answers in the HTML (with the `hidden`
 * attribute) instead of removing them, so search engines and AI crawlers read every answer
 */
export function FaqList({ faqs, className }: { faqs: Faq[]; className?: string }) {
  return (
    <Accordion type="single" collapsible className={cn('border-t border-white/10', className)}>
      {faqs.map(({ question, answer, link, sources }) => (
        <AccordionItem key={question} value={question} className="border-white/10">
          <AccordionTrigger className="cursor-pointer py-6 font-display text-lg font-medium text-white hover:text-red-500 hover:no-underline">
            {question}
          </AccordionTrigger>
          <AccordionContent forceMount className="pb-6 text-base leading-relaxed text-zinc-400">
            {answer}
            {sources && (
              <span className="mt-3 block text-xs text-zinc-500">
                Sources:{' '}
                {sources.map(({ label, url }, i) => (
                  <span key={url}>
                    {i > 0 && ', '}
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline-offset-4 hover:text-white hover:underline"
                    >
                      {label}
                    </a>
                  </span>
                ))}
              </span>
            )}
            {link && (
              <Link
                to={link.to}
                className="group mt-3 flex w-fit items-center font-medium text-red-500 hover:text-red-400"
              >
                {link.label}
                <ArrowRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
            )}
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  )
}
