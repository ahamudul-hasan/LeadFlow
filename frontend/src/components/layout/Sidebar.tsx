import { useEffect, useRef } from 'react'
import { ChevronLeft, ChevronRight, ShieldCheck, X } from 'lucide-react'
import type { NavItem } from '../../types/layout'

export interface SidebarProps {
  items: NavItem[]
  activeId: string
  onSelect: (id: string) => void
  collapsed: boolean
  onToggleCollapse: () => void
  mobileOpen: boolean
  onCloseMobile: () => void
  returnFocusRef: React.RefObject<HTMLButtonElement | null>
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

export function Sidebar({
  items,
  activeId,
  onSelect,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  returnFocusRef,
}: SidebarProps) {
  const drawerRef = useRef<HTMLElement>(null)
  const wasOpenRef = useRef(false)

  // Focus trap + Escape handling while the mobile overlay drawer is open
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

    const focusables = getFocusable()
    focusables[0]?.focus()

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

  const renderNavItems = (isRail: boolean) => (
    <nav aria-label="Primary navigation" className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
      {items.map((item) => {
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
            aria-label={isRail ? item.label : undefined}
            title={isRail ? item.label : undefined}
            className={`w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 ${
              isRail ? 'justify-center px-2' : 'justify-between'
            } ${
              isActive
                ? 'bg-indigo-50 text-indigo-700'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <span className="flex items-center gap-3 min-w-0">
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              {!isRail && <span className="truncate">{item.label}</span>}
            </span>
            {!isRail && typeof item.badgeCount === 'number' && (
              <span className="ml-2 inline-flex items-center justify-center rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
                {item.badgeCount}
              </span>
            )}
          </button>
        )
      })}
    </nav>
  )

  return (
    <>
      {/* Backdrop for mobile overlay drawer (< md) */}
      {mobileOpen && (
        <div
          aria-hidden="true"
          onClick={onCloseMobile}
          className="fixed inset-0 z-30 bg-slate-900/40 backdrop-blur-[1px] md:hidden"
        />
      )}

      {/* Mobile overlay drawer (< md) */}
      <aside
        ref={drawerRef}
        aria-label="Mobile navigation drawer"
        aria-hidden={!mobileOpen}
        className={`fixed inset-y-0 left-0 z-40 w-64 max-w-[85vw] bg-white border-r border-slate-200 flex flex-col shadow-xl transition-transform duration-200 md:hidden ${
          mobileOpen ? 'translate-x-0 visible' : '-translate-x-full invisible pointer-events-none'
        }`}
      >
        <div className="h-16 px-4 flex items-center justify-between border-b border-slate-200 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="h-8 w-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center text-sm font-semibold shrink-0">
              LF
            </span>
            <span className="text-sm font-semibold text-slate-900 truncate">AI LeadFlow</span>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {renderNavItems(false)}

        <div className="m-3 p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 flex items-start gap-2">
          <ShieldCheck className="h-4 w-4 text-indigo-600 shrink-0 mt-0.5" aria-hidden="true" />
          <span>Human approval required before outbound replies.</span>
        </div>
      </aside>

      {/* Desktop / Tablet docked sidebar (md+: icon rail at md..lg or collapsed at lg+) */}
      <aside
        aria-label="Sidebar navigation"
        className="hidden md:flex md:row-span-2 flex-col bg-white border-r border-slate-200 min-h-screen sticky top-0 max-h-screen"
      >
        <div
          className={`h-16 border-b border-slate-200 flex items-center shrink-0 ${
            collapsed ? 'justify-center px-2' : 'justify-between px-4'
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="h-8 w-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center text-sm font-semibold shrink-0">
              LF
            </span>
            {!collapsed && (
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-900 truncate leading-tight">
                  AI LeadFlow
                </p>
                <p className="text-[11px] text-slate-500 truncate">Responsible CRM</p>
              </div>
            )}
          </div>

          {!collapsed && (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Collapse sidebar"
              aria-expanded={true}
              className="hidden lg:inline-flex p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {collapsed && (
          <div className="hidden lg:flex justify-center pt-3">
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Expand sidebar"
              aria-expanded={false}
              className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Between md and lg, always render compact icon rail; at lg+, follow persisted collapsed state */}
        <div className="flex-1 flex flex-col min-h-0 lg:hidden">{renderNavItems(true)}</div>
        <div className="hidden lg:flex flex-1 flex-col min-h-0">{renderNavItems(collapsed)}</div>

        {!collapsed && (
          <div className="hidden lg:flex m-3 p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 items-start gap-2">
            <ShieldCheck className="h-4 w-4 text-indigo-600 shrink-0 mt-0.5" aria-hidden="true" />
            <span className="leading-relaxed">AI suggests; staff verify and approve.</span>
          </div>
        )}
      </aside>
    </>
  )
}
