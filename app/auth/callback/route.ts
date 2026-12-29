import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

function buildFallbackProfile(userId: string, email?: string | null, metadata?: Record<string, unknown>) {
  const emailPrefix = (email ?? '').split('@')[0].toLowerCase().replace(/[^a-z0-9_]/g, '')
  const shortId = userId.replace(/-/g, '')
  const username =
    emailPrefix.length >= 3
      ? `${emailPrefix.slice(0, 14)}_${shortId.slice(0, 5)}`
      : `user_${shortId.slice(0, 8)}`

  const rawName =
    (typeof metadata?.display_name === 'string' && metadata.display_name.trim()) ||
    (typeof metadata?.full_name === 'string' && metadata.full_name.trim()) ||
    (typeof metadata?.name === 'string' && metadata.name.trim()) ||
    (email ? email.split('@')[0] : '') ||
    'Pengguna Lensa'

  const avatarUrl =
    typeof metadata?.avatar_url === 'string'
      ? metadata.avatar_url
      : typeof metadata?.picture === 'string'
        ? metadata.picture
        : null

  return {
    id: userId,
    username: username.slice(0, 20),
    display_name: rawName.slice(0, 50),
    avatar_url: avatarUrl,
  }
}

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')

  const forwardedHost = request.headers.get('x-forwarded-host')
  const isLocalEnv = process.env.NODE_ENV === 'development'
  const baseUrl = !isLocalEnv && forwardedHost ? `https://${forwardedHost}` : origin

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)

    if (!error) {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('id')
          .eq('id', user.id)
          .maybeSingle()

        // Project ini membuat profil otomatis lewat trigger handle_new_user dan belum memiliki halaman /onboarding;
        // jika profil belum ada, buat fallback profil lalu arahkan ke /feed.
        if (!profile) {
          const fallback = buildFallbackProfile(
            user.id,
            user.email,
            user.user_metadata as Record<string, unknown> | undefined
          )
          await supabase.from('profiles').insert(fallback)
        }

        return NextResponse.redirect(`${baseUrl}/feed`)
      }
    }
  }

  return NextResponse.redirect(
    `${baseUrl}/login?message=${encodeURIComponent('Gagal masuk dengan Google. Silakan coba lagi.')}`
  )
}
