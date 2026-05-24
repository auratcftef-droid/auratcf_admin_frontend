import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Normalize avatar/profile picture URL
 * Handles relative URLs by prepending backend origin
 */
export function normalizeAvatarUrl(url: string | null | undefined): string | null {
  if (!url) return null
  if (url.startsWith("http://") || url.startsWith("https://")) return url
  
  // Get backend origin
  const backendUrl = typeof window !== "undefined" 
    ? (window as any).__NEXT_PUBLIC_API_URL__ || process.env.NEXT_PUBLIC_API_URL || "http://localhost:3003/api"
    : process.env.NEXT_PUBLIC_API_URL || "http://localhost:3003/api"
  const origin = backendUrl.replace(/\/api\/?$/, "")
  
  if (url.startsWith("/")) {
    return `${origin}${url}`
  }
  return `${origin}/${url}`
}
