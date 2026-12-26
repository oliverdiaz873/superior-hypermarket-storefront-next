'use client'

import { useTransition, useState, type FormEvent } from 'react'
import { Link, useRouter } from '@/i18n/routing'
import { useLocale, useTranslations } from 'next-intl'
import { registerAction } from '@/features/auth/actions'
import { useSession } from '@/features/auth/SessionContext'

export default function RegisterForm({ returnUrl }: { returnUrl: string }) {
  const t = useTranslations('auth')
  const locale = useLocale()
  const isEs = locale === 'es'
  const router = useRouter()
  const { refresh } = useSession()
  const [pending, startTransition] = useTransition()
  const [errorKey, setErrorKey] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [passwordConfirmation, setPasswordConfirmation] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setErrorKey(null)
    if (password !== passwordConfirmation) {
      setErrorKey('passwords_mismatch')
      return
    }
    startTransition(async () => {
      const res = await registerAction({
        name: name.trim(),
        email: email.trim(),
        password,
        passwordConfirmation,
      })
      if (res.ok) {
        await refresh()
        router.replace(returnUrl)
        router.refresh()
      } else {
        setErrorKey(res.errorKey)
      }
    })
  }

  const inputClass =
    'w-full rounded-[10px] border border-white/[0.102] bg-white/[0.03] hover:bg-white/[0.045] px-3.5 py-2.5 min-h-[44px] text-sm text-[#f5f5f5] placeholder:text-[#8c8c94] outline-none transition-colors focus-visible:border-[#ffcc00] focus-visible:ring-[3px] focus-visible:ring-[#ffcc00]/25'

  return (
    <div className="relative -mt-[60px] xl:-mt-[85px] pt-[60px] xl:pt-[85px] -mb-4 md:-mb-8 min-h-screen w-full bg-[#050608] text-[#f5f5f5] flex items-center justify-center px-4 pb-10 overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(255,255,255,0.035),transparent_55%),radial-gradient(circle_at_20%_80%,rgba(255,204,0,0.025),transparent_45%)]"
      />

      <section
        aria-labelledby="register-heading"
        className="relative my-4 w-full max-w-[416px] rounded-[16px] border border-white/[0.102] bg-black/75 backdrop-blur-xl p-6 sm:p-7 overflow-hidden before:content-[''] before:absolute before:inset-0 before:rounded-[inherit] before:pointer-events-none before:bg-[radial-gradient(circle_at_30%_30%,rgba(255,255,255,0.051),transparent_60%)]"
      >
        <div className="relative pb-[18px] mb-5 border-b border-white/[0.09]">
          <div className="flex items-center gap-3 mb-5">
            <img
              src="/assets/images/logo/logo.png"
              alt="Hipermercado Superior"
              width={40}
              height={40}
              className="w-10 h-10 rounded-[8px] border border-white/[0.09] bg-black object-contain shrink-0"
            />
            <span className="font-[family-name:var(--font-family-brand)] text-[15.5px] font-bold tracking-[0.5px] leading-tight text-[#f5f5f5]">
              Hipermercado Superior
            </span>
          </div>

          <h1
            id="register-heading"
            className="text-[21px] font-semibold leading-[1.15] tracking-[-0.03em] text-[#f5f5f5] mb-2"
          >
            {t('register.title')}
          </h1>
          <p className="text-[13.5px] leading-relaxed text-[#a3a3aa]">{t('register.subtitle')}</p>
        </div>

        {errorKey && (
          <div
            role="alert"
            className="relative mb-[18px] flex items-center gap-2.5 rounded-[10px] border border-red-500/45 bg-red-500/10 px-3 py-2.5 text-[13px] text-red-300"
          >
            <span>{t(`errors.${errorKey}`)}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="relative flex flex-col gap-4" noValidate>
          <label className="flex flex-col gap-[7px] text-[13px] font-medium text-[#d4d4d8]">
            <span>{t('register.name')}</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className={inputClass}
              autoComplete="name"
            />
          </label>

          <label className="flex flex-col gap-[7px] text-[13px] font-medium text-[#d4d4d8]">
            <span>{t('register.email')}</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className={inputClass}
              autoComplete="email"
            />
          </label>

          <label className="flex flex-col gap-[7px] text-[13px] font-medium text-[#d4d4d8]">
            <span>{t('register.password')}</span>
            <div className="relative flex items-center">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className={`${inputClass} pr-16`}
                autoComplete="new-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={
                  showPassword
                    ? isEs
                      ? 'Ocultar contraseña'
                      : 'Hide password'
                    : isEs
                      ? 'Mostrar contraseña'
                      : 'Show password'
                }
                aria-pressed={showPassword}
                className="absolute right-1 w-10 h-10 flex items-center justify-center rounded-md text-[#a3a3aa] transition-colors hover:text-[#ffcc00] focus-visible:text-[#ffcc00] focus-visible:outline-2 focus-visible:outline-[#ffcc00] focus-visible:outline-offset-1"
              >
                {showPassword ? (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49" />
                    <path d="M14.084 14.158a3 3 0 0 1-4.242-4.242" />
                    <path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143" />
                    <path d="m2 2 20 20" />
                  </svg>
                ) : (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>
          </label>

          <label className="flex flex-col gap-[7px] text-[13px] font-medium text-[#d4d4d8]">
            <span>{t('register.confirm')}</span>
            <div className="relative flex items-center">
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                value={passwordConfirmation}
                onChange={(e) => setPasswordConfirmation(e.target.value)}
                required
                className={`${inputClass} pr-16`}
                autoComplete="new-password"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                aria-label={
                  showConfirmPassword
                    ? isEs
                      ? 'Ocultar contraseña'
                      : 'Hide password'
                    : isEs
                      ? 'Mostrar contraseña'
                      : 'Show password'
                }
                aria-pressed={showConfirmPassword}
                className="absolute right-1 w-10 h-10 flex items-center justify-center rounded-md text-[#a3a3aa] transition-colors hover:text-[#ffcc00] focus-visible:text-[#ffcc00] focus-visible:outline-2 focus-visible:outline-[#ffcc00] focus-visible:outline-offset-1"
              >
                {showConfirmPassword ? (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49" />
                    <path d="M14.084 14.158a3 3 0 0 1-4.242-4.242" />
                    <path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143" />
                    <path d="m2 2 20 20" />
                  </svg>
                ) : (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>
          </label>

          <button
            type="submit"
            disabled={pending}
            className="mt-1 w-full min-h-[44px] rounded-[10px] bg-[#ffcc00] px-4 py-3 text-sm font-semibold text-[#050608] transition-colors hover:bg-[#ffd633] active:translate-y-px disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-[#ffcc00] focus-visible:outline-offset-[3px]"
          >
            {pending ? t('register.submitting') : t('register.submit')}
          </button>
        </form>

        <footer className="relative mt-5 pt-[18px] border-t border-white/[0.09] flex items-center justify-center gap-1.5 text-[13px] text-[#a3a3aa]">
          <span>{t('register.have_account')}</span>
          <Link
            href="/login"
            className="font-medium text-[#f5f5f5] transition-colors hover:text-[#ffcc00] focus-visible:outline-2 focus-visible:outline-[#ffcc00] focus-visible:outline-offset-2 rounded"
          >
            {t('register.go_login')}
          </Link>
        </footer>
      </section>
    </div>
  )
}
