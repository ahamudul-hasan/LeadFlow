import { Search } from 'lucide-react'

export interface FilterOption {
  value: string
  label: string
}

export interface FilterConfig {
  id: string
  label: string
  value: string
  options: FilterOption[]
  onChange: (value: string) => void
}

export interface SearchFilterBarProps {
  searchValue: string
  onSearchChange: (value: string) => void
  searchPlaceholder?: string
  filters?: FilterConfig[]
  rightSlot?: React.ReactNode
}

export function SearchFilterBar({
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Search...',
  filters = [],
  rightSlot,
}: SearchFilterBarProps) {
  return (
    <div className="rounded-xl border border-[#2a2a2a] bg-[#222222] p-3 flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-0">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <label htmlFor="filter-search-input" className="sr-only">
            {searchPlaceholder}
          </label>
          <Search
            className="h-4 w-4 text-[#8a8a8a] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="filter-search-input"
            type="search"
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            className="w-full h-9 pl-9 pr-3 rounded-lg border border-[#3a3a3a] bg-[#2a2a2a] text-sm text-white placeholder:text-[#8a8a8a] transition-colors duration-200 focus:border-[#e8822a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8822a]"
          />
        </div>

        {filters.map((filter) => (
          <div key={filter.id} className="flex items-center gap-1.5">
            <label htmlFor={filter.id} className="sr-only">
              {filter.label}
            </label>
            <select
              id={filter.id}
              value={filter.value}
              onChange={(e) => filter.onChange(e.target.value)}
              className="h-9 rounded-lg border border-[#3a3a3a] bg-[#2a2a2a] px-2.5 text-sm text-gray-200 focus:border-[#e8822a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8822a]"
            >
              {filter.options.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>

      {rightSlot && <div className="flex items-center gap-2 shrink-0">{rightSlot}</div>}
    </div>
  )
}
