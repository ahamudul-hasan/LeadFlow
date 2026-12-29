import { useRef, useState } from 'react'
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
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState<boolean>(false)
  const [activeNavId, setActiveNavId] = useState<string>('dashboard')
  const [searchQuery, setSearchQuery] = useState<string>('')
  const [dashboardLoading, setDashboardLoading] = useState<boolean>(false)
  const hamburgerRef = useRef<HTMLButtonElement>(null)

  if (!store.currentUser) {
    return <LoginPage onLogin={store.login} onUseMockDemo={store.enterMockDemo} />
  }

  const pendingDraftCount = store.drafts.filter(
    (d) => d.approvalStatus === 'pending' || d.approvalStatus === 'abstained',
  ).length
  const dueFollowUpsCount = store.followUps.filter((f) => f.status === 'due').length

  const navItems: NavItem[] = [
    { id: 'dashboard', label: 'Overview', group: 'Main Menu', icon: LayoutDashboard },
    {
      id: 'inbox',
      label: 'Unified Inbox',
      group: 'Main Menu',
      icon: Inbox,
      badgeCount: store.conversations.filter((c) => c.needsHumanReview).length,
    },
    {
      id: 'reply-assistant',
      label: 'AI Reply Assistant',
      group: 'Main Menu',
      icon: MessageSquareText,
      badgeCount: pendingDraftCount,
    },
    { id: 'pipeline', label: 'Lead Pipeline', group: 'Leads & Pipeline', icon: Kanban },
    { id: 'leads', label: 'Leads Table', group: 'Leads & Pipeline', icon: Users },
    {
      id: 'follow-ups',
      label: 'Follow-ups',
      group: 'Leads & Pipeline',
      icon: CalendarClock,
      badgeCount: dueFollowUpsCount,
    },
    { id: 'knowledge-base', label: 'Knowledge Base', group: 'Knowledge & AI', icon: BookOpen },
    { id: 'reports', label: 'Reports', group: 'Knowledge & AI', icon: LineChart },
    { id: 'ai-quality', label: 'AI Quality', group: 'Knowledge & AI', icon: ShieldCheck },
    { id: 'settings', label: 'Settings & Logs', group: 'Knowledge & AI', icon: Settings },
  ]

  const activeItem = navItems.find((i) => i.id === activeNavId) ?? navItems[0]

  const headerUser: UserProfile = {
    name: store.currentUser.name,
    role: store.currentUser.role === 'admin' ? 'Admin' : 'Staff',
    initials: getInitials(store.currentUser.name),
    email: store.currentUser.email,
    planLabel: 'Pro Plan',
  }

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
    <div className="min-h-screen w-full overflow-x-hidden bg-[#1a1a1a] text-[#9ca3af] grid grid-cols-1 grid-rows-[3.5rem_1fr] lg:grid-cols-[14rem_minmax(0,1fr)]">
      <Sidebar
        items={navItems}
        activeId={activeNavId}
        onSelect={setActiveNavId}
        mobileOpen={mobileDrawerOpen}
        onCloseMobile={() => setMobileDrawerOpen(false)}
        returnFocusRef={hamburgerRef}
        user={headerUser}
      />

      <TopHeader
        activeLabel={activeItem.label}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onOpenMobileMenu={() => setMobileDrawerOpen(true)}
        hamburgerRef={hamburgerRef}
        mobileMenuOpen={mobileDrawerOpen}
        user={headerUser}
        onSwitchRole={store.switchDemoRole}
        onLogout={store.logout}
        onOpenAuditLogs={() => setActiveNavId('settings')}
        onOpenAIQuality={() => setActiveNavId('ai-quality')}
      />

      <main className="min-w-0 p-4 sm:p-6">
        <div className="max-w-7xl mx-auto space-y-4">
          {store.dataSource === 'api' &&
            ['reply-assistant', 'follow-ups', 'reports', 'ai-quality'].includes(activeNavId) && (
              <div
                role="status"
                className="rounded-xl border border-[#fbbf24]/25 bg-[#fbbf24]/10 px-4 py-2.5 text-xs text-[#fbbf24]"
              >
                Live API connected for core CRM pages (Overview, Inbox, Pipeline, Leads, Knowledge Base, Settings &amp; Logs). This AI/Scheduler view completes across Phases 4–10.
              </div>
            )}
          {activeNavId === 'dashboard' && (
            <DashboardPage
              leads={filteredLeads}
              followUps={store.followUps}
              isLoading={dashboardLoading}
              onToggleLoading={() => setDashboardLoading((prev) => !prev)}
              onOpenInbox={() => setActiveNavId('inbox')}
              onOpenAIQuality={() => setActiveNavId('ai-quality')}
              onAddLead={store.addLead}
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
              onSendManualMessage={store.sendManualMessage}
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
