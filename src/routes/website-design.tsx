import { createFileRoute } from '@tanstack/react-router'
import { ServicePage } from '@/components/ServicePage'
import { serviceHead } from '@/lib/serviceHead'
import { getService } from '@/lib/services'

const service = getService('websites')

export const Route = createFileRoute('/website-design')({
  head: () => serviceHead(service),
  component: () => <ServicePage service={service} />,
})
