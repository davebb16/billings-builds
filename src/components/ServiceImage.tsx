import type { Service } from '@/lib/services'

interface ServiceImageProps {
  image: Service['image']
  className?: string
  width?: number
  height?: number
  loading?: 'lazy' | 'eager'
  /** Above-the-fold image (the service page hero): fetch it before other images */
  priority?: boolean
  /** `card`: with the colored background (home page cards). `plain`: no background (service page hero) */
  variant?: 'card' | 'plain'
}

/** Service illustration that swaps to its light version when the visitor's system is in light mode */
export function ServiceImage({
  image,
  className,
  width = 800,
  height = 500,
  loading,
  priority = false,
  variant = 'card',
}: ServiceImageProps) {
  const plain = variant === 'plain'
  return (
    <picture className="contents">
      <source srcSet={plain ? image.plainLightSrc : image.lightSrc} media="(prefers-color-scheme: light)" />
      <img
        src={plain ? image.plainSrc : image.src}
        alt={image.alt}
        width={width}
        height={height}
        loading={loading}
        fetchPriority={priority ? 'high' : undefined}
        className={className}
      />
    </picture>
  )
}
