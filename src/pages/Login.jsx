import { useState } from 'react'
import Logo from '../assets/ui/Logo.svg'
import eyeOpen from '../assets/ui/eye_open.svg'
import Google from '../assets/ui/google.svg'
import Kakao from '../assets/ui/kakao.svg'
import Naver from '../assets/ui/naver.svg'

function Login({ onLogin, onSocialLogin,  onSignup }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [pending, setPending] = useState(false)

    async function submit(event) {
      event.preventDefault()
      if (pending) return
      const nextErrors = {
        username: username.trim() ? '' : '아이디를 입력해 주세요.',
        password: password ? '' : '비밀번호를 입력해 주세요.',
      }
      setErrors(nextErrors)
      setMessage('')
      if (nextErrors.username || nextErrors.password) {
        event.currentTarget.elements.namedItem(nextErrors.username ? 'username' : 'password').focus()
        return
      }
      if (!onLogin) {
        setMessage('로그인 중입니다.')
        return
      }
      setPending(true)
      try {
        await onLogin({ username: username.trim(), password })
      } catch (error) {
        setMessage(error.response?.data?.message || '로그인에 실패했습니다. 아이디와 비밀번호를 확인해 주세요.')
      } finally {
        setPending(false)
      }
    }
    
    // 구글,네이버,카카오톡 로그인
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


    const inputClass = (error) => `peer h-20 w-full border-b-2 bg-transparent px-2 pt-9 pb-3 text-base text-[#333] outline-none transition-colors placeholder:text-transparent 
          ${error ? 'border-[#FF7777] focus:border-[#FF7777]' : 'border-[#D1D5DB] focus:border-[#FF6B00]'}`

    const labelClass = (error) => `absolute left-2 top-2 origin-left scale-90 cursor-text text-base transition-all duration-150 motion-reduce:transition-none peer-placeholder-shown:top-9 peer-placeholder-shown:scale-100 peer-focus:top-2 peer-focus:scale-90
          ${error ? 'text-[#EF7171]' : 'text-[#6B7280] peer-focus:text-[#FF6B00]'}`

    const socialClass = 'flex h-11 w-11 cursor-pointer items-center justify-center rounded-full transition-transform focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-400 disabled:cursor-wait disabled:opacity-50'

  return (
    <main className="flex min-h-dvh items-center justify-center bg-[#F6F6F6] px-4 py-6 sm:px-6 sm:py-10 text-[#454545]">
      <section aria-label="로그인" 
        className="w-full min-w-0 max-w-130 rounded-2xl sm:rounded-3xl border border-[#EAEAEA] bg-white px-5 pb-8 pt-7 shadow-[0_3px_3px_rgba(0,0,0,0.18)] sm:px-9 sm:pb-12 sm:pt-9"
      >
        <header className="text-center">
          <img src={Logo} alt="잇다" className="mx-auto h-20 w-25 object-contain sm:h-24 sm:w-30" />
          <h1 className="mt-1 text-sm font-normal">모든 반려동물을 따뜻한 품으로</h1>
        </header>

        <form noValidate onSubmit={submit} className="mt-5" aria-busy={pending}>
          <div className="min-h-22 sm:min-h-25">
            <div className="relative">
            <input 
                  id="userId" 
                  name="username" 
                  autoComplete="username" 
                  autoCapitalize="none" 
                  spellCheck={false} 
                  required 
                  placeholder=" " 
                  value={username} 
                  aria-invalid={Boolean(errors.username)} 
                  aria-describedby={errors.username ? 'username-error' : undefined}
                  onChange={(event) => { setUsername(event.target.value); setErrors((previous) => ({ ...previous, username: '' })); setMessage('') }} 
                  className={inputClass(errors.username)} 
              />
              <label htmlFor="userId" className={labelClass(errors.username)}>아이디</label>
            </div>
            {errors.username && <p id="username-error" className="mt-2 px-2 text-xs text-[#EF7171]">{errors.username}</p>}
          </div>
          <div className="min-h-22 sm:min-h-25">
            <div className="relative">
              <input 
                  id="password" 
                  name="password" 
                  type={showPassword ? 'text' : 'password'} 
                  autoComplete="current-password" 
                  required 
                  placeholder=" " 
                  value={password} 
                  aria-invalid={Boolean(errors.password)} aria-describedby={errors.password ? 'password-error' : undefined}
                  onChange={(event) => { setPassword(event.target.value);
                  setErrors((previous) => ({ ...previous, password: '' })); setMessage('') }}
                  className={`${inputClass(errors.password)} pr-14`} 
              />

              <label htmlFor="password" className={labelClass(errors.password)}>비밀번호</label>
              <button 
                type="button" 
                onClick={() => setShowPassword((previous) => !previous)} 
                aria-label={showPassword ? '비밀번호 숨기기' : '비밀번호 보기'} 
                aria-pressed={showPassword} 
                className="absolute right-0 top-7 flex h-11 w-11 cursor-pointer items-center justify-center rounded focus-visible:outline-2 focus-visible:outline-orange-500"
              >
                <img src={eyeOpen} alt="" className="h-6 w-6" />
                {showPassword && <span aria-hidden="true" className="absolute h-px w-7 -rotate-45 bg-[#969696]" />}
              </button>

            </div>
            {errors.password && <p id="password-error" className="mt-2 px-2 text-xs text-[#EF7171]">{errors.password}</p>}
          </div>
          <button 
            type="submit" 
            disabled={pending} 
            className="h-12 w-full sm:h-15 cursor-pointer rounded-lg bg-linear-to-r from-[#FBCD7F] to-[#F58342] text-sm font-medium text-white
             transition hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-400 disabled:cursor-wait disabled:opacity-60">
            {pending ? '로그인 중…' : '로그인'}
          </button>
          <div aria-live="polite" role="status">
            {message && <p className="mt-3 text-center text-xs leading-5 text-[#E47756]">{message}</p>}
          </div>
        </form>
        <p className="mt-5 text-center text-sm">간편 로그인</p>
        <div className="mx-auto mt-6 flex w-full max-w-85 items-center justify-between gap-4 px-2 sm:mt-7 sm:px-3">
          <button type="button" aria-label="Google로 로그인" disabled={pending} onClick={() => socialLogin('Google')} className={`${socialClass}bg-white`}>
            <img src={Google} alt="구글 이미지" className="mx-auto h-8 w-8 object-contain sm:h-10 sm:w-10" />
          </button>
          <button type="button" aria-label="카카오로 로그인" disabled={pending} onClick={() => socialLogin('카카오')} className={`${socialClass} bg-[#FEE500]`}>
            <img src={Kakao} alt="카카오 이미지" className="mx-auto h-8 w-8 object-contain sm:h-10 sm:w-10" />
          </button>
          <button type="button" aria-label="네이버로 로그인" disabled={pending} onClick={() => socialLogin('네이버')} className={`${socialClass}`}>
            <img src={Naver} alt="네이버 이미지" className="mx-auto h-8 w-8 object-contain sm:h-10 sm:w-10" />
          </button> 
        </div>
        <p className="mt-6 text-center text-xs leading-5 text-[#777]">아직 회원이 아니신가요?{' '}
          <button type="button" onClick={() => onSignup ? onSignup() : setMessage('회원가입 서비스 연결 준비 중입니다.')} className="cursor-pointer text-[#F58A48] hover:underline focus-visible:outline-2 focus-visible:outline-orange-400">
            회원가입
          </button>
        </p>
      </section>
    </main>
  )
}
export default Login
