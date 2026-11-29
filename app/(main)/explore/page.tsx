import Link from 'next/link'
import { Compass, X } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { SearchBar } from '@/components/explore/search-bar'
import { TrendingTags } from '@/components/explore/trending-tags'
import { PostThumbnail } from '@/components/post/post-thumbnail'

export const dynamic = 'force-dynamic'

interface ExplorePageProps {
  searchParams: Promise<{
    q?: string
    tag?: string
  }>
}

export default async function ExplorePage({ searchParams }: ExplorePageProps) {
  const resolvedParams = await searchParams
  const q = resolvedParams?.q?.trim() || ''
  const activeTag = resolvedParams?.tag?.trim() || ''

  const supabase = await createClient()

  // 1. Bangun query Supabase
  let query = supabase
    .from('posts')
    .select(`
      id,
      image_url,
      title,
      caption,
      film_stock,
      camera,
      lens,
      like_count,
      comment_count,
      created_at,
      author:profiles!author_id (
        username,
        display_name,
        avatar_url
      )
    `)
    .order('created_at', { ascending: false })

  // 2. Filter Tag jika dipilih
  if (activeTag) {
    const cleanTag = activeTag.replace(/^#/, '')
    const { data: matchedTags } = await supabase
      .from('tags')
      .select('id')
      .ilike('name', `%${cleanTag}%`)

    if (matchedTags && matchedTags.length > 0) {
      const tagIds = matchedTags.map((t) => t.id)
      const { data: postTagRows } = await supabase
        .from('post_tags')
        .select('post_id')
        .in('tag_id', tagIds)

      const postIds = (postTagRows || []).map((pt) => pt.post_id)
      if (postIds.length > 0) {
        query = query.in('id', postIds)
      } else {
        query = query.or(
          `film_stock.ilike.%${cleanTag}%,title.ilike.%${cleanTag}%,caption.ilike.%${cleanTag}%`
        )
      }
    } else {
      query = query.or(
        `film_stock.ilike.%${cleanTag}%,title.ilike.%${cleanTag}%,caption.ilike.%${cleanTag}%`
      )
    }
  }

  // 3. Filter Search query jika user mencari
  if (q) {
    const { data: matchedUsers } = await supabase
      .from('profiles')
      .select('id')
      .or(`username.ilike.%${q}%,display_name.ilike.%${q}%`)

    const authorIds = (matchedUsers || []).map((u) => u.id)

    if (authorIds.length > 0) {
      query = query.or(
        `title.ilike.%${q}%,caption.ilike.%${q}%,film_stock.ilike.%${q}%,author_id.in.(${authorIds.join(',')})`
      )
    } else {
      query = query.or(`title.ilike.%${q}%,caption.ilike.%${q}%,film_stock.ilike.%${q}%`)
    }
  }

  const { data: posts, error } = await query

  let postList: any[] = posts || []

  // Fallback query jika join author gagal
  if (error) {
    console.error('Error fetching explore posts:', error)
    const { data: fallbackPosts } = await supabase
      .from('posts')
      .select('id, image_url, title, caption, film_stock, camera, lens, like_count, comment_count, created_at')
      .order('created_at', { ascending: false })
    postList = fallbackPosts || []
  }

  const hasActiveFilter = Boolean(q || activeTag)

  return (
    <div className="space-y-5">
      {/* Search Bar khusus Mobile (karena Sidebar disembunyikan di Mobile) */}
      <div className="block md:hidden pb-1">
        <SearchBar defaultValue={q} placeholder="Cari frame, fotografer..." />
      </div>

      {/* Barisan Tag Trending (Langsung di atas halaman untuk tampilan bersih Pinterest-style) */}
      <div className="pt-0.5">
        <TrendingTags activeTag={activeTag} q={q} />
      </div>

      {/* Indikator Filter Aktif (jika ada pencarian atau tag aktif) */}
      {hasActiveFilter && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border)]/60 pb-3 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[var(--color-text-muted)]">Hasil:</span>
            {q && (
              <span className="rounded-full border border-[var(--color-border)] bg-white px-3 py-1 font-medium text-[var(--color-text-main)]">
                &ldquo;{q}&rdquo;
              </span>
            )}
            {activeTag && (
              <span className="rounded-full border border-[var(--color-primary)]/40 bg-[var(--color-primary-soft)] px-3 py-1 font-medium text-[var(--color-primary)]">
                #{activeTag}
              </span>
            )}
          </div>

          <Link
            href="/explore"
            className="flex items-center gap-1 font-medium text-[var(--color-primary)] hover:underline"
          >
            <span>Reset</span>
            <X className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {/* Grid Foto Eksplorasi Bersih & Luas (Pinterest / Unsplash Style) */}
      {postList.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--color-border)] bg-transparent py-16 px-6 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-surface-muted)] text-[var(--color-text-muted)]">
            <Compass strokeWidth={1.5} className="h-6 w-6" />
          </div>
          <h3 className="font-display text-lg font-bold text-[var(--color-text-main)]">
            Tidak ada frame ditemukan
          </h3>
          <p className="mt-1 max-w-sm text-sm text-[var(--color-text-muted)]">
            {hasActiveFilter
              ? 'Tidak ada foto yang cocok dengan pencarian atau tag ini.'
              : 'Belum ada foto yang diunggah ke Lensa.'}
          </p>
          {hasActiveFilter && (
            <Link
              href="/explore"
              className="mt-4 inline-flex items-center rounded-full border border-[var(--color-border)] bg-white px-4 py-2 text-xs font-medium text-[var(--color-text-main)] shadow-2xs hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
            >
              Reset Pencarian
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {postList.map((post) => (
            <PostThumbnail key={post.id} post={post} />
          ))}
        </div>
      )}
    </div>
  )
}
