import { FilterBar } from "@/components/atoms/FilterBar"

interface UsersFiltersProps {
  filters: {
    searchTerm: string
    setSearchTerm: (term: string) => void
    page: number
    setPage: (page: number) => void
    limit: number
    setLimit: (limit: number) => void
    viewMode: 'students' | 'all' | 'tutors' | 'admins'
    setViewMode: (mode: 'students' | 'all' | 'tutors' | 'admins') => void
  }
}

export function UsersFilters({ filters }: UsersFiltersProps) {
  const viewModes = [
    { value: 'students', label: 'Students' },
    { value: 'all', label: 'All Users' },
    { value: 'tutors', label: 'Tutors' },
    { value: 'admins', label: 'Admins' }
  ]

  return (
    <FilterBar
      searchTerm={filters.searchTerm}
      setSearchTerm={filters.setSearchTerm}
      viewModes={viewModes}
      currentViewMode={filters.viewMode}
      setViewMode={filters.setViewMode as (mode: string) => void}
      filterLabel="Last 30 days"
    />
  )
}
