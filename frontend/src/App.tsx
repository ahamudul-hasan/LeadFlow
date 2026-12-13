import { useEffect, useRef, useState } from 'react'
import {
  BookOpen,
  CalendarClock,
  Inbox,
  Kanban,
  LayoutDashboard,
  LineChart,
  MessageSquareText,
  Settings,
  ShieldCheck,
  Users,
} from 'lucide-react'
import { Sidebar } from './components/layout/Sidebar'
import { TopHeader } from './components/layout/TopHeader'
import { Toast } from './components/shared'
import { useCrmMockStore } from './hooks/useCrmMockStore'
import {
  AIQualityPage,
  DashboardPage,
  FollowUpsPage,
  KnowledgeBasePage,
  LeadsTablePage,
  LoginPage,
  PipelinePage,
  ReplyAssistantPage,
  ReportsPage,
  SettingsAndLogsPage,
  UnifiedInboxPage,
} from './pages'
import type { NavItem, UserProfile } from './types/layout'

const SIDEBAR_STORAGE_KEY = 'leadflow.sidebar.collapsed'

function readInitialCollapsed(): boolean {
  try {
    return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true'
  } catch {
    return false
  }
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

export function App() {
  const store = useCrmMockStore()
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(readInitialCollapsed)
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState<boolean>(false)
  const [activeNavId, setActiveNavId] = useState<string>('dashboard')
  const [searchQuery, setSearchQuery] = useState<string>('')
  const [dashboardLoading, setDashboardLoading] = useState<boolean>(false)
  const hamburgerRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    try {
      window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(sidebarCollapsed))
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, [sidebarCollapsed])

  if (!store.currentUser) {
    return <LoginPage onLogin={store.login} />
  }

  const pendingDraftCount = store.drafts.filter(
    (d) => d.approvalStatus === 'pending' || d.approvalStatus === 'abstained',
  ).length
  const dueFollowUpsCount = store.followUps.filter((f) => f.status === 'due').length

  const navItems: NavItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    {
      id: 'inbox',
      label: 'Unified Inbox',
      icon: Inbox,
      badgeCount: store.conversations.filter((c) => c.needsHumanReview).length,
    },
    { id: 'reply-assistant', label: 'AI Reply Assistant', icon: MessageSquareText, badgeCount: pendingDraftCount },
    { id: 'pipeline', label: 'Lead Pipeline', icon: Kanban },
    { id: 'leads', label: 'Leads Table', icon: Users },
    { id: 'follow-ups', label: 'Follow-ups', icon: CalendarClock, badgeCount: dueFollowUpsCount },
    { id: 'knowledge-base', label: 'Knowledge Base', icon: BookOpen },
    { id: 'reports', label: 'Reports', icon: LineChart },
    { id: 'ai-quality', label: 'AI Quality', icon: ShieldCheck },
    { id: 'settings', label: 'Settings & Logs', icon: Settings },
  ]

  const headerUser: UserProfile = {
    name: store.currentUser.name,
    role: store.currentUser.role === 'admin' ? 'Admin' : 'Staff',
    initials: getInitials(store.currentUser.name),
    email: store.currentUser.email,
  }

  const gridColumnsClass = sidebarCollapsed
    ? 'md:grid-cols-[4.5rem_minmax(0,1fr)]'
    : 'md:grid-cols-[4.5rem_minmax(0,1fr)] lg:grid-cols-[15.5rem_minmax(0,1fr)]'

  const filteredLeads = searchQuery.trim()
    ? store.leads.filter((lead) => {
        const q = searchQuery.trim().toLowerCase()
        return (
          (lead.name ?? '').toLowerCase().includes(q) ||
          (lead.interest ?? '').toLowerCase().includes(q) ||
          (lead.phone ?? '').includes(q)
        )
      })
    : store.leads

  return (
    <div
      className={`min-h-screen w-full overflow-x-hidden bg-slate-50 text-slate-900 grid grid-cols-1 grid-rows-[4rem_1fr] ${gridColumnsClass}`}
    >
      <Sidebar
        items={navItems}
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
        user={headerUser}
        onSwitchRole={store.switchDemoRole}
        onLogout={store.logout}
      />

      <main className="min-w-0 p-4 sm:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto">
          {activeNavId === 'dashboard' && (
            <DashboardPage
              leads={filteredLeads}
              followUps={store.followUps}
              auditLogs={store.auditLogs}
              isLoading={dashboardLoading}
              onToggleLoading={() => setDashboardLoading((prev) => !prev)}
              onOpenInbox={() => setActiveNavId('inbox')}
            />
          )}

          {activeNavId === 'inbox' && (
            <UnifiedInboxPage
              userRole={store.currentUser.role}
              leads={store.leads}
              conversations={store.conversations}
              messages={store.messages}
              drafts={store.drafts}
              aiRuns={store.aiRuns}
              onEditDraft={store.updateDraftText}
              onRegenerateDraft={store.regenerateDraft}
              onApproveDraft={store.approveDraft}
              onRejectDraft={store.rejectDraft}
              onFeedback={store.recordDraftFeedback}
              onOverrideScore={store.overrideLeadScore}
              onCorrectInterest={store.updateLeadInterest}
            />
          )}

          {activeNavId === 'reply-assistant' && (
            <ReplyAssistantPage
              userRole={store.currentUser.role}
              drafts={store.drafts}
              messages={store.messages}
              conversations={store.conversations}
              leads={store.leads}
              onEditDraft={store.updateDraftText}
              onRegenerateDraft={store.regenerateDraft}
              onApproveDraft={store.approveDraft}
              onRejectDraft={store.rejectDraft}
              onFeedback={store.recordDraftFeedback}
            />
          )}

          {activeNavId === 'pipeline' && (
            <PipelinePage
              leads={filteredLeads}
              onMoveStage={store.moveLeadStage}
              onOverrideScore={store.overrideLeadScore}
            />
          )}

          {activeNavId === 'leads' && (
            <LeadsTablePage
              leads={filteredLeads}
              onAddLead={store.addLead}
              onMoveStage={store.moveLeadStage}
            />
          )}

          {activeNavId === 'follow-ups' && (
            <FollowUpsPage
              followUps={store.followUps}
              leads={store.leads}
              onComplete={store.completeFollowUp}
              onSnooze={store.snoozeFollowUp}
            />
          )}

          {activeNavId === 'knowledge-base' && (
            <KnowledgeBasePage
              documents={store.documents}
              onAddDocument={store.addKnowledgeDocument}
            />
          )}

          {activeNavId === 'reports' && <ReportsPage report={store.weeklyReport} />}

          {activeNavId === 'ai-quality' && (
            <AIQualityPage userRole={store.currentUser.role} metrics={store.aiQuality} />
          )}

          {activeNavId === 'settings' && (
            <SettingsAndLogsPage
              currentUserRole={store.currentUser.role}
              users={store.users}
              auditLogs={store.auditLogs}
              onToggleUserRole={store.toggleUserRole}
            />
          )}
        </div>
      </main>

      {store.toast && (
        <Toast
          message={store.toast.message}
          variant={store.toast.variant}
          onDismiss={store.dismissToast}
        />
      )}
    </div>
  )
}

export default App
