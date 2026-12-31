import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { PostCard } from '@/components/post/post-card'
import { BackButton } from '@/components/ui/back-button'
import type { PostWithAuthor, PostAuthor, CommentWithAuthor } from '@/types'

export const dynamic = 'force-dynamic'

interface PostDetailPageProps {
  params: Promise<{ id: string }>
}

export default async function PostDetailPage({ params }: PostDetailPageProps) {
  const { id } = await params
  const supabase = await createClient()

  // 1. Ambil data user yang sedang login untuk mengecek status like, bookmark, & author
  const {
    data: { user },
  } = await supabase.auth.getUser()

  // 2. Query 1 postingan berdasarkan id
  const primaryResult = await supabase
    .from('posts')
    .select(`
      *,
      author:profiles!author_id (
        username,
        display_name,
        avatar_url
      ),
      post_tags (
        tags (
          name
        )
      ),
      likes (
        user_id
      ),
      bookmarks (
        user_id
      ),
      comments (
        id,
        body,
        created_at,
        author:profiles!author_id (
          username,
          display_name,
          avatar_url
        )
      )
    `)
    .eq('id', id)
    .single()

  let rawPost = primaryResult.data

  // Fallback query jika join post_tags gagal
  if (primaryResult.error || !rawPost) {
    const fallbackResult = await supabase
      .from('posts')
      .select(`
        *,
        author:profiles!author_id (
          username,
          display_name,
          avatar_url
        ),
        likes (
          user_id
        ),
        bookmarks (
          user_id
        ),
        comments (
          id,
          body,
          created_at,
          author:profiles!author_id (
            username,
            display_name,
            avatar_url
          )
        )
      `)
      .eq('id', id)
      .single()

    if (fallbackResult.error || !fallbackResult.data) {
      notFound()
    }
    rawPost = fallbackResult.data
  }

  // 3. Format data ke PostWithAuthor
  const authorData = Array.isArray(rawPost.author) ? rawPost.author[0] : rawPost.author
  const author: PostAuthor = {
    username: authorData?.username || 'pengguna',
    display_name: authorData?.display_name || 'Pengguna Lensa',
    avatar_url: authorData?.avatar_url || null,
  }

  const tags: string[] = (rawPost.post_tags || [])
    .map((pt: any) => {
      const tagObj = pt.tags || pt.tag
      return Array.isArray(tagObj) ? tagObj[0]?.name : tagObj?.name
    })
    .filter((name: any): name is string => Boolean(name))

  const hasLiked = user
    ? Array.isArray(rawPost.likes) && rawPost.likes.some((l: any) => l.user_id === user.id)
    : false

  const isBookmarked = user
    ? Array.isArray(rawPost.bookmarks) && rawPost.bookmarks.some((b: any) => b.user_id === user.id)
    : false

  const comments: CommentWithAuthor[] = (rawPost.comments || [])
    .map((c: any) => {
      const commentAuthorData = Array.isArray(c.author) ? c.author[0] : c.author
      return {
        id: c.id,
        body: c.body,
        created_at: c.created_at,
        author: {
          username: commentAuthorData?.username || 'pengguna',
          display_name: commentAuthorData?.display_name || 'Pengguna Lensa',
          avatar_url: commentAuthorData?.avatar_url || null,
        },
      }
    })
    .sort(
      (a: CommentWithAuthor, b: CommentWithAuthor) =>
        new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
    )

  const post: PostWithAuthor = {
    id: rawPost.id,
    author_id: rawPost.author_id,
    image_url: rawPost.image_url,
    image_path: rawPost.image_path || '',
    frame_info: 'FRAME • 35MM',
    film_stock: rawPost.film_stock || '',
    camera: rawPost.camera || '',
    lens: rawPost.lens || '',
    exposure: rawPost.exposure || '',
    iso: rawPost.iso || '',
    title: rawPost.title || 'Tanpa Judul',
    caption: rawPost.caption || '',
    tags,
    location: rawPost.location || '',
    created_at: rawPost.created_at,
    like_count: rawPost.like_count ?? 0,
    comment_count: rawPost.comment_count ?? 0,
    has_liked: hasLiked,
    is_bookmarked: isBookmarked,
    comments,
    author,
  }

  return (
    <div className="w-full max-w-[600px] mx-auto py-8 px-4 space-y-4">
      {/* Tombol Navigasi Kembali */}
      <div>
        <BackButton fallbackHref="/explore" label="Kembali" />
      </div>

      {/* Kartu Postingan Utama */}
      <PostCard post={post} currentUserId={user?.id} />
    </div>
  )
}
