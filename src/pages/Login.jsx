import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Logo from '../assets/ui/Logo.svg'
import eyeOpen from '../assets/ui/eye_open.svg'

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-8 w-8 sm:h-9 sm:w-9" aria-hidden="true">
      <path fill="#4285F4" d="M21.6 12.23c0-.71-.06-1.39-.18-2.05H12v3.88h5.38a4.6 4.6 0 0 1-2 3.02v2.51h3.24c1.9-1.75 2.98-4.33 2.98-7.36Z" />
      <path fill="#34A853" d="M12 22c2.7 0 4.96-.9 6.62-2.41l-3.24-2.51c-.9.6-2.05.97-3.38.97-2.6 0-4.8-1.76-5.59-4.12H3.07v2.59A10 10 0 0 0 12 22Z" />
      <path fill="#FBBC05" d="M6.41 13.93a6 6 0 0 1 0-3.86V7.48H3.07a10 10 0 0 0 0 9.04l3.34-2.59Z" />
      <path fill="#EA4335" d="M12 5.95c1.47 0 2.79.51 3.82 1.5l2.87-2.87A9.6 9.6 0 0 0 12 2a10 10 0 0 0-8.93 5.48l3.34 2.59A5.99 5.99 0 0 1 12 5.95Z" />
    </svg>
  )
}

function Login({ onLogin, onSocialLogin, onSignup }) {
  const navigate = useNavigate()
  const [id, setId] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [pending, setPending] = useState(false)

  async function submit(event) {
    event.preventDefault()
    if (pending) return
    const nextErrors = {
      id: id.trim() ? '' : '아이디를 입력해 주세요.',
      password: password ? '' : '비밀번호를 입력해 주세요.',
    }
    setErrors(nextErrors)
    setMessage('')
    if (nextErrors.id || nextErrors.password) {
      event.currentTarget.elements.namedItem(nextErrors.id ? 'id' : 'password').focus()
      return
    }
    if (!onLogin) {
      setMessage('로그인 서비스 연결 준비 중입니다.')
      return
    }
    setPending(true)
    try {
      await onLogin({ id: id.trim(), password })
    } catch {
      setMessage('로그인에 실패했습니다. 아이디와 비밀번호를 확인해 주세요.')
    } finally {
      setPending(false)
    }
  }

  async function socialLogin(provider) {
    if (pending) return
    setMessage('')
    if (!onSocialLogin) {
      setMessage(`${provider} 로그인 서비스 연결 준비 중입니다.`)
      return
    }
    setPending(true)
    try {
      await onSocialLogin(provider)
    } catch {
      setMessage('소셜 로그인에 실패했습니다. 다시 시도해 주세요.')
    } finally {
      setPending(false)
    }
  }

  const inputClass = (error) => `peer w-full border-b bg-transparent px-3 py-5 text-base text-[#333] outline-none ${error ? 'border-[#FF7777]' : 'border-gray-300'}`
  const labelClass = (error) => `absolute left-3 top-7 cursor-text text-base transition-all duration-300 peer-focus:top-0 peer-focus:text-sm peer-not-placeholder-shown:top-0 peer-not-placeholder-shown:text-sm ${error ? 'text-[#EF7171] peer-focus:text-[#EF7171]' : 'text-gray-500 peer-focus:text-orange-500'}`
  const underlineClass = (error) => `pointer-events-none absolute bottom-0 left-1/2 h-0.5 w-full -translate-x-1/2 scale-x-0 transition-transform duration-300 ease-out peer-focus:scale-x-100 ${error ? 'bg-[#FF7777]' : 'bg-orange-500'}`
  const socialClass = 'flex h-14 w-14 shrink-0 sm:h-16 sm:w-16 cursor-pointer items-center justify-center rounded-full transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-400 disabled:cursor-wait disabled:opacity-50'

  return (
    <main className="flex min-h-dvh items-center justify-center bg-[#F6F6F6] px-4 py-6 sm:px-6 sm:py-10 text-[#454545]">
      <section aria-label="로그인" className="w-full min-w-0 max-w-120 rounded-2xl sm:rounded-3xl border border-[#EAEAEA] bg-white px-5 pb-8 pt-7 shadow-[0_3px_3px_rgba(0,0,0,0.18)] sm:px-8 sm:pb-9 sm:pt-7">
        <header className="text-center">
          <img src={Logo} alt="잇다" className="mx-auto h-18 w-22.5 object-contain sm:h-20 sm:w-25" />
          <h1 className="mt-1 text-sm font-normal">모든 반려동물을 따뜻한 품으로</h1>
        </header>

        <form noValidate onSubmit={submit} className="mt-5" aria-busy={pending}>
          <div className="min-h-22 sm:min-h-23">
            <div className="relative">
            <input id="userId" name="id" autoComplete="username" autoCapitalize="none" spellCheck={false} required placeholder=" " value={id} aria-invalid={Boolean(errors.id)} aria-describedby={errors.id ? 'id-error' : undefined}
              onChange={(event) => { setId(event.target.value); setErrors((previous) => ({ ...previous, id: '' })); setMessage('') }} className={inputClass(errors.id)} />
              <label htmlFor="userId" className={labelClass(errors.id)}>아이디</label>
              <span aria-hidden="true" className={underlineClass(errors.id)} />
            </div>
            {errors.id && <p id="id-error" className="mt-2 px-2 text-xs text-[#EF7171]">{errors.id}</p>}
          </div>
          <div className="min-h-22 sm:min-h-23">
            <div className="relative">
              <input id="password" name="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" required placeholder=" " value={password} aria-invalid={Boolean(errors.password)} aria-describedby={errors.password ? 'password-error' : undefined}
                onChange={(event) => { setPassword(event.target.value); setErrors((previous) => ({ ...previous, password: '' })); setMessage('') }} className={`${inputClass(errors.password)} pr-14`} />
              <label htmlFor="password" className={labelClass(errors.password)}>비밀번호</label>
              <span aria-hidden="true" className={underlineClass(errors.password)} />
              <button type="button" onClick={() => setShowPassword((previous) => !previous)} aria-label={showPassword ? '비밀번호 숨기기' : '비밀번호 보기'} aria-pressed={showPassword} className="absolute right-0 top-1/2 -translate-y-1/2 flex h-11 w-11 cursor-pointer items-center justify-center rounded focus-visible:outline-2 focus-visible:outline-orange-400">
                <img src={eyeOpen} alt="" className="h-6 w-6" />
                {showPassword && <span aria-hidden="true" className="absolute h-px w-7 -rotate-45 bg-[#969696]" />}
              </button>
            </div>
            {errors.password && <p id="password-error" className="mt-2 px-2 text-xs text-[#EF7171]">{errors.password}</p>}
          </div>
          <button type="submit" disabled={pending} className="h-12 w-full sm:h-13 cursor-pointer rounded-lg bg-linear-to-r from-[#FBCD7F] to-[#F58342] text-sm font-medium text-white transition hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-400 disabled:cursor-wait disabled:opacity-60">
            {pending ? '로그인 중…' : '로그인'}
          </button>
          <div aria-live="polite" role="status">
            {message && <p className="mt-3 text-center text-xs leading-5 text-[#E47756]">{message}</p>}
          </div>
        </form>

        <p className="mt-5 text-center text-sm">간편 로그인</p>
        <div className="mx-auto mt-6 flex w-full max-w-85 items-center justify-between gap-3 px-2 sm:mt-7 sm:gap-4 sm:px-3">
          <button type="button" aria-label="Google로 로그인" disabled={pending} onClick={() => socialLogin('Google')} className={`${socialClass} border border-[#F0F0F0] bg-white`}><GoogleIcon /></button>
          <button type="button" aria-label="카카오로 로그인" disabled={pending} onClick={() => socialLogin('카카오')} className={`${socialClass} bg-[#FEE500]`}>
            <svg viewBox="0 0 32 32" className="h-10 w-10 sm:h-12 sm:w-12" aria-hidden="true"><path fill="#191919" d="M16 6C9.4 6 4 10 4 15c0 3.2 2.2 6 5.6 7.6L8.5 27l5-3.1c.8.1 1.6.2 2.5.2 6.6 0 12-4.1 12-9.1S22.6 6 16 6Z" /><text x="16" y="17.5" textAnchor="middle" fill="#FEE500" fontSize="6.5" fontWeight="800">TALK</text></svg>
          </button>
          <button type="button" aria-label="네이버로 로그인" disabled={pending} onClick={() => socialLogin('네이버')} className={`${socialClass} bg-[#F5FBF6]`}>
            <svg viewBox="0 0 24 24" className="h-8 w-8 sm:h-9 sm:w-9" aria-hidden="true"><path fill="#03C75A" d="M3 3h6l6 9V3h6v18h-6l-6-9v9H3Z" /></svg>
          </button>
        </div>
        <p className="mt-6 text-center text-xs leading-5 text-[#777]">아직 회원이 아니신가요?{' '}
          <button type="button" onClick={() => onSignup ? onSignup() : navigate('/signup')} className="cursor-pointer text-[#F58A48] hover:underline focus-visible:outline-2 focus-visible:outline-orange-400">회원가입</button>
        </p>
      </section>
    </main>
  )
}

export default Login
