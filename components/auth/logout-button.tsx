'use client'

import { useTransition } from 'react'
import { LogOut, Loader2 } from 'lucide-react'
import { logout } from '@/app/actions'
import { cn } from '@/lib/utils'

interface LogoutButtonProps {
  variant?: 'ghost' | 'outline'
  showText?: boolean
  className?: string
}

export function LogoutButton({
  variant = 'ghost',
  showText = true,
  className,
}: LogoutButtonProps) {
  const [isPending, startTransition] = useTransition()

  function handleLogout() {
    startTransition(async () => {
      await logout()
    })
  }

  return (
    <button
      onClick={handleLogout}
      disabled={isPending}
      type="button"
      className={cn(
        // Base styles
        'flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
        // Warna: selalu merah (danger) sebagai aksi destruktif
        'text-[var(--color-danger)]',
        // Hover: background merah pudar
        'hover:bg-red-50',
        // Variant outline: tambahkan border
        variant === 'outline' && 'border border-[var(--color-danger)]/30',
        // Loading state
        isPending && 'pointer-events-none opacity-60',
        className
      )}
    >
      {isPending ? (
        <Loader2 className="h-5 w-5 shrink-0 animate-spin" />
      ) : (
        <LogOut className="h-5 w-5 shrink-0" />
      )}
      {showText && (
        <span>{isPending ? 'Keluar...' : 'Keluar'}</span>
      )}
    </button>
  )
}
