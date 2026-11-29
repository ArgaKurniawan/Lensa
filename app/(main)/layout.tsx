import { Sidebar } from '@/components/layout/sidebar'
import { MobileNav } from '@/components/layout/mobile-nav'
import { createClient } from '@/lib/supabase/server'

export default async function MainLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  let currentUserProfile: {
    username: string
    display_name: string
    avatar_url: string | null
  } | null = null

  if (user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('username, display_name, avatar_url')
      .eq('id', user.id)
      .maybeSingle()

    if (profile) {
      currentUserProfile = profile
    }
  }

  return (
    <div className="flex min-h-screen bg-[var(--color-bg)] text-[var(--color-text-main)]">
      {/* Sidebar kiri — sticky top-0 dengan tinggi penuh */}
      <Sidebar
        currentUser={currentUserProfile}
        currentUserUsername={currentUserProfile?.username}
      />

      {/* Area konten utama — w-full flex justify-center agar konten rapi berada di tengah sisa layar desktop */}
      <main className="flex-1 min-w-0 w-full flex justify-center">
        <div className="w-full max-w-5xl px-4 py-6 md:py-8 pb-24 md:pb-8">
          {children}
        </div>
      </main>

      {/* Mobile Navigation bar — khusus layar kecil */}
      <MobileNav />
    </div>
  )
}
