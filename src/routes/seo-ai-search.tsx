import { createFileRoute } from '@tanstack/react-router'
import { ServicePage } from '@/components/ServicePage'
import { serviceHead } from '@/lib/serviceHead'
import { getService } from '@/lib/services'

const service = getService('search')

export const Route = createFileRoute('/seo-ai-search')({
  head: () => serviceHead(service),
  component: () => <ServicePage service={service} />,
})
