import type { LucideIcon } from 'lucide-react'

export interface NavItem {
  id: string
  label: string
  group: 'Main Menu' | 'Leads & Pipeline' | 'Knowledge & AI'
  icon: LucideIcon
  badgeCount?: number
}

export interface StatCardData {
  id: string
  label: string
  value: string
  changeLabel: string
  trend: 'up' | 'down' | 'neutral'
  sparkline: [number, number, number, number, number]
  icon: LucideIcon
}

export interface UserProfile {
  name: string
  role: string
  initials: string
  email: string
  planLabel: string
}
