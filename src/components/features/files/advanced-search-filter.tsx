"use client"

import { useEffect, useMemo, useState } from "react"
import { X, Search } from "lucide-react"

import type { FileFilters } from "@/lib/services/fileService"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

type Props = {
  initialFilters?: FileFilters
  onFiltersChange: (filters: FileFilters) => void
  onSearch: (query: string) => void
}

export default function AdvancedSearchFilter({ initialFilters, onFiltersChange, onSearch }: Props) {
  const [query, setQuery] = useState("")
  const [filters, setFilters] = useState<FileFilters>(() => initialFilters || {})

  useEffect(() => {
    setFilters(initialFilters || {})
  }, [initialFilters])

  const hasFilters = useMemo(() => {
    return query.trim().length > 0 || Object.keys(filters || {}).length > 0
  }, [query, filters])

  return (
    <div className="rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--background))] p-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[hsl(var(--muted-foreground))]" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search files..."
            className="pl-9"
          />
        </div>

        <Button
          variant="default"
          size="sm"
          onClick={() => {
            onSearch(query)
            onFiltersChange(filters)
          }}
        >
          Apply
        </Button>

        {hasFilters ? (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setQuery("")
              const cleared: FileFilters = {}
              setFilters(cleared)
              onSearch("")
              onFiltersChange(cleared)
            }}
          >
            <X className="h-4 w-4 mr-2" />
            Clear
          </Button>
        ) : null}
      </div>
    </div>
  )
}

