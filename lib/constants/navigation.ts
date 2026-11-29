import { Home, Compass, PlusSquare, Bookmark, Bell, User, ShieldCheck } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export interface NavItem {
  label: string
  href: string
  icon: LucideIcon
  adminOnly?: boolean
}

export const NAV_ITEMS: NavItem[] = [
  { label: 'Feed', href: '/feed', icon: Home },
  { label: 'Jelajah', href: '/explore', icon: Compass },
  { label: 'Unggah Foto', href: '/new', icon: PlusSquare },
  { label: 'Tersimpan', href: '/bookmarks', icon: Bookmark },
  { label: 'Notifikasi', href: '/notifications', icon: Bell },
  { label: 'Profil', href: '/profile', icon: User },
  { label: 'Admin', href: '/admin/reports', icon: ShieldCheck, adminOnly: true },
]
