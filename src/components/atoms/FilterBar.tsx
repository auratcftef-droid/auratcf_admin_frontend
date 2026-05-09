import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Search, Filter } from "lucide-react"

interface FilterBarProps {
  searchTerm: string
  setSearchTerm: (term: string) => void
  viewModes: Array<{ value: string; label: string }>
  currentViewMode: string
  setViewMode: (mode: string) => void
  filterLabel?: string
}

export function FilterBar({ 
  searchTerm, 
  setSearchTerm, 
  viewModes, 
  currentViewMode, 
  setViewMode,
  filterLabel = "Last 30 days"
}: FilterBarProps) {
  return (
    <div className="flex items-center gap-4 mb-6">
      {/* View Mode Toggle */}
      <div className="flex bg-[hsl(var(--card))] rounded-lg p-1">
        {viewModes.map((mode) => (
          <Button
            key={mode.value}
            variant={currentViewMode === mode.value ? "default" : "ghost"}
            size="sm"
            onClick={() => setViewMode(mode.value)}
          >
            {mode.label}
          </Button>
        ))}
      </div>

      {/* Search */}
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[hsl(var(--muted-foreground))] w-4 h-4" />
        <Input
          placeholder="Search by name or email..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Filter Button */}
      <Button variant="outline" size="sm">
        <Filter className="w-4 h-4 mr-2" />
        {filterLabel}
      </Button>
    </div>
  )
}
