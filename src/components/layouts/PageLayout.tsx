import { ReactNode } from "react"
import { cn } from "@/lib/utils"

interface PageContainerProps {
  children: ReactNode
  className?: string
}

export function PageContainer({ children, className }: PageContainerProps) {
  return (
    <div className={cn("p-6 space-y-6", className)}>
      {children}
    </div>
  )
}

interface PageHeaderProps {
  title: string
  description?: string
  actions?: ReactNode
}

export function PageHeader({ title, description, actions }: PageHeaderProps) {
  return (
    <div className="flex items-center justify-between">
      <div>
        <h1 className="text-2xl font-bold text-[hsl(var(--foreground))]">{title}</h1>
        {description && (
          <p className="text-[hsl(var(--muted-foreground))] mt-1">{description}</p>
        )}
      </div>
      {actions && <div>{actions}</div>}
    </div>
  )
}

interface PageSectionProps {
  title?: string
  children: ReactNode
  className?: string
}

export function PageSection({ title, children, className }: PageSectionProps) {
  return (
    <div className={cn("space-y-4", className)}>
      {title && (
        <h2 className="text-lg font-semibold text-[hsl(var(--foreground))]">{title}</h2>
      )}
      {children}
    </div>
  )
}
