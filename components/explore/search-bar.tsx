'use client'

import { useState, useEffect, useTransition } from 'react'
import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import { Search, X, Loader2 } from 'lucide-react'
import { useDebounce } from '@/lib/hooks/use-debounce'
import { cn } from '@/lib/utils'

interface SearchBarProps {
  defaultValue?: string
  placeholder?: string
  className?: string
  redirectToExplore?: boolean
}

export function SearchBar({
  defaultValue = '',
  placeholder = 'Cari...',
  className,
  redirectToExplore = true,
}: SearchBarProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [isPending, startTransition] = useTransition()

  const [searchTerm, setSearchTerm] = useState(defaultValue)
  const debouncedSearchTerm = useDebounce(searchTerm, 500)

  // Sinkronisasi jika query di URL berubah dari luar
  useEffect(() => {
    const currentQ = searchParams.get('q') || ''
    if (pathname === '/explore') {
      if (currentQ !== searchTerm && currentQ === defaultValue) {
        setSearchTerm(currentQ)
      }
    }
  }, [searchParams, defaultValue, pathname])

  // Efek debounce untuk memperbarui URL
  useEffect(() => {
    const currentQ = searchParams.get('q') || ''
    const trimmed = debouncedSearchTerm.trim()

    // Jika tidak ada perubahan nilai, abaikan
    if (trimmed === currentQ && pathname === '/explore') return

    // Jika input kosong dan kita tidak di /explore, jangan lakukan apa-apa
    if (!trimmed && pathname !== '/explore') return

    const targetPath = redirectToExplore ? '/explore' : pathname
    const params = new URLSearchParams(pathname === '/explore' ? searchParams.toString() : '')

    if (trimmed) {
      params.set('q', trimmed)
    } else {
      params.delete('q')
    }

    startTransition(() => {
      const queryString = params.toString()
      const destination = queryString ? `${targetPath}?${queryString}` : targetPath
      router.replace(destination, { scroll: false })
    })
  }, [debouncedSearchTerm, router, pathname, searchParams, redirectToExplore])

  const handleClear = () => {
    setSearchTerm('')
    if (pathname === '/explore') {
      const params = new URLSearchParams(searchParams.toString())
      params.delete('q')
      startTransition(() => {
        const queryString = params.toString()
        router.replace(queryString ? `${pathname}?${queryString}` : pathname, { scroll: false })
      })
    }
  }

  return (
    <div className={cn('relative w-full', className)}>
      <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-[var(--color-text-muted)]">
        {isPending ? (
          <Loader2 className="h-4 w-4 animate-spin text-[var(--color-primary)]" />
        ) : (
          <Search className="h-4 w-4 stroke-[1.6]" />
        )}
      </div>
      <input
        type="text"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-full border border-[var(--color-border)] bg-white py-2 pl-9 pr-8 text-xs sm:text-sm text-[var(--color-text-main)] placeholder-[var(--color-text-muted)] shadow-2xs transition-all focus:border-[var(--color-primary)] focus:outline-hidden focus:ring-1 focus:ring-[var(--color-primary)]/30"
      />
      {searchTerm && (
        <button
          type="button"
          onClick={handleClear}
          className="absolute inset-y-0 right-0 flex items-center pr-3 text-[var(--color-text-muted)] hover:text-[var(--color-text-main)] transition-colors"
          title="Hapus pencarian"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  )
}
