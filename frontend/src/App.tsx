import { useEffect, useRef, useState } from 'react'
import {
  BookOpen,
  CalendarClock,
  CheckCircle2,
  Inbox,
  Kanban,
  LayoutDashboard,
  LineChart,
  Settings,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react'
import { Sidebar } from './components/layout/Sidebar'
import { StatCard, StatCardSkeleton } from './components/layout/StatCard'
import { TopHeader } from './components/layout/TopHeader'
import type { NavItem, StatCardData, UserProfile } from './types/layout'

const SIDEBAR_STORAGE_KEY = 'leadflow.sidebar.collapsed'

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'inbox', label: 'Unified Inbox', icon: Inbox, badgeCount: 12 },
  { id: 'pipeline', label: 'Lead Pipeline', icon: Kanban },
  { id: 'leads', label: 'Leads Table', icon: Users },
  { id: 'follow-ups', label: 'Follow-ups', icon: CalendarClock, badgeCount: 4 },
  { id: 'knowledge-base', label: 'Knowledge Base', icon: BookOpen },
  { id: 'reports', label: 'Reports', icon: LineChart },
  { id: 'ai-quality', label: 'AI Quality', icon: ShieldCheck },
  { id: 'settings', label: 'Settings', icon: Settings },
]

const LEADFLOW_STATS: StatCardData[] = [
  {
    id: 'total-enquiries',
    label: 'Total Enquiries',
    value: '148',
    changeLabel: '+14% this week',
    trend: 'up',
    icon: Inbox,
  },
  {
    id: 'interested-leads',
    label: 'Interested Leads',
    value: '42',
    changeLabel: '+6 new today',
    trend: 'up',
    icon: Sparkles,
  },
  {
    id: 'paid-customers',
    label: 'Paid Customers',
    value: '19',
    changeLabel: '12.8% conversion',
    trend: 'neutral',
    icon: CheckCircle2,
  },
  {
    id: 'follow-ups-due',
    label: 'Follow-ups Due',
    value: '7',
    changeLabel: '2 over 48h SLA',
    trend: 'down',
    icon: CalendarClock,
  },
]

const CURRENT_USER: UserProfile = {
  name: 'Nadia Rahman',
  role: 'Staff Reviewer',
  initials: 'NR',
  email: 'nadia.rahman@leadflow.local',
}

function readInitialCollapsed(): boolean {
  try {
    return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true'
  } catch {
    return false
  }
}

export function App() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(readInitialCollapsed)
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState<boolean>(false)
  const [activeNavId, setActiveNavId] = useState<string>('dashboard')
  const [searchQuery, setSearchQuery] = useState<string>('')
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const hamburgerRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    try {
      window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(sidebarCollapsed))
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }, [sidebarCollapsed])

  const activeNav = NAV_ITEMS.find((item) => item.id === activeNavId) ?? NAV_ITEMS[0]

  const filteredStats = searchQuery.trim()
    ? LEADFLOW_STATS.filter((stat) =>
        stat.label.toLowerCase().includes(searchQuery.trim().toLowerCase()),
      )
    : LEADFLOW_STATS

  const gridColumnsClass = sidebarCollapsed
    ? 'md:grid-cols-[4.5rem_minmax(0,1fr)]'
    : 'md:grid-cols-[4.5rem_minmax(0,1fr)] lg:grid-cols-[15.5rem_minmax(0,1fr)]'

  return (
    <div
      className={`min-h-screen w-full overflow-x-hidden bg-slate-50 text-slate-900 grid grid-cols-1 grid-rows-[4rem_1fr] ${gridColumnsClass}`}
    >
      <Sidebar
        items={NAV_ITEMS}
        activeId={activeNavId}
        onSelect={setActiveNavId}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        mobileOpen={mobileDrawerOpen}
        onCloseMobile={() => setMobileDrawerOpen(false)}
        returnFocusRef={hamburgerRef}
      />

      <TopHeader
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onOpenMobileMenu={() => setMobileDrawerOpen(true)}
        hamburgerRef={hamburgerRef}
        mobileMenuOpen={mobileDrawerOpen}
        user={CURRENT_USER}
      />

      <main className="min-w-0 p-4 sm:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-900 truncate">
                {activeNav.label}
              </h1>
              <p className="text-sm text-slate-600 mt-0.5">
                Live LeadFlow CRM overview across WhatsApp, Messenger, Website &amp; Phone.
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setIsLoading((prev) => !prev)}
                aria-pressed={isLoading}
                className="px-3.5 py-2 rounded-lg text-xs font-medium bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
              >
                {isLoading ? 'Show Loaded Cards' : 'Preview Skeletons'}
              </button>
            </div>
          </div>

          <section aria-label="Key CRM metrics">
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {LEADFLOW_STATS.map((stat) => (
                  <StatCardSkeleton key={stat.id} label={`Loading ${stat.label}`} />
                ))}
              </div>
            ) : filteredStats.length === 0 ? (
              <div className="h-36 rounded-xl border border-dashed border-slate-300 bg-white p-6 flex flex-col items-center justify-center text-center">
                <p className="text-sm font-medium text-slate-900">
                  No metrics match &ldquo;{searchQuery}&rdquo;
                </p>
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="mt-2 px-3 py-1.5 rounded-lg text-xs font-medium text-indigo-600 hover:bg-indigo-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
                >
                  Clear search
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {filteredStats.map((stat) => (
                  <StatCard key={stat.id} stat={stat} />
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  )
}

export default App
