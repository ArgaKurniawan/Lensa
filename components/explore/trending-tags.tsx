import Link from 'next/link'
import { Hash, X } from 'lucide-react'

export const TRENDING_TAGS = [
  'Portra400',
  '35mm',
  'Kopi',
  'Monochrome',
  'Fujifilm',
  'Street',
  'Cinestill800T',
  'AnalogLife',
]

interface TrendingTagsProps {
  activeTag?: string
  q?: string
}

export function TrendingTags({ activeTag = '', q = '' }: TrendingTagsProps) {
  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
      {TRENDING_TAGS.map((tagItem) => {
        const isSelected = activeTag.toLowerCase() === tagItem.toLowerCase()

        // Toggle tag: klik tag aktif untuk membatalkan filter
        const targetUrl = isSelected
          ? `/explore${q ? `?q=${encodeURIComponent(q)}` : ''}`
          : `/explore?tag=${encodeURIComponent(tagItem)}${q ? `&q=${encodeURIComponent(q)}` : ''}`

        return (
          <Link
            key={tagItem}
            href={targetUrl}
            className={`flex shrink-0 items-center gap-1 rounded-full px-3.5 py-1.5 text-xs transition-colors duration-150 ${
              isSelected
                ? 'border border-[var(--color-primary)] bg-white text-[var(--color-primary)] font-medium shadow-2xs'
                : 'border border-[var(--color-border)] bg-white text-[var(--color-text-muted)] hover:border-[var(--color-text-muted)] hover:text-[var(--color-text-main)]'
            }`}
          >
            <Hash className="h-3 w-3 opacity-60" />
            <span>{tagItem}</span>
            {isSelected && <X className="h-3 w-3 ml-0.5 text-[var(--color-primary)]" />}
          </Link>
        )
      })}
    </div>
  )
}
