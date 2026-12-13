import { ShieldCheck } from 'lucide-react'
import { DataTable, PageHeader } from '../components/shared'
import type { DataTableColumn } from '../components/shared'
import type { AuditLog, User, UserRole } from '../types/crm'

export interface SettingsAndLogsPageProps {
  currentUserRole: UserRole
  users: User[]
  auditLogs: AuditLog[]
  onToggleUserRole: (userId: string) => void
}

export function SettingsAndLogsPage({
  currentUserRole,
  users,
  auditLogs,
  onToggleUserRole,
}: SettingsAndLogsPageProps) {
  const userColumns: DataTableColumn<User>[] = [
    {
      key: 'name',
      header: 'Team Member',
      render: (u) => (
        <div>
          <p className="font-medium text-white">{u.name}</p>
          <p className="text-xs text-[#8a8a8a]">{u.email}</p>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Role',
      render: (u) => (
        <span className="rounded-full border border-[#e8822a]/25 bg-[#e8822a]/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#e8822a]">
          {u.role}
        </span>
      ),
    },
    {
      key: 'action',
      header: 'Access Control',
      align: 'right',
      render: (u) =>
        currentUserRole === 'admin' ? (
          <button
            type="button"
            onClick={() => onToggleUserRole(u.id)}
            className="px-2.5 py-1 rounded-lg border border-[#3a3a3a] bg-[#2a2a2a] text-xs font-medium text-gray-200 hover:text-white"
          >
            Switch Role
          </button>
        ) : (
          <span className="text-xs text-[#8a8a8a]">Admin only</span>
        ),
    },
  ]

  const auditColumns: DataTableColumn<AuditLog>[] = [
    {
      key: 'actor',
      header: 'Actor',
      render: (l) => <span className="font-medium text-white">{l.actorName}</span>,
    },
    {
      key: 'action',
      header: 'Action',
      render: (l) => <code className="text-xs text-[#e8822a]">{l.action}</code>,
    },
    { key: 'details', header: 'Details', render: (l) => <span className="text-xs">{l.details}</span> },
    {
      key: 'time',
      header: 'Time',
      render: (l) => (
        <span className="text-xs text-[#8a8a8a]">
          {l.createdAt.slice(0, 16).replace('T', ' ')}
        </span>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings & Audit Log"
        subtitle="Manage team roles, inspect channel simulation modes, and review append-only audit trails."
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <section className="space-y-3">
          <h2 className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#8a8a8a]">
            Users &amp; Roles (RBAC)
          </h2>
          <DataTable columns={userColumns} rows={users} getRowKey={(u) => u.id} caption="CRM users" />
        </section>

        <section className="rounded-xl border border-[#2a2a2a] bg-[#222222] p-5 space-y-3">
          <h2 className="text-sm font-semibold text-white flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-[#e8822a]" aria-hidden="true" />
            Channel &amp; AI Guardrail Status
          </h2>
          <ul className="space-y-2 text-xs text-[#9ca3af]">
            <li className="flex justify-between py-2 border-b border-[#2a2a2a]">
              <span>Website Chat Intake</span>
              <span className="font-semibold text-[#4ade80]">Mock Ready (Privacy Notice On)</span>
            </li>
            <li className="flex justify-between py-2 border-b border-[#2a2a2a]">
              <span>WhatsApp &amp; Messenger</span>
              <span className="font-semibold text-[#fbbf24]">Simulation Mode (Phase 9 Live API)</span>
            </li>
            <li className="flex justify-between py-2 border-b border-[#2a2a2a]">
              <span>Human-in-the-loop Send Gate</span>
              <span className="font-semibold text-[#4ade80]">Enforced (Auto-send disabled)</span>
            </li>
            <li className="flex justify-between py-2">
              <span>PII Redaction Before LLM</span>
              <span className="font-semibold text-[#4ade80]">Active ([PHONE], [EMAIL], [PAYMENT_ID])</span>
            </li>
          </ul>
        </section>
      </div>

      <section className="space-y-3">
        <h2 className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#8a8a8a]">
          Activity &amp; Audit Log ({auditLogs.length})
        </h2>
        <DataTable
          columns={auditColumns}
          rows={auditLogs}
          getRowKey={(l) => l.id}
          caption="Append-only audit log"
        />
      </section>
    </div>
  )
}
