import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { requestPasswordReset, resetPassword } from '../api/authApi'
import { useAuth } from '../auth/AuthContext'
import { tokenStore } from '../auth/tokenStore'
import Logo from '../assets/ui/Logo.svg'

const requestNotice = '가입된 이메일이라면 비밀번호 재설정 안내가 발송됩니다.'
const primaryClass = 'mt-3 flex min-h-11.5 w-full cursor-pointer items-center justify-center rounded-md bg-linear-to-r from-[#FFCD7D] to-[#FF7F35] px-4 py-2.5 text-sm font-medium text-white transition hover:brightness-95 motion-reduce:transition-none'
const textButtonClass = 'mx-auto mt-5 block cursor-pointer text-center text-xs text-[#858585] hover:text-[#F58235] hover:underline'
const descriptionClass = 'mb-5 text-center text-[13px] leading-[1.7] text-[#808080]'
const fieldErrorClass = 'min-h-6 px-2 pt-1 text-xs leading-[1.6] text-[#CE4747]'
const hintClass = 'mt-1 mb-4.5 text-center text-[11px] leading-[1.7] text-[#969696]'

function Field({ name, label, value, onChange, error, type = 'text', autoComplete, maxLength }) {
  return (
    <div>
      <div className="relative">
        <input id={name} name={name} type={type} value={value} onChange={onChange} placeholder=" " required
          autoComplete={autoComplete} maxLength={maxLength} autoCapitalize="none" spellCheck={false}
          aria-invalid={Boolean(error)} aria-describedby={error ? `${name}-error` : undefined}
          className={`peer h-17 w-full rounded-none border-b bg-transparent px-2 pt-7.5 pb-2.5 text-[15px] text-[#333] outline-none transition-colors duration-180 motion-reduce:transition-none ${error ? 'border-[#DF5656] focus:border-[#DF5656]' : 'border-[#D1D5DB] focus:border-[#FF861B]'}`} />
        <label htmlFor={name} className="pointer-events-none absolute top-1.25 left-2 cursor-text text-[15px] text-[#7B8190] transition-[top,color] duration-180 peer-placeholder-shown:top-8 peer-focus:top-1.25 peer-focus:text-[#FF861B] motion-reduce:transition-none">{label}</label>
      </div>
      <p id={`${name}-error`} className={fieldErrorClass}>{error}</p>
    </div>
  )
}

function errorMessage(error, requesting) {
  const status = error.response?.status
  if (status === 429) return '시도 횟수를 초과했습니다. 잠시 후 다시 시도해 주세요.'
  if (!status || status >= 500) return '일시적으로 이용할 수 없습니다. 잠시 후 다시 시도해 주세요.'
  if (status === 400) {
    const message = error.response?.data?.message
    return typeof message === 'string' && message.trim() ? message
      : requesting ? '이메일 주소를 확인해 주세요.' : '재설정 코드가 유효하지 않거나 만료되었습니다.'
  }
  return '요청을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.'
}

export default function ResetPassword() {
  const { logout } = useAuth()
  const [step, setStep] = useState('request')
  const [email, setEmail] = useState('')
  const [token, setToken] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [notice, setNotice] = useState('')
  const [pending, setPending] = useState(false)
  const [requestedAt, setRequestedAt] = useState(0)
  const [now, setNow] = useState(0)
  const pendingRef = useRef(false)
  const headingRef = useRef(null)

  useEffect(() => {
    headingRef.current?.focus()
  }, [step])

  useEffect(() => {
    if (!requestedAt) return
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [requestedAt])

  const resendSeconds = requestedAt ? Math.max(0, Math.ceil((requestedAt + 60_000 - now) / 1000)) : 0
  const remainingSeconds = Math.max(0, Math.ceil((requestedAt + 900_000 - now) / 1000))
  const remainingTime = `${Math.floor(remainingSeconds / 60)}:${String(remainingSeconds % 60).padStart(2, '0')}`

  function change(setter, name) {
    return (event) => {
      setter(event.target.value)
      setErrors((previous) => ({ ...previous, [name]: '' }))
      setMessage('')
    }
  }

  function validateCode() {
    if (/^[A-Za-z0-9_-]{8}$/.test(token)) return true
    setErrors({ token: '메일에 있는 영문·숫자·밑줄(_)·하이픈(-) 8자를 입력해 주세요.' })
    return false
  }

  async function requestMail(event) {
    event.preventDefault()
    if (pendingRef.current || resendSeconds > 0) return
    const address = email.trim()
    if (address.length > 255 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) {
      setErrors({ email: '올바른 이메일 주소를 입력해 주세요.' })
      event.currentTarget.elements.namedItem('reset-email')?.focus()
      return
    }
    pendingRef.current = true
    setPending(true)
    setMessage('')
    try {
      await requestPasswordReset(address)
      const time = Date.now()
      setRequestedAt(time)
      setNow(time)
      setEmail(address)
      setToken('')
      setNewPassword('')
      setConfirmPassword('')
      setErrors({})
      setNotice(requestNotice)
      setStep('code')
    } catch (error) {
      setMessage(errorMessage(error, true))
    } finally {
      pendingRef.current = false
      setPending(false)
    }
  }

  function continueWithCode(event) {
    event.preventDefault()
    if (!validateCode()) return
    setErrors({})
    setMessage('')
    setStep('password')
  }

  async function submitPassword(event) {
    event.preventDefault()
    if (pendingRef.current) return
    if (!validateCode()) {
      event.currentTarget.elements.namedItem('reset-password-token')?.focus()
      return
    }
    const nextErrors = {}
    if (/\s/u.test(newPassword) || newPassword.length < 8 || newPassword.length > 72) {
      nextErrors.newPassword = '공백 없이 8~72자로 입력해 주세요.'
    } else if (new TextEncoder().encode(newPassword).length > 72) {
      nextErrors.newPassword = '비밀번호는 UTF-8 기준 72바이트 이하여야 합니다.'
    }
    if (newPassword !== confirmPassword) nextErrors.confirmPassword = '비밀번호가 일치하지 않습니다.'
    setErrors(nextErrors)
    setMessage('')
    if (Object.keys(nextErrors).length) {
      event.currentTarget.elements.namedItem(Object.keys(nextErrors)[0])?.focus()
      return
    }
    pendingRef.current = true
    setPending(true)
    try {
      await resetPassword({ token, newPassword })
      // 재설정 완료 후 현재 프런트의 로그인 정보만 정리합니다.
      tokenStore.clear()
      logout()
      setToken('')
      setNewPassword('')
      setConfirmPassword('')
      setEmail('')
      setNotice('')
      setRequestedAt(0)
      setStep('complete')
    } catch (error) {
      setMessage(errorMessage(error, false))
    } finally {
      pendingRef.current = false
      setPending(false)
    }
  }

  function goTo(nextStep) {
    setErrors({})
    setMessage('')
    setNewPassword('')
    setConfirmPassword('')
    if (nextStep === 'request') {
      setNotice('')
      setToken('')
    }
    setStep(nextStep)
  }

  return (
    <div className="grid min-h-dvh place-items-center bg-[#F6F6F6] px-4.5 py-8 text-[#454545] sm:px-6 sm:py-14 [&_fieldset]:min-w-0 [&_button:disabled]:cursor-not-allowed [&_button:disabled]:opacity-50 [&_button:focus-visible]:outline-2 [&_button:focus-visible]:outline-offset-4 [&_button:focus-visible]:outline-[#FF981C] [&_a:focus-visible]:outline-2 [&_a:focus-visible]:outline-offset-4 [&_a:focus-visible]:outline-[#FF981C]">
      <div className="w-full max-w-160">
        <Link to="/login" className="mx-auto mb-6.5 block w-22 rounded-lg" aria-label="잇다 로그인으로 이동"><img src={Logo} alt="잇다" className="h-14.5 w-full object-contain" /></Link>
        <section className="min-h-80 rounded-[14px] border border-[#EAEAEA] bg-white px-5.5 pt-7.5 pb-6.5 shadow-[0_2px_2px_#00000020] sm:px-8 sm:pt-9 sm:pb-7.5" aria-labelledby="reset-heading">
          <h1 id="reset-heading" ref={headingRef} tabIndex={-1} className="mb-5 text-center text-[19px] font-semibold outline-none sm:text-xl">{step === 'password' ? '비밀번호 변경' : step === 'complete' ? '비밀번호 변경 완료' : '계정찾기'}</h1>
          {step === 'complete' ? (
            <div className="mx-auto max-w-88 text-center">
              <span className="mx-auto mt-6 grid size-12 place-items-center rounded-full bg-[#FFF3E4] text-[25px] text-[#FF8C22]" aria-hidden="true">✓</span>
              <p className="mt-4.5 mb-6.5 text-sm leading-[1.9] text-[#777]">비밀번호가 재설정되었습니다.<br />새 비밀번호로 로그인해 주세요.</p>
              <Link to="/login" replace className={primaryClass}>로그인하러 가기</Link>
            </div>
          ) : (
            <div className="mx-auto max-w-88">
              {step === 'request' ? (
                <form onSubmit={requestMail} noValidate aria-busy={pending}>
                  <p className={descriptionClass}>가입하신 이메일 주소를 입력해 주세요.</p>
                  <fieldset disabled={pending}>
                    <legend className="sr-only">재설정 메일 요청</legend>
                    <Field name="reset-email" label="이메일 주소" type="email" autoComplete="email" maxLength={255} value={email} onChange={change(setEmail, 'email')} error={errors.email} />
                    <button className={primaryClass} disabled={pending || resendSeconds > 0}>{pending ? '요청 중…' : resendSeconds > 0 ? `${resendSeconds}초 후 다시 요청` : '재설정 안내 메일 받기'}</button>
                    <button type="button" className={textButtonClass} onClick={() => goTo('code')}>이미 코드를 받으셨나요?</button>
                  </fieldset>
                </form>
              ) : step === 'code' ? (
                <>
                  <form onSubmit={continueWithCode} noValidate>
                    <p className={descriptionClass}>이메일로 받은 8자 코드를 입력해 주세요.</p>
                    <label className="sr-only" htmlFor="reset-token">8자 재설정 코드</label>
                    <input id="reset-token" name="token" className={`block h-16 w-full rounded-none border-b bg-transparent py-3 pl-[.5em] text-center font-mono text-[clamp(21px,4.5vw,28px)] tracking-[.5em] text-[#333] outline-none transition-colors duration-180 motion-reduce:transition-none ${errors.token ? 'border-[#DF5656] focus:border-[#DF5656]' : 'border-[#D1D5DB] focus:border-[#FF861B]'}`} value={token} onChange={change(setToken, 'token')}
                      autoComplete="one-time-code" autoCapitalize="none" spellCheck={false} maxLength={8} required
                      aria-invalid={Boolean(errors.token)} aria-describedby="reset-token-error reset-code-hint" disabled={pending} />
                    <p id="reset-token-error" className={fieldErrorClass}>{errors.token}</p>
                    <p id="reset-code-hint" className={hintClass}>대소문자를 구분해요. 코드는 비밀번호 저장 시 확인합니다.</p>
                    <button className={primaryClass} disabled={pending}>다음</button>
                  </form>
                  <form onSubmit={requestMail} noValidate aria-busy={pending}>
                    <div className="mt-5 flex flex-wrap justify-center gap-x-6 gap-y-3">
                      <button type="submit" className="cursor-pointer text-xs text-[#8A8A8A] hover:text-[#F58235] hover:underline" disabled={pending || resendSeconds > 0 || !email}>{pending ? '요청 중…' : resendSeconds > 0 ? `재발송 (${resendSeconds}초)` : '코드 재발송'}</button>
                      <button type="button" className="cursor-pointer text-xs text-[#8A8A8A] hover:text-[#F58235] hover:underline" disabled={pending} onClick={() => goTo('request')}>이메일 다시 입력</button>
                    </div>
                  </form>
                </>
              ) : (
                <form onSubmit={submitPassword} noValidate aria-busy={pending}>
                  <p className={descriptionClass}>새로 사용할 비밀번호를 입력해 주세요.</p>
                  <fieldset disabled={pending}>
                    <legend className="sr-only">새 비밀번호 설정</legend>
                    <Field name="reset-password-token" label="재설정 코드" autoComplete="one-time-code" maxLength={8} value={token} onChange={change(setToken, 'token')} error={errors.token} />
                    <Field name="newPassword" label="새 비밀번호" type="password" autoComplete="new-password" maxLength={72} value={newPassword} onChange={change(setNewPassword, 'newPassword')} error={errors.newPassword} />
                    <Field name="confirmPassword" label="비밀번호 확인" type="password" autoComplete="new-password" maxLength={72} value={confirmPassword} onChange={change(setConfirmPassword, 'confirmPassword')} error={errors.confirmPassword} />
                    <p className="mb-2 pl-2 text-[11px] leading-[1.7] text-[#969696]">공백 없이 8~72자 · UTF-8 기준 72바이트 이하</p>
                    <button className={primaryClass} disabled={pending}>{pending ? '변경 중…' : '비밀번호 변경하기'}</button>
                    <button type="button" className={textButtonClass} onClick={() => goTo('code')}>코드 재발송 / 이메일 수정</button>
                  </fieldset>
                </form>
              )}
              {requestedAt > 0 && <p className="mt-4.5 text-center text-[11px] text-[#999]">{remainingSeconds > 0 ? `코드 유효 시간 안내 ${remainingTime}` : '코드가 만료되었을 수 있어요. 재발송을 요청해 주세요.'}</p>}
              <p className="mt-3 text-center text-xs leading-[1.7] text-[#888] empty:hidden" role="status">{notice}</p>
              <p className="mt-2.5 text-center text-xs leading-[1.7] text-[#CE4747] empty:hidden" role="alert">{message}</p>
            </div>
          )}
        </section>
        {step !== 'complete' && <Link to="/login" className={textButtonClass}>로그인으로 돌아가기</Link>}
      </div>
    </div>
  )
}
