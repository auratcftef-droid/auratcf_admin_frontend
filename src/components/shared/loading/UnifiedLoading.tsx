"use client"

import { useLanguage } from "@/components/shared/providers/language-provider"

interface UnifiedLoadingProps {
  message?: string
  fullPage?: boolean
  className?: string
  size?: "sm" | "md" | "lg"
}

export default function UnifiedLoading({
  message,
  fullPage = true,
  className = "",
  size = "md"
}: UnifiedLoadingProps) {
  const { t } = useLanguage()

  const sizeClasses = {
    sm: "h-6 w-6 border-2",
    md: "h-10 w-10 border-[3px]",
    lg: "h-16 w-16 border-4"
  }

  const content = (
    <div className={`text-center ${className}`}>
      <div
        className={`${sizeClasses[size]} animate-spin rounded-full border-primary/30 border-t-primary mx-auto ${message ? 'mb-3' : ''}`}
        aria-label="Loading"
      />
      {message && (
        <p className={`${size === 'sm' ? 'text-xs' : 'text-sm'} text-muted-foreground font-medium`}>
          {message}
        </p>
      )}
    </div>
  )

  if (fullPage) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        {content}
      </div>
    )
  }

  return (
    <div className={`flex items-center justify-center ${message ? 'p-12' : 'p-4'}`}>
      {content}
    </div>
  )
}
