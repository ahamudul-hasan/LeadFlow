import { Globe, MessageCircle, MessageSquare, Phone } from 'lucide-react'
import type { ChannelType, LeadStatus, PriorityBand } from '../../types/crm'

const STATUS_STYLES: Record<LeadStatus, { classes: string; dotClass: string }> = {
  New: {
    classes: 'bg-[#e8822a]/10 text-[#e8822a] border-[#e8822a]/20',
    dotClass: 'bg-[#e8822a]',
  },
  Contacted: {
    classes: 'bg-[#fbbf24]/10 text-[#fbbf24] border-[#fbbf24]/20',
    dotClass: 'bg-[#fbbf24]',
  },
  Interested: {
    classes: 'bg-[#fbbf24]/10 text-[#fbbf24] border-[#fbbf24]/20',
    dotClass: 'bg-[#fbbf24]',
  },
  Paid: {
    classes: 'bg-[#4ade80]/10 text-[#4ade80] border-[#4ade80]/20',
    dotClass: 'bg-[#4ade80]',
  },
  Lost: {
    classes: 'bg-[#f87171]/10 text-[#f87171] border-[#f87171]/20',
    dotClass: 'bg-[#f87171]',
  },
}

const PRIORITY_STYLES: Record<
  PriorityBand,
  { label: string; classes: string; dotClass: string }
> = {
  high: {
    label: 'High',
    classes: 'bg-[#f87171]/10 text-[#f87171] border-[#f87171]/20',
    dotClass: 'bg-[#f87171]',
  },
  medium: {
    label: 'Medium',
    classes: 'bg-[#fbbf24]/10 text-[#fbbf24] border-[#fbbf24]/20',
    dotClass: 'bg-[#fbbf24]',
  },
  low: {
    label: 'Low',
    classes: 'bg-[#4ade80]/10 text-[#4ade80] border-[#4ade80]/20',
    dotClass: 'bg-[#4ade80]',
  },
  non_sales: {
    label: 'Non-sales',
    classes: 'bg-white/5 text-[#9ca3af] border-[#3a3a3a]',
    dotClass: 'bg-[#9ca3af]',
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
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider shrink-0 ${cfg.classes}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${cfg.dotClass}`} aria-hidden="true" />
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
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider shrink-0 ${cfg.classes}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${cfg.dotClass}`} aria-hidden="true" />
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
    <span className="inline-flex items-center gap-1 rounded-full border border-[#3a3a3a] bg-[#2a2a2a] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-gray-300 shrink-0">
      <Icon className="h-3 w-3 text-[#e8822a] shrink-0" aria-hidden="true" />
      <span>{channel}</span>
    </span>
  )
}
