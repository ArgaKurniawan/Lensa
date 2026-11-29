'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, Compass, PlusSquare, Bookmark, Bell, User } from 'lucide-react'
import { SearchBar } from '@/components/explore/search-bar'
import { LogoutButton } from '@/components/auth/logout-button'
import { cn } from '@/lib/utils'

export interface SidebarUserProfile {
  username?: string | null
  display_name?: string | null
  avatar_url?: string | null
}

interface SidebarProps {
  currentUser?: SidebarUserProfile | null
  currentUserUsername?: string | null
}

const SIDEBAR_NAV_ITEMS = [
  { label: 'Feed', href: '/feed', icon: Home },
  { label: 'Jelajah', href: '/explore', icon: Compass },
  { label: 'Unggah Foto', href: '/new', icon: PlusSquare },
  { label: 'Tersimpan', href: '/bookmarks', icon: Bookmark },
  { label: 'Notifikasi', href: '/notifications', icon: Bell },
  { label: 'Profil', href: '/profile', icon: User },
]

export function Sidebar({ currentUser, currentUserUsername }: SidebarProps) {
  const pathname = usePathname()
  const activeUsername = currentUser?.username || currentUserUsername

  return (
    <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col justify-between border-r border-[var(--color-border)] bg-transparent p-6 md:flex">
      <div className="flex flex-col gap-6">
        {/* Logo Lensa — Tipografi Serif Elegan dengan Warna Primary */}
        <Link href="/feed" className="block px-1">
          <span className="font-display text-3xl font-bold tracking-tight text-[var(--color-primary)]">
            Lensa
          </span>
        </Link>

        {/* Fitur Pencarian di Sidebar */}
        <div className="w-full">
          <SearchBar placeholder="Cari..." className="w-full" />
        </div>

        {/* Menu Navigasi Bersih, Rapi & Seragam */}
        <nav className="flex flex-col gap-1.5 pt-1">
          {SIDEBAR_NAV_ITEMS.map((item) => {
            const href =
              item.href === '/profile' && activeUsername
                ? `/profile/${activeUsername}`
                : item.href

            const isActive = pathname === href

            return (
              <Link
                key={item.label}
                href={href}
                className={cn(
                  'group flex items-center gap-3.5 rounded-lg px-3 py-2.5 text-[15px] sm:text-base transition-colors',
                  isActive
                    ? 'font-semibold text-[var(--color-primary)]'
                    : 'font-normal text-[var(--color-text-main)] hover:text-[var(--color-primary)]'
                )}
              >
                <item.icon
                  strokeWidth={1.8}
                  className={cn(
                    'h-5 w-5 shrink-0 transition-colors',
                    isActive
                      ? 'text-[var(--color-primary)]'
                      : 'text-[var(--color-text-main)] group-hover:text-[var(--color-primary)]'
                  )}
                />
                <span>{item.label}</span>
              </Link>
            )
          })}
        </nav>
      </div>

      {/* Profil Pengguna Bagian Bawah — Bersih tanpa background/border kotak */}
      <div className="pt-6">
        {currentUser ? (
          <div className="flex items-center justify-between gap-2 border-t border-[var(--color-border)]/60 pt-4">
            <Link
              href={`/profile/${currentUser.username || ''}`}
              className="group flex min-w-0 flex-1 items-center gap-3"
            >
              {currentUser.avatar_url ? (
                <img
                  src={currentUser.avatar_url}
                  alt={currentUser.display_name || 'Avatar'}
                  className="h-10 w-10 shrink-0 rounded-full object-cover ring-1 ring-[var(--color-border)]"
                />
              ) : (
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--color-surface-muted)] text-sm font-semibold text-[var(--color-primary)] ring-1 ring-[var(--color-border)]">
                  {(currentUser.display_name || currentUser.username || 'U')
                    .charAt(0)
                    .toUpperCase()}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-[var(--color-text-main)] transition-colors group-hover:text-[var(--color-primary)]">
                  {currentUser.display_name || currentUser.username}
                </p>
                <p className="truncate font-mono text-xs text-[var(--color-text-muted)]">
                  @{currentUser.username}
                </p>
              </div>
            </Link>

            <LogoutButton
              variant="ghost"
              showText={false}
              className="p-1.5 hover:bg-red-50 text-[var(--color-danger)] rounded-lg shrink-0"
            />
          </div>
        ) : (
          <div className="border-t border-[var(--color-border)]/60 pt-4">
            <LogoutButton className="w-full justify-start text-xs" />
          </div>
        )}
      </div>
    </aside>
  )
}
