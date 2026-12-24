import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// True once a placeholder like '[GOOGLE REVIEWS URL]' has been replaced with a real link
export function isLiveUrl(url: string) {
  return /^https?:\/\//.test(url)
}
