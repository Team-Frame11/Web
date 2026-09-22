import { useState } from 'react'
import { Link } from 'react-router-dom'
import Logo from '../assets/ui/Logo.svg'
import eyeOpen from '../assets/ui/eye_open.svg'

const gradient = 'bg-linear-to-r from-[#FBCD7F] to-[#F58342]'
const focus = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-400'

function Field({ name, label, value, onChange, error, type = 'text', children, autoComplete, trailing = false, disabled = false }) {
  return (
    <div>
      <div className="relative">
        <input id={name} name={name} disabled={disabled} type={type} value={value} onChange={onChange} placeholder=" " autoComplete={autoComplete} required aria-invalid={Boolean(error)} aria-describedby={error ? `${name}-error` : undefined}
          className={`peer w-full border-b bg-transparent px-2 pb-3 pt-6 text-base outline-none ${trailing ? 'pr-28' : name === 'password' ? 'pr-12' : ''} ${error ? 'border-red-400' : 'border-gray-300'}`} />
        <label htmlFor={name} className={`absolute left-2 top-6 max-w-full cursor-text text-xs sm:text-sm transition-all duration-300 peer-focus:top-0 peer-focus:text-xs peer-not-placeholder-shown:top-0 peer-not-placeholder-shown:text-xs ${error ? 'text-red-400' : 'text-gray-500 peer-focus:text-orange-500'}`}>
          {label}
        </label>
        <span aria-hidden="true" className={`pointer-events-none absolute bottom-0 left-1/2 h-0.5 w-full -translate-x-1/2 scale-x-0 transition-transform duration-300 peer-focus:scale-x-100 ${error ? 'bg-red-400' : 'bg-orange-500'}`} />
        {children}
      </div>
      <p id={`${name}-error`} className="min-h-6 px-2 pt-1 text-xs text-red-400">{error}</p>
    </div>
  )
}

export default function Signup({ onSignup, onCheckId }) {
  const [form, setForm] = useState({ name: '', gender: '', id: '', password: '', email: '', domain: 'gmail.com', year: '', month: '', day: '' })
  const [errors, setErrors] = useState({})
  const [showPassword, setShowPassword] = useState(false)
  const [customDomain, setCustomDomain] = useState(false)
  const [checkedId, setCheckedId] = useState('')
  const [idStatus, setIdStatus] = useState('')
  const [pending, setPending] = useState(false)
  const [checking, setChecking] = useState(false)
  const [message, setMessage] = useState('')
  const currentYear = new Date().getFullYear()
  const days = form.year && form.month ? new Date(Number(form.year), Number(form.month), 0).getDate() : 31

  function change(event) {
    const { name, value } = event.target
    setForm((previous) => ({ ...previous, [name]: value, ...(['year', 'month'].includes(name) ? { day: '' } : {}) }))
    setErrors((previous) => ({ ...previous, [name]: '', ...(name === 'domain' ? { email: '' } : {}), ...(['year', 'month', 'day'].includes(name) ? { birth: '' } : {}) }))
    setMessage('')
    if (name === 'id') { setCheckedId(''); setIdStatus('') }
  }

  async function checkId() {
    if (checking) return
    if (!/^[a-zA-Z0-9]{3,20}$/.test(form.id)) {
      setErrors((previous) => ({ ...previous, id: '영문, 숫자 3~20자로 입력해 주세요.' }))
      return
    }
    if (!onCheckId) { setIdStatus('중복 확인 서비스 연결 준비 중입니다.'); return }
    const candidate = form.id
    setChecking(true)
    setIdStatus('')
    try {
      const available = await onCheckId(candidate)
      setCheckedId(available === true ? candidate : '')
      setIdStatus(available === true ? '사용 가능한 아이디입니다.' : '이미 사용 중인 아이디입니다.')
    } catch { setIdStatus('중복 확인에 실패했습니다. 다시 시도해 주세요.') }
    finally { setChecking(false) }
  }

  async function submit(event) {
    event.preventDefault()
    if (pending || checking) return
    const next = {}
    if (form.name.trim().length < 2 || form.name.trim().length > 20) next.name = '이름을 2~20자로 입력해 주세요.'
    if (!form.gender) next.gender = '성별을 선택해 주세요.'
    if (!/^[a-zA-Z0-9]{3,20}$/.test(form.id)) next.id = '영문, 숫자 3~20자로 입력해 주세요.'
    else if (checkedId !== form.id) next.id = '아이디 중복 확인을 진행해 주세요.'
    if (!/^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z0-9\s])\S{8,20}$/.test(form.password)) next.password = '영문, 숫자, 특수문자를 포함한 8~20자로 입력해 주세요.'
    if (!/^[^\s@]+$/.test(form.email) || !/^[^\s@.]+(?:\.[^\s@.]+)+$/.test(form.domain)) next.email = '올바른 이메일 주소를 입력해 주세요.'
    const birth = new Date(Number(form.year), Number(form.month) - 1, Number(form.day))
    if (!form.year || !form.month || !form.day || birth > new Date() || Number(form.day) > days) next.birth = '올바른 생년월일을 선택해 주세요.'
    setErrors(next)
    setMessage('')
    if (Object.keys(next).length) {
      const first = Object.keys(next)[0]
      event.currentTarget.elements.namedItem(first === 'birth' ? 'year' : first)?.focus?.()
      return
    }
    if (!onSignup) { setMessage('회원가입 서비스 연결 준비 중입니다.'); return }
    setPending(true)
    try {
      await onSignup({ name: form.name.trim(), gender: form.gender, id: form.id, password: form.password, email: `${form.email}@${form.domain}`, birthDate: `${form.year}-${form.month.padStart(2, '0')}-${form.day.padStart(2, '0')}` })
      setMessage('회원가입이 완료되었습니다. 로그인해 주세요.')
    } catch { setMessage('회원가입에 실패했습니다. 다시 시도해 주세요.') }
    finally { setPending(false) }
  }

  const selectClass = `min-w-0 flex-1 border-b bg-white px-2 py-3 text-sm outline-none focus:border-orange-400 ${errors.birth ? 'border-red-400' : 'border-gray-300'}`

  return (
    <main className="flex min-h-dvh items-center justify-center bg-[#F6F6F6] px-4 py-6 text-[#454545] sm:px-6 sm:py-10">
      <section aria-label="회원가입" className="w-full min-w-0 max-w-120 rounded-2xl border border-[#EAEAEA] bg-white px-5 pb-6 pt-7 shadow-[0_3px_3px_rgba(0,0,0,0.18)] sm:rounded-3xl sm:px-8 sm:pb-7 sm:pt-7">
        <header className="mb-5 text-center">
          <img src={Logo} alt="잇다" className="mx-auto h-18 w-22.5 object-contain sm:h-20 sm:w-25" />
          <h1 className="mt-2 text-sm font-normal">회원가입을 통해 잇다를 시작하세요!</h1>
        </header>
        <form noValidate onSubmit={submit} aria-busy={pending}>
          <fieldset disabled={pending} className="min-w-0 disabled:opacity-60">
            <legend className="sr-only">회원 정보</legend>
            <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
              <Field name="name" label="이름 (2~20자)" value={form.name} onChange={change} error={errors.name} autoComplete="name" />
              <fieldset className="min-w-0">
                <legend className="sr-only">성별</legend>
                <div className="flex min-h-15 items-center gap-6 px-2">
                  {[['female', '여성'], ['male', '남성']].map(([value, label]) => (
                    <label key={value} className="flex cursor-pointer items-center gap-2 text-sm">
                      <input
                        type="radio"
                        name="gender"
                        value={value}
                        checked={form.gender === value}
                        onChange={change}
                        aria-invalid={Boolean(errors.gender)}
                        aria-describedby="gender-error"
                        className={`h-4 w-4 shrink-0 cursor-pointer appearance-none rounded-full border border-gray-400 bg-white bg-clip-content p-0.5 transition-colors checked:border-gray checked:bg-[#FF9015] ${focus}`}
                      />
                      {label}
                    </label>
                  ))}
                </div>
                <p id="gender-error" className="min-h-6 px-2 text-xs text-red-400">{errors.gender}</p>
              </fieldset>
            </div>
            <Field name="id" label="아이디 (3~20자)" value={form.id} onChange={change} error={errors.id} autoComplete="username" trailing disabled={checking}>
              <button type="button" disabled={checking} onClick={checkId} className={`absolute right-2 top-3 h-10 cursor-pointer rounded-md px-3 text-xs text-white disabled:opacity-60 ${gradient} ${focus}`}>{checking ? '확인 중…' : '중복 확인'}</button>
            </Field>
            {idStatus && <p role="status" className={`mb-3 px-2 text-xs leading-5 break-words ${checkedId === form.id ? 'text-green-600' : 'text-orange-600'}`}>{idStatus}</p>}
            <Field name="password" label="비밀번호 (영문·숫자·특수문자 8~20자)" value={form.password} onChange={change} error={errors.password} autoComplete="new-password" type={showPassword ? 'text' : 'password'}>
              <button type="button" onClick={() => setShowPassword((previous) => !previous)} aria-label={showPassword ? '비밀번호 숨기기' : '비밀번호 보기'} aria-pressed={showPassword} className={`absolute right-0 top-3 flex h-11 w-11 cursor-pointer items-center justify-center rounded ${focus}`}><img src={eyeOpen} alt="" className="h-5 w-5" />{showPassword && <span aria-hidden="true" className="absolute h-px w-6 -rotate-45 bg-gray-400" />}</button>
            </Field>
            <div className="flex items-start gap-2 sm:gap-3">
              <div className="min-w-0 flex-1"><Field name="email" label="이메일 주소" value={form.email} onChange={change} error={errors.email} autoComplete="off" /></div>
              <span className="pt-6 text-sm" aria-hidden="true">@</span>
              <label className="min-w-0 flex-1 pt-3">
                <span className="sr-only">이메일 도메인</span>
                <select name="domain" value={customDomain ? '직접 입력' : form.domain} onChange={(event) => { const custom = event.target.value === '직접 입력'; setCustomDomain(custom); change({ target: { name: 'domain', value: custom ? '' : event.target.value } }) }} className={`w-full border-b border-gray-300 bg-white px-1 py-3 text-sm ${focus}`}>
                  <option>gmail.com</option>
                  <option>naver.com</option>
                  <option>daum.net</option>
                  <option>nate.com</option>
                  <option>직접 입력</option>
                </select>
              </label>
            </div>
            {customDomain && <Field name="domain" label="이메일 도메인 직접 입력" value={form.domain} onChange={change} autoComplete="off" />}
            <fieldset>
              <legend className="sr-only">생년월일</legend>
              <div className="flex gap-3">
                <select name="year" aria-label="출생 연도" value={form.year} onChange={change} aria-invalid={Boolean(errors.birth)} aria-describedby="birth-error" className={selectClass}>
                  <option value="">년도</option>
                  {Array.from({ length: 121 }, (_, i) => currentYear - i).map((year) => <option key={year} value={year}>{year}년</option>)}
                </select>
                <select name="month" aria-label="출생 월" value={form.month} onChange={change} aria-invalid={Boolean(errors.birth)} aria-describedby="birth-error" className={selectClass}>
                  <option value="">월</option>
                  {Array.from({ length: 12 }, (_, i) => i + 1).map((month) => <option key={month} value={month}>{month}월</option>)}
                </select>
                <select name="day" aria-label="출생 일" value={form.day} onChange={change} aria-invalid={Boolean(errors.birth)} aria-describedby="birth-error" className={selectClass}>
                  <option value="">일</option>
                  {Array.from({ length: days }, (_, i) => i + 1).map((day) => <option key={day} value={day}>{day}일</option>)}
                </select>
              </div>
              <p id="birth-error" className="min-h-8 px-2 pt-1 text-xs text-red-400">{errors.birth}</p>
            </fieldset>
            <button type="submit" disabled={pending || checking} className={`h-12 w-full cursor-pointer rounded-lg text-sm font-medium text-white transition hover:brightness-95 disabled:cursor-wait disabled:opacity-60 sm:h-13 ${gradient} ${focus}`}>
              {pending ? '가입 중…' : '가입하기'}
            </button>
          </fieldset>
          <p role="status" className="mt-2 text-center text-xs text-orange-600">{message}</p>
        </form>
        <footer className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-gray-500">
          <Link to="/login" className={`hover:text-orange-500 ${focus}`}>
            로그인
          </Link>
          <span>
              이미 계정이 있으신가요? 
            <Link to="/login" className={`text-orange-500 hover:underline ${focus}`}>
              로그인
            </Link>
          </span>
          </footer>
      </section>
    </main>
  )
}