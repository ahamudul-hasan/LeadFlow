import { useEffect, useRef, useState } from 'react'
import { ChevronDown, LogOut, Menu, Search, Settings, Shield, User } from 'lucide-react'
import type { UserProfile } from '../../types/layout'

export interface TopHeaderProps {
  searchQuery: string
  onSearchChange: (value: string) => void
  onOpenMobileMenu: () => void
  hamburgerRef: React.RefObject<HTMLButtonElement | null>
  mobileMenuOpen: boolean
  user: UserProfile
  onSwitchRole?: (role: 'admin' | 'staff') => void
  onLogout?: () => void
}

export function TopHeader({
  searchQuery,
  onSearchChange,
  onOpenMobileMenu,
  hamburgerRef,
  mobileMenuOpen,
  user,
  onSwitchRole,
  onLogout,
}: TopHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const menuContainerRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)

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
    <header className="sticky top-0 z-20 h-16 bg-white/95 backdrop-blur border-b border-slate-200 px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-4 min-w-0">
      {/* Left: hamburger (mobile) + search */}
      <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
        <button
          ref={hamburgerRef}
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          aria-expanded={mobileMenuOpen}
          className="md:hidden p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
        >
          <Menu className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="relative flex-1 max-w-md min-w-0">
          <label htmlFor="global-lead-search" className="sr-only">
            Search leads, messages, or phone numbers
          </label>
          <Search
            className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="global-lead-search"
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search leads or enquiries..."
            className="w-full h-9 pl-9 pr-3 rounded-lg border border-slate-200 bg-slate-50 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-1"
          />
        </div>
      </div>

      {/* Right: user-avatar menu */}
      <div ref={menuContainerRef} className="relative shrink-0">
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-haspopup="menu"
          aria-expanded={menuOpen}
          aria-label={`User menu for ${user.name}`}
          className="flex items-center gap-2 rounded-full sm:rounded-lg p-1 sm:px-2 sm:py-1.5 hover:bg-slate-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
        >
          <span className="h-8 w-8 rounded-full bg-indigo-600 text-white text-xs font-semibold flex items-center justify-center shrink-0">
            {user.initials}
          </span>
          <span className="hidden sm:flex flex-col items-start text-left">
            <span className="text-xs font-semibold text-slate-900 leading-tight">{user.name}</span>
            <span className="text-[11px] text-slate-500 leading-tight">{user.role}</span>
          </span>
          <ChevronDown
            className="hidden sm:block h-3.5 w-3.5 text-slate-500"
            aria-hidden="true"
          />
        </button>

        {menuOpen && (
          <div
            role="menu"
            aria-label="User account options"
            className="absolute right-0 mt-2 w-56 rounded-xl bg-white border border-slate-200 shadow-lg py-1.5 z-30"
          >
            <div className="px-3.5 py-2 border-b border-slate-100">
              <p className="text-xs font-semibold text-slate-900 truncate">{user.name}</p>
              <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
            </div>
            <button
              type="button"
              role="menuitem"
              onClick={() => setMenuOpen(false)}
              className="w-full px-3.5 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2.5 focus-visible:outline-none focus-visible:bg-indigo-50 focus-visible:text-indigo-700"
            >
              <User className="h-4 w-4 text-slate-400" aria-hidden="true" />
              Profile
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onSwitchRole?.('admin')
                setMenuOpen(false)
              }}
              className="w-full px-3.5 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2.5 focus-visible:outline-none focus-visible:bg-indigo-50 focus-visible:text-indigo-700"
            >
              <Shield className="h-4 w-4 text-slate-400" aria-hidden="true" />
              Switch to Admin preview
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onSwitchRole?.('staff')
                setMenuOpen(false)
              }}
              className="w-full px-3.5 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2.5 focus-visible:outline-none focus-visible:bg-indigo-50 focus-visible:text-indigo-700"
            >
              <Settings className="h-4 w-4 text-slate-400" aria-hidden="true" />
              Switch to Staff preview
            </button>
            <div className="my-1 border-t border-slate-100" />
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenuOpen(false)
                onLogout?.()
              }}
              className="w-full px-3.5 py-2 text-left text-sm text-rose-700 hover:bg-rose-50 flex items-center gap-2.5 focus-visible:outline-none focus-visible:bg-rose-50"
            >
              <LogOut className="h-4 w-4 text-rose-500" aria-hidden="true" />
              Sign out
            </button>
          </div>
        )}
      </div>
    </header>
  )
}
