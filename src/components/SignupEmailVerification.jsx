import { useEffect, useRef, useState } from 'react'

const focus = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-400'

function getErrorMessage(error) {
  if (error.response?.status === 429) return '요청이 많습니다. 잠시 후 다시 시도해 주세요.'
  if (!error.response || error.response.status >= 500) return '인증 서비스를 이용할 수 없습니다. 잠시 후 다시 시도해 주세요.'
  const message = error.response.data?.message
  return typeof message === 'string' && message.trim() ? message : '인증번호를 확인한 뒤 다시 시도해 주세요.'
}

// 이메일이 바뀌면 부모의 key가 바뀌어 코드·타이머·진행 중 요청 상태를 새로 시작합니다.
export default function SignupEmailVerification({ email, onRequestCode, onVerifyCode, onVerified, verified, disabled, error }) {
  const [code, setCode] = useState('')
  const [sent, setSent] = useState(false)
  const [pending, setPending] = useState('')
  const [feedback, setFeedback] = useState('')
  const [notice, setNotice] = useState('')
  const [resendAt, setResendAt] = useState(0)
  const [now, setNow] = useState(0)
  const active = useRef(false)
  const busy = useRef(false)
  const codeInput = useRef(null)

  useEffect(() => {
    active.current = true
    return () => { active.current = false }
  }, [])

  useEffect(() => {
    if (!resendAt) return
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [resendAt])

  useEffect(() => {
    if (sent && !pending && !verified) codeInput.current?.focus()
  }, [sent, pending, verified])

  const remaining = resendAt ? Math.max(0, Math.ceil((resendAt - now) / 1000)) : 0

  async function requestCode() {
    if (busy.current || remaining > 0 || verified || disabled) return
    setFeedback('')
    if (!onRequestCode) {
      setFeedback('이메일 인증 API 연결 준비 중입니다. 아직 메일이 발송되지 않았습니다.')
      return
    }
    busy.current = true
    setPending('request')
    try {
      await onRequestCode({ email })
      if (!active.current) return
      const time = Date.now()
      setNow(time)
      setResendAt(time + 60_000)
      setSent(true)
      setCode('')
      setNotice('이메일로 받은 인증번호를 입력해 주세요.')
    } catch (error) {
      if (active.current) setFeedback(getErrorMessage(error))
    } finally {
      busy.current = false
      if (active.current) setPending('')
    }
  }

  async function verifyCode() {
    if (busy.current || verified || disabled) return
    setFeedback('')
    if (!/^[A-Za-z0-9_-]{8}$/.test(code)) {
      setFeedback('메일에 있는 8자 인증번호를 입력해 주세요.')
      codeInput.current?.focus()
      return
    }
    if (!onVerifyCode) {
      setFeedback('이메일 인증 확인 API 연결 준비 중입니다.')
      return
    }
    busy.current = true
    setPending('verify')
    try {
      // 연결 함수는 서버가 인증을 거절하면 반드시 오류로 처리해야 합니다.
      const verificationToken = await onVerifyCode({ email, code })
      if (!active.current) return
      if (typeof verificationToken !== 'string' || !verificationToken.trim()) {
        setFeedback('인증 응답에 verificationToken이 없습니다. 다시 시도해 주세요.')
        return
      }
      setCode('')
      setNotice('이메일 인증이 완료되었습니다.')
      onVerified(email, verificationToken)
    } catch (error) {
      if (active.current) setFeedback(getErrorMessage(error))
    } finally {
      busy.current = false
      if (active.current) setPending('')
    }
  }

  return (
    <div className="mb-3" aria-busy={Boolean(pending)}>
      <div className="flex items-end gap-2">
        <div className="relative min-w-0 flex-1">
          <input id="signup-email-code" name="verificationCode" ref={codeInput} value={code}
            onChange={(event) => { setCode(event.target.value.slice(0, 8)); setFeedback('') }}
            onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); verifyCode() } }}
            placeholder=" " autoComplete="one-time-code" maxLength={8} pattern="[A-Za-z0-9_-]{8}" autoCapitalize="none" spellCheck={false}
            disabled={disabled || Boolean(pending) || verified} aria-invalid={Boolean(feedback || error)} aria-describedby="signup-email-code-feedback signup-email-code-notice"
            className={`peer h-13 w-full rounded-none border-b bg-transparent px-2 pt-5 pb-2 text-sm tracking-[.2em] text-[#454545] outline-none transition-colors disabled:cursor-not-allowed disabled:text-gray-400 ${feedback || error ? 'border-red-400' : verified ? 'border-emerald-500' : 'border-gray-300 focus:border-orange-500'}`} />
          <label htmlFor="signup-email-code" className={`pointer-events-none absolute top-0 left-2 text-xs transition-[top,color] duration-200 peer-placeholder-shown:top-5 peer-focus:top-0 motion-reduce:transition-none ${verified ? 'text-emerald-600' : 'text-gray-500 peer-focus:text-orange-500'}`}>{verified ? '인증 완료' : '코드 8자리'}</label>
        </div>
        <button type="button" name="requestEmailCode" onClick={requestCode} disabled={disabled || Boolean(pending) || remaining > 0 || verified}
          className={`mb-1 min-h-8 min-w-15 cursor-pointer rounded-lg bg-[#FFF0DE] px-2.5 text-xs font-medium text-[#C66A13] hover:bg-[#FFE3BD] disabled:cursor-not-allowed disabled:opacity-50 ${focus}`}>
          {pending === 'request' ? '전송 중…' : remaining > 0 ? `${remaining}초` : sent ? '재전송' : '인증요청'}
        </button>
        <button type="button" onClick={verifyCode} disabled={disabled || Boolean(pending) || verified || code.length !== 8}
          className={`mb-1 min-h-8 min-w-13 cursor-pointer rounded-lg bg-[#FF9015] px-3 text-xs font-medium text-white hover:bg-[#F58342] disabled:cursor-not-allowed disabled:opacity-50 ${focus}`}>
          {pending === 'verify' ? '확인 중…' : verified ? '완료' : '확인'}
        </button>
      </div>
      <p id="signup-email-code-feedback" role="alert" className="mt-1 px-2 text-xs leading-5 text-red-400 empty:hidden">{feedback || error}</p>
      <p id="signup-email-code-notice" role="status" className={`mt-1 px-2 text-xs leading-5 empty:hidden ${verified ? 'text-emerald-600' : 'text-gray-500'}`}>{notice}</p>
    </div>
  )
}
