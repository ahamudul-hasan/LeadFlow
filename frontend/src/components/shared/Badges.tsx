import {
  ArrowDown,
  Ban,
  CheckCircle2,
  CircleDot,
  Flame,
  Globe,
  MessageCircle,
  MessageSquare,
  Minus,
  Phone,
  Star,
  XCircle,
} from 'lucide-react'
import type { ChannelType, LeadStatus, PriorityBand } from '../../types/crm'

const STATUS_STYLES: Record<LeadStatus, { classes: string; icon: typeof CircleDot }> = {
  New: { classes: 'bg-sky-50 text-sky-700 border-sky-200', icon: CircleDot },
  Contacted: { classes: 'bg-indigo-50 text-indigo-700 border-indigo-200', icon: MessageSquare },
  Interested: { classes: 'bg-amber-50 text-amber-800 border-amber-200', icon: Star },
  Paid: { classes: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: CheckCircle2 },
  Lost: { classes: 'bg-slate-100 text-slate-700 border-slate-300', icon: XCircle },
}

const PRIORITY_STYLES: Record<
  PriorityBand,
  { label: string; classes: string; icon: typeof Flame }
> = {
  high: { label: 'High', classes: 'bg-rose-50 text-rose-700 border-rose-200', icon: Flame },
  medium: { label: 'Medium', classes: 'bg-amber-50 text-amber-800 border-amber-200', icon: Minus },
  low: { label: 'Low', classes: 'bg-slate-100 text-slate-700 border-slate-300', icon: ArrowDown },
  non_sales: {
    label: 'Non-sales',
    classes: 'bg-slate-100 text-slate-600 border-slate-300',
    icon: Ban,
  },
}

const CHANNEL_ICONS: Record<ChannelType, typeof MessageCircle> = {
  WhatsApp: MessageCircle,
  'Facebook Messenger': MessageSquare,
  'Facebook comment': MessageSquare,
  Website: Globe,
  Phone: Phone,
}

export interface LeadStatusBadgeProps {
  status: LeadStatus
}

export function LeadStatusBadge({ status }: LeadStatusBadgeProps) {
  const cfg = STATUS_STYLES[status]
  const Icon = cfg.icon
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium shrink-0 ${cfg.classes}`}
    >
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>{status}</span>
    </span>
  )
}

export interface PriorityBadgeProps {
  band: PriorityBand
  score?: number
}

export function PriorityBadge({ band, score }: PriorityBadgeProps) {
  const cfg = PRIORITY_STYLES[band]
  const Icon = cfg.icon
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium shrink-0 ${cfg.classes}`}
    >
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>{typeof score === 'number' ? `${cfg.label} (${score})` : cfg.label}</span>
    </span>
  )
}

export interface ChannelBadgeProps {
  channel: ChannelType
}

export function ChannelBadge({ channel }: ChannelBadgeProps) {
  const Icon = CHANNEL_ICONS[channel]
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-medium text-slate-700 shrink-0">
      <Icon className="h-3 w-3 text-slate-500 shrink-0" aria-hidden="true" />
      <span>{channel}</span>
    </span>
  )
}
