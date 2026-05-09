"use client"

import type React from "react"

type Props = {
  children: React.ReactNode
  className?: string
}

// Minimal admin page wrapper (keeps build stable without depending on the marketing SiteHeader/SiteFooter stack).
export default function PageShell({ children, className }: Props) {
  return <div className={className}>{children}</div>
}

