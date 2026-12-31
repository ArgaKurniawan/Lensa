import Link from 'next/link'
import Image from 'next/image'
import {
  MessageCircle,
  Share2,
  MapPin,
  MoreHorizontal,
  Camera,
  Aperture,
  Film,
  Timer,
} from 'lucide-react'
import type { PostWithAuthor } from '@/types'
import { timeAgo } from '@/lib/utils'
import { LikeButton } from '@/components/post/like-button'
import { BookmarkButton } from '@/components/post/bookmark-button'
import { DeletePostButton } from '@/components/post/delete-post-button'
import { CommentSection } from '@/components/post/comment-section'

interface PostCardProps {
  post: PostWithAuthor
  currentUserId?: string | null
}

export function PostCard({ post, currentUserId }: PostCardProps) {
  // Cek apakah user yang sedang login adalah pemilik post ini
  const isOwner = Boolean(currentUserId && currentUserId === post.author_id)

  const formattedIso = post.iso?.trim()
    ? /^iso\b/i.test(post.iso.trim())
      ? post.iso.trim().toUpperCase()
      : `ISO ${post.iso.trim()}`
    : ''

  const exposureWithIso = [post.exposure?.trim(), formattedIso].filter(Boolean).join(' · ')

  const metadataItems = [
    post.camera?.trim() && { key: 'camera', icon: Camera, label: post.camera.trim() },
    post.lens?.trim() && { key: 'lens', icon: Aperture, label: post.lens.trim() },
    post.film_stock?.trim() && { key: 'film', icon: Film, label: post.film_stock.trim() },
    exposureWithIso && { key: 'exposure', icon: Timer, label: exposureWithIso },
  ].filter(Boolean) as Array<{
    key: string
    icon: typeof Camera
    label: string
  }>

  return (
    <article className="relative w-full overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm transition-shadow hover:shadow-md">
      {/* 1. Header */}
      <header className="flex items-center justify-between p-4 sm:px-6">
        <Link
          href={`/profile/${post.author.username}`}
          className="flex items-center gap-3 transition-opacity hover:opacity-85"
        >
          {/* Avatar User dengan pembungkus relative & rounded-full */}
          <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full ring-1 ring-[var(--color-border)]">
            {post.author.avatar_url ? (
              <Image
                src={post.author.avatar_url}
                alt={post.author.display_name}
                width={40}
                height={40}
                className="h-full w-full object-cover rounded-full"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-[var(--color-primary-soft)] text-sm font-bold text-[var(--color-primary)]">
                {post.author.display_name.charAt(0).toUpperCase()}
              </div>
            )}
          </div>

          {/* Info Author & Meta */}
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="font-sans text-sm font-semibold text-[var(--color-text-main)] hover:text-[var(--color-primary)] transition-colors">
                {post.author.display_name}
              </span>
              <span className="text-xs text-[var(--color-text-muted)]">
                @{post.author.username}
              </span>
              <span className="text-xs text-[var(--color-text-muted)]">•</span>
              <span className="text-xs text-[var(--color-text-muted)]">
                {timeAgo(post.created_at)}
              </span>
            </div>

            {/* Lokasi */}
            {post.location && (
              <div className="mt-0.5 flex items-center gap-1 text-xs text-[var(--color-text-muted)]">
                <MapPin className="h-3.5 w-3.5 text-[var(--color-primary)]" />
                <span>{post.location}</span>
              </div>
            )}
          </div>
        </Link>

        {/* Tombol Opsi */}
        <button
          type="button"
          aria-label="Opsi postingan"
          className="rounded-lg p-1.5 text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-text-main)]"
        >
          <MoreHorizontal className="h-5 w-5" />
        </button>
      </header>

      {/* 2. Gambar Utama Postingan (Rasio 4:3) dengan Next.js Image & Overlay Negative Film */}
      <div className="relative w-full aspect-[4/3] overflow-hidden bg-[var(--color-surface-muted)]">
        <Image
          src={post.image_url}
          alt={post.title || 'Foto analog'}
          fill
          sizes="(max-width: 768px) 100vw, 600px"
          className="object-cover transition-transform duration-500 hover:scale-[1.02]"
        />

        {/* Overlay Bergaya Negative Film di Atas Gambar */}
        <div className="pointer-events-none absolute top-0 inset-x-0 w-full p-4 flex justify-between items-start bg-gradient-to-b from-black/60 via-black/20 to-transparent z-10">
          <span className="text-white text-xs font-medium tracking-widest drop-shadow-md">
            {post.frame_info || 'FRAME • 35MM'}
          </span>
          <span className="bg-black/70 backdrop-blur-sm text-amber-300 text-[10px] font-bold tracking-widest px-2 py-0.5 rounded">
            35MM
          </span>
        </div>
      </div>

      {/* 3. Bar Metadata Foto (Kamera, Lensa, Film Stock, Exposure & ISO) */}
      {metadataItems.length > 0 && (
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 border-b border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 text-xs text-[var(--color-text-muted)] sm:px-6">
          {metadataItems.map((item, index) => (
            <div key={item.key} className="flex items-center gap-2.5">
              {index > 0 && (
                <span aria-hidden="true" className="text-[var(--color-text-muted)]/60">
                  •
                </span>
              )}
              <span className="inline-flex items-center gap-1.5">
                <item.icon
                  className="h-3.5 w-3.5 shrink-0 text-[var(--color-text-muted)]"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span>{item.label}</span>
              </span>
            </div>
          ))}
        </div>
      )}

      {/* 4. Konten Teks (Judul, Caption, Tags) */}
      <div className="space-y-3 px-4 pt-5 pb-4 sm:px-6 sm:pt-5 sm:pb-6">
        <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--color-text-main)]">
          {post.title}
        </h2>

        {post.caption && (
          <p className="text-sm leading-relaxed text-[var(--color-text-main)]">
            {post.caption}
          </p>
        )}

        {/* Tags */}
        {post.tags && post.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="cursor-pointer rounded-full border border-[var(--color-border)] bg-[var(--color-surface-muted)] px-3 py-0.5 text-xs text-[var(--color-text-muted)] transition-colors hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* 5. Footer Aksi */}
      <footer className="flex items-center justify-between border-t border-[var(--color-border)] px-4 py-3 sm:px-6">
        {/* Kiri: Like (Optimistic) & Komentar */}
        <div className="flex items-center gap-5">
          <LikeButton
            postId={post.id}
            initialLikeCount={post.like_count}
            initialHasLiked={post.has_liked}
          />

          <button
            type="button"
            className="group flex items-center gap-1.5 text-sm font-medium text-[var(--color-text-muted)] transition-colors hover:text-[var(--color-text-main)]"
            aria-label="Komentari postingan"
          >
            <MessageCircle className="h-5 w-5 transition-transform group-hover:scale-110 group-active:scale-95" />
            <span className="group-hover:text-[var(--color-text-main)]">{post.comment_count}</span>
          </button>
        </div>

        {/* Kanan: Hapus (Khusus Pemilik), Bookmark (Simpan), Bagikan */}
        <div className="flex items-center gap-1">
          <DeletePostButton
            postId={post.id}
            imagePath={post.image_path}
            isOwner={isOwner}
          />

          <BookmarkButton
            postId={post.id}
            initialIsBookmarked={post.is_bookmarked}
          />

          <button
            type="button"
            aria-label="Bagikan postingan"
            className="rounded-lg p-2 text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-text-main)]"
          >
            <Share2 className="h-4 w-4" />
          </button>
        </div>
      </footer>

      {/* 6. Komentar / Diskusi */}
      <CommentSection postId={post.id} comments={post.comments} />
    </article>
  )
}
