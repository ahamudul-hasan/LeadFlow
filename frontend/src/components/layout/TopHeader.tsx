import { useEffect, useRef, useState } from 'react'
import { Bell, ChevronRight, LogOut, Menu, Monitor, Search, Settings, Shield } from 'lucide-react'
import type { UserProfile } from '../../types/layout'

export interface TopHeaderProps {
  activeLabel: string
  searchQuery: string
  onSearchChange: (value: string) => void
  onOpenMobileMenu: () => void
  hamburgerRef: React.RefObject<HTMLButtonElement | null>
  mobileMenuOpen: boolean
  user: UserProfile
  onSwitchRole?: (role: 'admin' | 'staff') => void
  onLogout?: () => void
  onOpenAuditLogs?: () => void
  onOpenAIQuality?: () => void
}

export function TopHeader({
  activeLabel,
  searchQuery,
  onSearchChange,
  onOpenMobileMenu,
  hamburgerRef,
  mobileMenuOpen,
  user,
  onSwitchRole,
  onLogout,
  onOpenAuditLogs,
  onOpenAIQuality,
}: TopHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const menuContainerRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        searchInputRef.current?.focus()
      }
    }
    document.addEventListener('keydown', handleShortcut)
    return () => document.removeEventListener('keydown', handleShortcut)
  }, [])

  useEffect(() => {
    if (!menuOpen) return

    const handleClickOutside = (event: MouseEvent) => {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(event.target as Node)
      ) {
        setMenuOpen(false)
      }
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        triggerRef.current?.focus()
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [menuOpen])

  return (
    <header className="sticky top-0 z-20 h-14 bg-[#222222] border-b border-[#2a2a2a] px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-4 min-w-0">
      {/* Left: Hamburger (< lg) + Breadcrumb */}
      <div className="flex items-center gap-2.5 min-w-0">
        <button
          ref={hamburgerRef}
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          aria-expanded={mobileMenuOpen}
          className="lg:hidden h-8 w-8 rounded-lg bg-[#2a2a2a] border border-[#3a3a3a] text-[#9ca3af] hover:text-white flex items-center justify-center shrink-0 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8822a]"
        >
          <Menu className="h-4 w-4" aria-hidden="true" />
        </button>

        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm min-w-0">
          <span className="text-[#9ca3af] hidden sm:inline">Dashboard</span>
          <ChevronRight className="h-3.5 w-3.5 text-[#666666] hidden sm:inline" aria-hidden="true" />
          <span className="font-medium text-[#e8822a] truncate">{activeLabel}</span>
        </nav>
      </div>

      {/* Right: Search (224px on sm+) + 32px action icons + 36px amber-ring avatar */}
      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0 min-w-0">
        <div className="relative w-36 sm:w-56">
          <label htmlFor="global-lead-search" className="sr-only">
            Search leads, messages, or phone numbers
          </label>
          <Search
            className="h-3.5 w-3.5 text-[#8a8a8a] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            ref={searchInputRef}
            id="global-lead-search"
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search..."
            className="w-full h-8 pl-8 pr-12 rounded-lg bg-[#2a2a2a] border border-[#3a3a3a] text-xs text-white placeholder:text-[#8a8a8a] transition-colors duration-200 focus:border-[#e8822a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8822a]"
          />
          <kbd className="hidden sm:inline-flex items-center gap-0.5 absolute right-2 top-1/2 -translate-y-1/2 rounded bg-[#222222] border border-[#3a3a3a] px-1.5 py-0.5 text-[10px] font-medium text-[#9ca3af]">
            ⌘ K
          </kbd>
        </div>

        <button
          type="button"
          onClick={onOpenAuditLogs}
          aria-label="Open activity and notifications"
          className="h-8 w-8 rounded-lg bg-[#2a2a2a] border border-[#3a3a3a] text-[#9ca3af] hover:text-white hover:border-[#4a4a4a] flex items-center justify-center transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8822a]"
        >
          <Bell className="h-4 w-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={onOpenAIQuality}
          aria-label="Open AI Quality monitor"
          className="hidden sm:flex h-8 w-8 rounded-lg bg-[#2a2a2a] border border-[#3a3a3a] text-[#9ca3af] hover:text-white hover:border-[#4a4a4a] items-center justify-center transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8822a]"
        >
          <Monitor className="h-4 w-4" aria-hidden="true" />
        </button>

        {/* User-avatar menu */}
        <div ref={menuContainerRef} className="relative">
          <button
            ref={triggerRef}
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            aria-label={`User menu for ${user.name}`}
            className="h-9 w-9 rounded-full bg-gradient-to-tr from-[#e8822a] to-amber-300 p-[2px] flex items-center justify-center transition-transform duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8822a] focus-visible:ring-offset-2 focus-visible:ring-offset-[#222222]"
          >
            <span className="h-full w-full rounded-full bg-[#222222] text-white text-xs font-semibold flex items-center justify-center">
              {user.initials}
            </span>
          </button>

          {menuOpen && (
            <div
              role="menu"
              aria-label="User account options"
              className="absolute right-0 mt-2 w-56 rounded-xl bg-[#222222] border border-[#3a3a3a] py-1.5 z-30"
            >
              <div className="px-3.5 py-2 border-b border-[#2a2a2a]">
                <p className="text-xs font-semibold text-white truncate">{user.name}</p>
                <p className="text-[11px] text-[#9ca3af] truncate">{user.email}</p>
              </div>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onSwitchRole?.('admin')
                  setMenuOpen(false)
                }}
                className="w-full px-3.5 py-2 text-left text-xs text-[#9ca3af] hover:bg-[#2a2a2a] hover:text-white flex items-center gap-2.5 transition-colors duration-200 focus-visible:outline-none focus-visible:bg-[#e8822a]/15 focus-visible:text-[#e8822a]"
              >
                <Shield className="h-3.5 w-3.5 text-[#e8822a]" aria-hidden="true" />
                Switch to Admin preview
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onSwitchRole?.('staff')
                  setMenuOpen(false)
                }}
                className="w-full px-3.5 py-2 text-left text-xs text-[#9ca3af] hover:bg-[#2a2a2a] hover:text-white flex items-center gap-2.5 transition-colors duration-200 focus-visible:outline-none focus-visible:bg-[#e8822a]/15 focus-visible:text-[#e8822a]"
              >
                <Settings className="h-3.5 w-3.5 text-[#9ca3af]" aria-hidden="true" />
                Switch to Staff preview
              </button>
              <div className="my-1 border-t border-[#2a2a2a]" />
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false)
                  onLogout?.()
                }}
                className="w-full px-3.5 py-2 text-left text-xs text-[#f87171] hover:bg-[#f87171]/10 flex items-center gap-2.5 transition-colors duration-200 focus-visible:outline-none focus-visible:bg-[#f87171]/15"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
