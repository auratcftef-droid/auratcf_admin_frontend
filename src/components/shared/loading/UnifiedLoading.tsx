"use client"

export default function UnifiedLoading() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-background">
      <div
        className="h-10 w-10 animate-spin rounded-full border-[3px] border-primary/30 border-t-primary"
        aria-label="Loading"
      />
    </div>
  )
}
