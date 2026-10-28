import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Logo from '../assets/ui/Logo.svg'

export default function Chat() {
  const navigate = useNavigate()
  const [messages, setMessages] = useState([])
  const [inputValue, setInputValue] = useState('')
  const [isExamStarted, setIsExamStarted] = useState(false)
  const [isFadingOut, setIsFadingOut] = useState(false)
  const [isOverlayDismissed, setIsOverlayDismissed] = useState(false)
  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleStartExam = () => {
    setIsFadingOut(true)
    setTimeout(() => {
      setIsExamStarted(true)
      setIsOverlayDismissed(true)
      setMessages([
        {
          id: 1,
          sender: 'ai',
          text: '안녕하세요! 잇다 AI 검사를 시작하겠습니다.\n반려동물에 대해 편안하게 이야기해 주세요.',
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ])
      setTimeout(() => {
        inputRef.current?.focus()
      }, 100)
    }, 700)
  }

  const handleSendMessage = (e) => {
    e?.preventDefault()
    const trimmed = inputValue.trim()
    if (!trimmed) return

    const userMsg = {
      id: Date.now(),
      sender: 'user',
      text: trimmed,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }

    setMessages((prev) => [...prev, userMsg])
    setInputValue('')

    setTimeout(() => {
      const aiReply = {
        id: Date.now() + 1,
        sender: 'ai',
        text: '답변해 주셔서 감사합니다. 검사 진행을 위해 다음 질문을 드릴게요. 평소 식사량이나 활동성에 최근 눈에 띄는 변화가 있었나요?',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      }
      setMessages((prev) => [...prev, aiReply])
    }, 800)
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  return (
    <div className="relative flex h-dvh w-full flex-col bg-white font-sans text-[#333] select-none">
      <header className="relative z-30 flex h-16 w-full items-center justify-between border-b border-gray-100 bg-white/90 px-6 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full border border-gray-200/90 bg-white shadow-xs">
            <img src={Logo} alt="잇다 AI" className="h-6 w-auto object-contain" />
          </div>
          <span className="text-base font-bold tracking-tight text-gray-900">잇다 AI</span>
        </div>

        <button
          type="button"
          onClick={() => navigate(-1)}
          aria-label="닫기"
          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700"
        >
          <svg
            className="h-5 w-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </header>

      <main className="relative flex flex-1 flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-8">
          <div className="mx-auto flex w-full max-w-4xl flex-col gap-4">
            {messages.length === 0 && !isOverlayDismissed && (
              <div className="flex h-full min-h-[360px] flex-col items-center justify-center opacity-40">
                <p className="text-sm text-gray-400">검사가 시작되면 대화가 여기에 표시됩니다.</p>
              </div>
            )}

            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex items-start gap-3 ${
                  msg.sender === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                {msg.sender === 'ai' && (
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gray-200 bg-white shadow-xs">
                    <img src={Logo} alt="잇다" className="h-5 w-auto object-contain" />
                  </div>
                )}

                <div
                  className={`flex flex-col ${
                    msg.sender === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-md whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-relaxed sm:text-base sm:max-w-lg ${
                      msg.sender === 'user'
                        ? 'bg-[#F58342] text-white shadow-xs'
                        : 'bg-gray-100/90 text-gray-800'
                    }`}
                  >
                    {msg.text}
                  </div>
                  <span className="mt-1 px-1 text-[11px] text-gray-400">{msg.time}</span>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {!isOverlayDismissed && (
          <div
            className={`absolute inset-0 z-20 flex flex-col items-center justify-center bg-white/70 backdrop-blur-[2px] transition-all duration-700 ease-out ${
              isFadingOut
                ? 'pointer-events-none scale-95 opacity-0 blur-lg'
                : 'opacity-100 blur-0'
            }`}
          >
            <div
              className="pointer-events-none absolute h-[460px] w-[460px] max-w-[90vw] rounded-full sm:h-[520px] sm:w-[520px]"
              style={{
                background:
                  'radial-gradient(circle, rgba(254, 215, 170, 0.45) 0%, rgba(255, 237, 213, 0.28) 40%, rgba(255, 255, 255, 0) 72%)',
              }}
            />

            <div className="relative z-10 flex flex-col items-center text-center">
              <div className="mb-3 flex justify-center">
                <img
                  src={Logo}
                  alt="잇다 로고"
                  className="h-20 w-auto object-contain sm:h-24"
                />
              </div>

              <h1 className="mb-2 text-3xl font-bold tracking-tight text-[#F58342] sm:text-4xl">
                잇다
              </h1>

              <p className="mb-7 text-lg font-medium text-gray-900 sm:text-xl">
                잇다와의 대화를 통해 검사해요
              </p>

              <button
                type="button"
                onClick={handleStartExam}
                className="cursor-pointer rounded-lg bg-[#F58342] px-12 py-3.5 text-sm font-medium text-white shadow-sm transition-all duration-200 hover:bg-[#ea732d] active:scale-95 sm:text-base focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-400"
              >
                검사 시작하기
              </button>
            </div>
          </div>
        )}
      </main>

      <footer className="relative z-30 w-full px-4 pb-6 pt-2 sm:px-8">
        <form
          onSubmit={handleSendMessage}
          className="mx-auto flex w-full max-w-4xl items-center rounded-2xl border border-gray-300 bg-white px-5 py-3.5 shadow-xs transition-colors focus-within:border-[#F58342] sm:rounded-3xl"
        >
          <input
            ref={inputRef}
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="잇다 AI와 검사를 진행하세요"
            disabled={!isExamStarted && !isOverlayDismissed}
            className="flex-1 bg-transparent text-sm text-gray-800 placeholder:text-gray-400 outline-none disabled:cursor-not-allowed sm:text-base"
          />

          {inputValue.trim() ? (
            <button
              type="submit"
              aria-label="전송"
              className="ml-2 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[#F58342] text-white transition hover:bg-[#ea732d]"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="22" y1="2" x2="11" y2="13" />
                <polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
            </button>
          ) : (
            <button
              type="button"
              aria-label="음성 입력"
              className="ml-2 p-1 text-gray-400 transition-colors hover:text-gray-600 focus-visible:outline-2 focus-visible:outline-orange-400"
            >
              <svg
                className="h-5 w-5 sm:h-6 sm:w-6"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15a3 3 0 003-3V6a3 3 0 00-6 0v6a3 3 0 003 3z"
                />
              </svg>
            </button>
          )}
        </form>
      </footer>
    </div>
  )
}
