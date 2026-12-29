'use client'

import { useState, useTransition } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { GoogleButton } from '@/components/auth/google-button'
import { login, signup } from '@/app/(auth)/login/actions'
import { loginSchema } from '@/lib/validations/auth-schema'

type FieldErrors = {
  email?: string
  password?: string
}

export function LoginForm({ message }: { message?: string }) {
  const [showPassword, setShowPassword] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [oauthError, setOauthError] = useState('')
  const [pendingAction, setPendingAction] = useState<'login' | 'signup' | null>(null)
  const [isPending, startTransition] = useTransition()

  const decodedMessage = message ? decodeURIComponent(message) : ''
  const bannerMessage = oauthError || decodedMessage
  const isConfirmationMessage =
    !oauthError && decodedMessage.includes('Cek email kamu untuk konfirmasi pendaftaran')

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null
    const action = submitter?.dataset?.action === 'signup' ? 'signup' : 'login'

    const formData = new FormData(event.currentTarget)
    const email = String(formData.get('email') ?? '')
    const password = String(formData.get('password') ?? '')

    const parsed = loginSchema.safeParse({ email, password })
    if (!parsed.success) {
      const nextErrors: FieldErrors = {}
      for (const issue of parsed.error.issues) {
        const key = issue.path[0]
        if ((key === 'email' || key === 'password') && !nextErrors[key]) {
          nextErrors[key] = issue.message
        }
      }
      setFieldErrors(nextErrors)
      return
    }

    setFieldErrors({})
    setOauthError('')
    setPendingAction(action)

    startTransition(async () => {
      if (action === 'signup') {
        await signup(formData)
      } else {
        await login(formData)
      }
    })
  }

  return (
    <div
      className="w-full max-w-[420px] rounded-[var(--radius-xl)] border border-[var(--color-border)] bg-[var(--color-surface)] p-8"
      style={{
        boxShadow: '0 10px 30px -10px rgba(28, 27, 24, 0.08)',
      }}
    >
      {/* 1. Judul dan subjudul yang sudah ada, rata tengah */}
      <div className="mb-7 text-center">
        <h1
          className="text-3xl font-bold tracking-tight text-[var(--color-primary)]"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Lensa
        </h1>
        <p className="mt-1.5 text-sm text-[var(--color-text-muted)]">
          Komunitas fotografi film — masuk atau daftar
        </p>
      </div>

      {/* Pesan Error / Info */}
      {bannerMessage && (
        <div
          className="mb-5 rounded-[var(--radius-md)] border px-3.5 py-2.5 text-sm"
          style={{
            backgroundColor: 'var(--color-primary-soft)',
            color: isConfirmationMessage ? 'var(--color-primary)' : 'var(--color-danger)',
            borderColor: isConfirmationMessage ? 'var(--color-primary)' : 'var(--color-danger)',
          }}
        >
          {bannerMessage}
        </div>
      )}

      {/* 2-5. Form Email, Password, Tombol Masuk & Daftar akun baru */}
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          label="Email"
          placeholder="kamu@email.com"
          required
          error={fieldErrors.email}
          onChange={() => {
            if (fieldErrors.email) {
              setFieldErrors((prev) => ({ ...prev, email: undefined }))
            }
          }}
        />

        <Input
          id="password"
          name="password"
          type={showPassword ? 'text' : 'password'}
          autoComplete="current-password"
          label="Password"
          placeholder="••••••••"
          required
          error={fieldErrors.password}
          onChange={() => {
            if (fieldErrors.password) {
              setFieldErrors((prev) => ({ ...prev, password: undefined }))
            }
          }}
          rightElement={
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
              className="absolute inset-y-0 right-0 flex items-center pr-3 text-[var(--color-text-muted)] transition-colors hover:text-[var(--color-text-main)]"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          }
        />

        <div className="flex flex-col gap-3 pt-2">
          <Button
            type="submit"
            data-action="login"
            variant="primary"
            isLoading={isPending && pendingAction === 'login'}
            disabled={isPending}
            className="w-full rounded-[var(--radius-md)] py-2.5 text-sm font-semibold"
          >
            Masuk
          </Button>
          <Button
            type="submit"
            data-action="signup"
            variant="secondary"
            isLoading={isPending && pendingAction === 'signup'}
            disabled={isPending}
            className="w-full rounded-[var(--radius-md)] py-2.5 text-sm font-medium"
          >
            Daftar akun baru
          </Button>
        </div>
      </form>

      {/* 6. Pemisah garis dengan tulisan "atau" */}
      <div className="my-5 flex items-center" role="separator">
        <div className="h-px flex-1 bg-[var(--color-border)]" />
        <span className="px-3 text-xs text-[var(--color-text-muted)]">atau</span>
        <div className="h-px flex-1 bg-[var(--color-border)]" />
      </div>

      {/* 7. Tombol GoogleButton selebar kartu */}
      <GoogleButton disabled={isPending} onError={setOauthError} />

      {/* 8. Teks dan tautan yang sudah ada, rata tengah */}
      <p className="mt-6 text-center text-xs leading-relaxed text-[var(--color-text-muted)]">
        Dengan masuk, kamu menyetujui{' '}
        <a href="#" className="font-medium text-[var(--color-primary)] hover:underline">
          Syarat &amp; Ketentuan
        </a>{' '}
        kami.
      </p>
    </div>
  )
}
