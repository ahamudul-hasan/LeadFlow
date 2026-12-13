import type { LucideIcon } from 'lucide-react'

export interface NavItem {
  id: string
  label: string
  icon: LucideIcon
  badgeCount?: number
}

export interface StatCardData {
  id: string
  label: string
  value: string
  changeLabel: string
  trend: 'up' | 'down' | 'neutral'
  icon: LucideIcon
}

export interface UserProfile {
  name: string
  role: string
  initials: string
  email: string
}
