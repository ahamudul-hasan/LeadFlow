import { useEffect, useRef } from 'react'
import { Sparkles, X } from 'lucide-react'
import type { NavItem, UserProfile } from '../../types/layout'

export interface SidebarProps {
  items: NavItem[]
  activeId: string
  onSelect: (id: string) => void
  mobileOpen: boolean
  onCloseMobile: () => void
  returnFocusRef: React.RefObject<HTMLButtonElement | null>
  user: UserProfile
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

const GROUPS: Array<NavItem['group']> = ['Main Menu', 'Leads & Pipeline', 'Knowledge & AI']

export function Sidebar({
  items,
  activeId,
  onSelect,
  mobileOpen,
  onCloseMobile,
  returnFocusRef,
  user,
}: SidebarProps) {
  const drawerRef = useRef<HTMLElement>(null)
  const wasOpenRef = useRef(false)

  useEffect(() => {
    if (!mobileOpen) {
      if (wasOpenRef.current) {
        returnFocusRef.current?.focus()
      }
      wasOpenRef.current = false
      return
    }

    wasOpenRef.current = true
    const drawer = drawerRef.current
    if (!drawer) return

    const getFocusable = (): HTMLElement[] =>
      Array.from(drawer.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR))

    getFocusable()[0]?.focus()

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onCloseMobile()
        return
      }

      if (event.key !== 'Tab') return
      const currentFocusables = getFocusable()
      if (currentFocusables.length === 0) return

      const first = currentFocusables[0]
      const last = currentFocusables[currentFocusables.length - 1]
      const active = document.activeElement

      if (event.shiftKey) {
        if (active === first || !drawer.contains(active)) {
          event.preventDefault()
          last.focus()
        }
      } else if (active === last || !drawer.contains(active)) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [mobileOpen, onCloseMobile, returnFocusRef])

  const renderSections = () => (
    <nav aria-label="Primary navigation" className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
      {GROUPS.map((group) => {
        const groupItems = items.filter((item) => item.group === group)
        if (groupItems.length === 0) return null
        return (
          <div key={group} className="space-y-1">
            <p className="px-2.5 pb-1 text-[10px] font-bold uppercase tracking-[0.1em] text-[#8a8a8a]">
              {group}
            </p>
            {groupItems.map((item) => {
              const Icon = item.icon
              const isActive = activeId === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelect(item.id)
                    if (mobileOpen) onCloseMobile()
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-full flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors duration-200 ease-in-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8822a] focus-visible:ring-offset-2 focus-visible:ring-offset-[#222222] ${
                    isActive
                      ? 'bg-[#e8822a]/15 text-[#e8822a]'
                      : 'text-[#9ca3af] hover:bg-[#2a2a2a] hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {typeof item.badgeCount === 'number' && item.badgeCount > 0 && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
                        isActive
                          ? 'bg-[#e8822a]/25 text-[#e8822a]'
                          : 'bg-[#2a2a2a] text-[#9ca3af] border border-[#3a3a3a]'
                      }`}
                    >
                      {item.badgeCount}
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        )
      })}
    </nav>
  )

  const renderProfileCard = () => (
    <div className="p-3 border-t border-[#2a2a2a]">
      <div className="rounded-xl bg-[#1a1a1a] border border-[#2a2a2a] p-2.5 flex items-center gap-2.5">
        <span className="h-8 w-8 rounded-full bg-[#e8822a]/20 border border-[#e8822a]/40 text-[#e8822a] text-xs font-bold flex items-center justify-center shrink-0">
          {user.initials}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold text-white truncate">{user.name}</p>
          <p className="text-[11px] text-[#9ca3af] truncate">{user.role}</p>
        </div>
        <span className="rounded-full bg-[#e8822a]/15 border border-[#e8822a]/30 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#e8822a] shrink-0">
          {user.planLabel}
        </span>
      </div>
    </div>
  )

  return (
    <>
      {/* Mobile / Tablet backdrop (< lg) */}
      {mobileOpen && (
        <div
          aria-hidden="true"
          onClick={onCloseMobile}
          className="fixed inset-0 z-30 bg-black/60 lg:hidden"
        />
      )}

      {/* Mobile / Tablet overlay drawer (< lg) */}
      <aside
        ref={drawerRef}
        aria-label="Mobile navigation drawer"
        aria-hidden={!mobileOpen}
        className={`fixed inset-y-0 left-0 z-40 w-56 bg-[#222222] border-r border-[#333333] flex flex-col transition-transform duration-200 ease-in-out lg:hidden ${
          mobileOpen ? 'translate-x-0 visible' : '-translate-x-full invisible pointer-events-none'
        }`}
      >
        <div className="h-14 px-4 flex items-center justify-between border-b border-[#2a2a2a] shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="h-8 w-8 rounded-lg bg-[#e8822a] text-[#1a1a1a] flex items-center justify-center shrink-0">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="text-sm font-semibold text-white truncate">LeadFlow AI</span>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="p-1.5 rounded-lg text-[#9ca3af] hover:bg-[#2a2a2a] hover:text-white transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8822a]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        {renderSections()}
        {renderProfileCard()}
      </aside>

      {/* Desktop fixed 224px (w-56) sidebar (lg+) */}
      <aside
        aria-label="Sidebar navigation"
        className="hidden lg:flex lg:row-span-2 w-56 flex-col bg-[#222222] border-r border-[#333333] min-h-screen sticky top-0 max-h-screen"
      >
        <div className="h-14 px-4 flex items-center gap-2.5 border-b border-[#2a2a2a] shrink-0">
          <span className="h-8 w-8 rounded-lg bg-[#e8822a] text-[#1a1a1a] flex items-center justify-center shrink-0">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-white truncate leading-tight">LeadFlow AI</p>
            <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#8a8a8a] truncate">
              CRM Studio
            </p>
          </div>
        </div>
        {renderSections()}
        {renderProfileCard()}
      </aside>
    </>
  )
}
