import { LoginForm } from '@/components/auth/login-form'

type SearchParams = Promise<{ message?: string }>

export default async function LoginPage({
  searchParams,
}: {
  searchParams: SearchParams
}) {
  const { message } = await searchParams

  return (
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-x-hidden bg-[var(--color-bg)] px-4 py-8">
      <div className="login-grid-bg pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="relative z-10 flex w-full justify-center">
        <LoginForm message={message} />
      </div>
    </div>
  )
}
