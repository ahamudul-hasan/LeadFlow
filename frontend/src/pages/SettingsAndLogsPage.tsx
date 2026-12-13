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
          <p className="font-medium text-slate-900">{u.name}</p>
          <p className="text-xs text-slate-500">{u.email}</p>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Role',
      render: (u) => (
        <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-medium uppercase text-slate-700">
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
            className="px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            Switch Role
          </button>
        ) : (
          <span className="text-xs text-slate-400">Admin only</span>
        ),
    },
  ]

  const auditColumns: DataTableColumn<AuditLog>[] = [
    { key: 'actor', header: 'Actor', render: (l) => <span className="font-medium">{l.actorName}</span> },
    { key: 'action', header: 'Action', render: (l) => <code className="text-xs">{l.action}</code> },
    { key: 'details', header: 'Details', render: (l) => <span className="text-xs">{l.details}</span> },
    {
      key: 'time',
      header: 'Time',
      render: (l) => <span className="text-xs text-slate-500">{l.createdAt.slice(0, 16).replace('T', ' ')}</span>,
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
          <h2 className="text-sm font-semibold text-slate-900">Users &amp; Roles (RBAC)</h2>
          <DataTable columns={userColumns} rows={users} getRowKey={(u) => u.id} caption="CRM users" />
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
          <h2 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-indigo-600" aria-hidden="true" />
            Channel &amp; AI Guardrail Status
          </h2>
          <ul className="space-y-2 text-xs text-slate-700">
            <li className="flex justify-between py-1.5 border-b border-slate-100">
              <span>Website Chat Intake</span>
              <span className="font-medium text-emerald-700">Mock Ready (Privacy Notice On)</span>
            </li>
            <li className="flex justify-between py-1.5 border-b border-slate-100">
              <span>WhatsApp &amp; Messenger</span>
              <span className="font-medium text-amber-700">Simulation Mode (Phase 9 Live API)</span>
            </li>
            <li className="flex justify-between py-1.5 border-b border-slate-100">
              <span>Human-in-the-loop Send Gate</span>
              <span className="font-medium text-emerald-700">Enforced (Auto-send disabled)</span>
            </li>
            <li className="flex justify-between py-1.5">
              <span>PII Redaction Before LLM</span>
              <span className="font-medium text-emerald-700">Active ([PHONE], [EMAIL], [PAYMENT_ID])</span>
            </li>
          </ul>
        </section>
      </div>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-900">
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
