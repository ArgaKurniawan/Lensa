import Image from 'next/image'
import Link from 'next/link'

export interface PostThumbnailProps {
  post: {
    id: string
    image_url: string
    title?: string | null
  }
}

export function PostThumbnail({ post }: PostThumbnailProps) {
  return (
    <Link
      href={`/post/${post.id}`}
      className="group relative aspect-square overflow-hidden rounded-2xl bg-[var(--color-surface-muted)] transition-all duration-300 hover:opacity-95 block"
    >
      <Image
        src={post.image_url}
        alt={post.title || 'Foto analog'}
        fill
        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 400px"
        className="object-cover transition-transform duration-500 group-hover:scale-102"
      />
    </Link>
  )
}
