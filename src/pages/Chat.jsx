import { useState, useRef, useEffect, memo, useCallback } from 'react'
import { useNavigate, useLocation, Navigate } from 'react-router-dom'
import Arrow from "../assets/ui/arrow.svg"
import Logo from '../assets/ui/Logo.svg'
import Message from '../components/Message/Message.jsx'
import AiGuide from '../components/Ai/AiGuide.jsx'
import aiApi from '../api/aiApi.js'
import ExitConfirmPopup from '../components/Popup/ExitConfirmPopup.jsx'
import { useExamExitGuard } from '../hooks/useExamExitGuard.js'
import { useAuth } from '../auth/AuthContext.jsx'

function checkIsLastQuestion(res) {
  if (!res) return false
  return Boolean(
    res.last === true ||
    res.is_last === true ||
    res.isLast === true ||
    String(res.last).toLowerCase() === 'true' ||
    String(res.is_last).toLowerCase() === 'true' ||
    String(res.isLast).toLowerCase() === 'true'
  )
}

function checkIsInterviewEnded(res) {
  if (!res) return false
  return Boolean(
    res.ent === true ||
    res.end === true ||
    res.is_end === true ||
    res.isEnd === true ||
    String(res.ent).toLowerCase() === 'true' ||
    String(res.end).toLowerCase() === 'true' ||
    String(res.is_end).toLowerCase() === 'true' ||
    String(res.isEnd).toLowerCase() === 'true'
  )
}

const ChatInput = memo(function ChatInput({ onSendMessage, disabled, isInterviewEnded, isLoading }) {
  const [value, setValue] = useState('')
  const inputRef = useRef(null)

  const handleSubmit = (e) => {
    e?.preventDefault()
    const trimmed = value.trim()
    if (!trimmed || disabled) return
    onSendMessage(trimmed)
    setValue('')
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      if (e.nativeEvent.isComposing) return
      e.preventDefault()
      handleSubmit()
    }
  }

  return (
    <footer className="relative z-30 w-full px-4 pb-6 pt-2 sm:px-8">
      <form
        onSubmit={handleSubmit}
        className="mx-auto flex w-full max-w-4xl items-center rounded-2xl border border-gray-300 bg-white px-5 py-3.5 shadow-xs transition-colors focus-within:border-[#F58342] sm:rounded-3xl"
      >
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={
            isInterviewEnded
              ? 'AI 면접 검사가 완료되었습니다.'
              : isLoading
              ? '잇다 AI가 답변을 준비 중입니다...'
              : '잇다 AI와 검사를 진행하세요'
          }
          disabled={disabled}
          className="flex-1 bg-transparent text-sm text-black placeholder:text-[#8B8B8B] outline-none disabled:cursor-not-allowed sm:text-base"
        />

        <button
          type="submit"
          disabled={!value.trim() || disabled}
          aria-label="전송"
          className={`ml-2 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full transition ${
            value.trim() && !disabled
              ? 'bg-[#F58342] text-white hover:bg-[#ea732d]'
              : 'bg-[#BFBFBF] text-white cursor-not-allowed opacity-60'
          }`}
        >
          <img src={Arrow} alt="" className="rotate-90 w-1/2" />
        </button>
      </form>
    </footer>
  )
})

export default function Chat() {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, markPbiCompleted } = useAuth()

  const hasValidSurveySuccess = Boolean(location.state?.surveyData?.total)

  const searchParams = new URLSearchParams(location.search)
  const initialAssessmentId =
    location.state?.assessment_id ||
    location.state?.assessmentId ||
    searchParams.get('assessment_id') ||
    sessionStorage.getItem('assessment_id') ||
    null

  const [assessmentId, setAssessmentId] = useState(initialAssessmentId)

  useEffect(() => {
    if (!hasValidSurveySuccess) return

    const passedId =
      location.state?.assessment_id ||
      location.state?.assessmentId ||
      searchParams.get('assessment_id') ||
      sessionStorage.getItem('assessment_id')

    if (passedId && passedId !== assessmentId) {
      setAssessmentId(passedId)
    }
  }, [hasValidSurveySuccess, location.state, location.search])

  useEffect(() => {
    if (hasValidSurveySuccess && assessmentId) {
      sessionStorage.setItem('assessment_id', assessmentId)
    }
  }, [hasValidSurveySuccess, assessmentId])
  const [messages, setMessages] = useState([])
  const [saveError, setSaveError] = useState("")
  const [savingResult, setSavingResult] = useState(false)
  const isSavingResult = useRef(false)
  const [previousTurns, setPreviousTurns] = useState([])
  const [currentQuestion, setCurrentQuestion] = useState(null)
  const [isInterviewEnded, setIsInterviewEnded] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [pageStep, setPageStep] = useState('guide')
  const { showExitPopup, confirmExit, cancelExit } = useExamExitGuard(
    pageStep === 'chat' && !isInterviewEnded,
    '/home'
  )
  const [isTransitioningToChat, setIsTransitioningToChat] = useState(false)
  const [isExamStarted, setIsExamStarted] = useState(false)
  const [isFadingOut, setIsFadingOut] = useState(false)
  const [isOverlayDismissed, setIsOverlayDismissed] = useState(false)
  const messagesEndRef = useRef(null)
  const isSubmittingRef = useRef(false)
  const isLastQuestionRef = useRef(false)
  const hasRequestedResultRef = useRef(false)

  const getCurrentTime = () =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

  const createMessage = (sender, text, extra = {}) => ({
    id: Date.now() + Math.random(),
    sender,
    text,
    time: getCurrentTime(),
    ...extra,
  })

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages, isLoading])

  const latestResultRef = useRef(null)

  const handleNavigateMatch = useCallback(() => {
    navigate('/match', { state: latestResultRef.current })
  }, [navigate])

  const publishInterviewResult = async (result) => {
    if (isSavingResult.current) return
    isSavingResult.current = true
    setSavingResult(true)
    setSaveError("")

    try {
      if (result.total !== false) {
        await aiApi.sendRecommendationToServer(result, user?.userId)
        markPbiCompleted?.()
      }

      latestResultRef.current = result
      try {
        sessionStorage.setItem('interview_result', JSON.stringify(result))
      } catch {
        // Keep using the in-memory/router result if storage is unavailable.
      }
      setMessages((prev) => [
        ...prev,
        createMessage('ai', '아래의 버튼을 통해 결과 확인 페이지로 넘어가세요.', { type: 'result' }),
      ])
    } catch (error) {
      if (error.response?.status === 409) {
        navigate('/survey', { replace: true })
        return
      }
      setSaveError('검사 결과를 저장하지 못했어요. 다시 저장해 주세요.')
    } finally {
      isSavingResult.current = false
      setSavingResult(false)
    }
  }

  const pendingResultRef = useRef(null)

  const fetchAndAppendInterviewResult = async (targetAssessmentId) => {
    if (hasRequestedResultRef.current) return
    hasRequestedResultRef.current = true
    setIsInterviewEnded(true)
    setCurrentQuestion(null)

    try {
      const result = await aiApi.getInterviewResult(targetAssessmentId)
      pendingResultRef.current = { ...result, userId: user?.userId }
      await publishInterviewResult(pendingResultRef.current)
    } catch (resultErr) {
      console.error('면접 결과 조회 실패:', resultErr)
      setMessages((prev) => [
        ...prev,
        createMessage('ai', '면접 결과를 불러오는 중 문제가 발생했습니다. 잠시 후 다시 시도해 주세요.'),
      ])
    }
  }

  const startExam = async () => {
    setIsExamStarted(true)
    setIsOverlayDismissed(true)
    setIsLoading(true)

    try {
      const activeAssessmentId =
        assessmentId ||
        location.state?.assessment_id ||
        location.state?.assessmentId ||
        sessionStorage.getItem('assessment_id')

      const res = await aiApi.getFirstQuestion({
        assessment_id: activeAssessmentId,
        answers: location.state?.answers || location.state?.surveyData,
        profile: location.state?.profile,
      })

      const activeId = res?.assessment_id || assessmentId
      if (res?.assessment_id) {
        setAssessmentId(res.assessment_id)
      }

      const isEnded = checkIsInterviewEnded(res)
      const hasQuestion = Boolean(res?.question?.trim() && res.question !== 'null')

      if (isEnded && !hasQuestion) {
        setIsInterviewEnded(true)
        setCurrentQuestion(null)
        setMessages([createMessage('ai', '모든 질문이 완료되었습니다! 최종 면접 결과를 불러오고 있습니다...')])
        await fetchAndAppendInterviewResult(activeId)
        return
      }

      const firstQuestionText = hasQuestion
        ? res.question.trim()
        : '안녕하세요! 잇다 AI 검사를 시작하겠습니다.\n반려동물에 대해 편안하게 이야기해 주세요.'

      setCurrentQuestion(firstQuestionText)
      setMessages([createMessage('ai', firstQuestionText)])

      if (checkIsLastQuestion(res) || isEnded) {
        isLastQuestionRef.current = true
      }
    } catch (err) {
      console.error('첫 번째 질문 로드 실패:', err)
      const isEnded = err?.response?.status === 400 && err?.response?.data?.detail?.includes('면접이 이미 끝났습니다')

      if (isEnded) {
        setIsInterviewEnded(true)
        setCurrentQuestion(null)
        setMessages([createMessage('ai', '이미 완료된 면접입니다. 최종 면접 결과를 불러옵니다...')])
        await fetchAndAppendInterviewResult(assessmentId)
      } else {
        setMessages([createMessage('ai', '안녕하세요! 잇다 AI 검사를 시작하겠습니다.\n반려동물에 대해 편안하게 이야기해 주세요.')])
      }
    } finally {
      setIsLoading(false)
    }
  }

  const handleCompleteGuide = () => {
    if (isTransitioningToChat) return
    setIsTransitioningToChat(true)
    setPageStep('chat')
    startExam()
  }

  const handleStartExam = () => {
    setIsFadingOut(true)
    setTimeout(() => {
      startExam()
    }, 700)
  }

  const handleSendMessage = async (trimmed) => {
    if (
      !trimmed ||
      isSubmittingRef.current ||
      isLoading ||
      isInterviewEnded ||
      hasRequestedResultRef.current
    ) {
      return
    }

    isSubmittingRef.current = true
    setTimeout(() => {
      isSubmittingRef.current = false
    }, 200)

    if (isLastQuestionRef.current) {
      setMessages((prev) => [...prev, createMessage('user', trimmed)])
      setIsLoading(true)
      setIsInterviewEnded(true)
      setCurrentQuestion(null)

      setMessages((prev) => [
        ...prev,
        createMessage('ai', '모든 질문이 완료되었습니다! 소중한 답변 감사합니다.\n최종 면접 결과를 분석하고 있습니다...'),
      ])

      await fetchAndAppendInterviewResult(assessmentId)
      setIsLoading(false)
      return
    }

    const updatedTurns = currentQuestion
      ? [...previousTurns, { question: currentQuestion, answer: trimmed }]
      : previousTurns

    setMessages((prev) => [...prev, createMessage('user', trimmed)])
    setPreviousTurns(updatedTurns)
    setIsLoading(true)

    try {
      const res = await aiApi.getFollowUpQuestion({
        assessment_id: assessmentId,
        answer: trimmed,
        previous_turns: updatedTurns,
      })

      const activeId = res?.assessment_id || assessmentId
      if (res?.assessment_id) {
        setAssessmentId(res.assessment_id)
      }

      const isEnded = checkIsInterviewEnded(res)
      const hasQuestion = Boolean(res?.question?.trim() && res.question !== 'null')

      if (hasQuestion) {
        const questionText = res.question.trim()
        setCurrentQuestion(questionText)
        setMessages((prev) => [...prev, createMessage('ai', questionText)])

        if (checkIsLastQuestion(res) || isEnded) {
          isLastQuestionRef.current = true
        }
        return
      }

      setIsInterviewEnded(true)
      setCurrentQuestion(null)

      setMessages((prev) => [
        ...prev,
        createMessage('ai', '모든 질문이 완료되었습니다! 소중한 답변 감사합니다.\n최종 면접 결과를 분석하고 있습니다...'),
      ])
      await fetchAndAppendInterviewResult(activeId)
    } catch (err) {
      console.error('후속 질문 전송 실패:', err)
      const isEnded = err?.response?.status === 400 && err?.response?.data?.detail?.includes('면접이 이미 끝났습니다')

      if (isEnded) {
        setIsInterviewEnded(true)
        setCurrentQuestion(null)
        await fetchAndAppendInterviewResult(assessmentId)
      } else {
        setMessages((prev) => [
          ...prev,
          createMessage('ai', '답변을 처리하는 중 문제가 발생했습니다. 다시 한 번 말씀해 주시겠어요?'),
        ])
      }
    } finally {
      setIsLoading(false)
    }
  }

  const inputDisabled = (!isExamStarted && !isOverlayDismissed) || isLoading || isInterviewEnded


  if (!hasValidSurveySuccess) {
    return <Navigate to="/survey" replace />
  }

  return (
    <div className="relative w-full min-h-dvh overflow-x-hidden">
      {(pageStep === 'guide' || isTransitioningToChat) && (
        <div
          className={
            isTransitioningToChat
              ? 'fixed inset-0 z-10 pointer-events-none animate-page-out-left'
              : 'w-full'
          }
        >
          <AiGuide
            onStart={handleCompleteGuide}
            onNavigateMain={() => navigate('/home')}
          />
        </div>
      )}

      {pageStep === 'chat' && (
        <div
          className={`relative flex h-dvh w-full flex-col bg-white font-sans text-[#333] select-none ${
            isTransitioningToChat ? 'z-20 animate-page-in-right' : ''
          }`}
          onAnimationEnd={(e) => {
            if (e.target === e.currentTarget && isTransitioningToChat) {
              setIsTransitioningToChat(false)
            }
          }}
        >
          <header className="relative z-30 flex h-16 w-full items-center justify-between border-b border-gray-100 bg-white/90 px-6 backdrop-blur-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full border border-gray-200/90 bg-white shadow-xs">
                <img src={Logo} alt="잇다 AI" className="h-6 w-auto object-contain" />
              </div>
              <span className="text-base font-bold tracking-tight text-gray-900">잇다 AI</span>
            </div>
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
                  <Message
                    key={msg.id}
                    sender={msg.sender}
                    text={msg.text}
                    time={msg.time}
                    profileImage={msg.profileImage}
                    type={msg.type}
                    onNavigateMatch={handleNavigateMatch}
                  />
                ))}

                {(isLoading || savingResult) && (
                  <div className="flex items-start gap-3 justify-start">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gray-200 bg-white shadow-xs">
                      <img src={Logo} alt="잇다 AI" className="h-5 w-auto object-contain" />
                    </div>
                    <div className="rounded-2xl bg-gray-100/90 px-4 py-3 text-sm text-gray-500">
                      <span className="inline-flex items-center gap-1">
                        {savingResult ? '검사 결과를 저장하고 있어요' : '잇다 AI가 답변을 생각하고 있어요'}
                        <span className="animate-pulse">···</span>
                      </span>
                    </div>
                  </div>
                )}

                {saveError && (
                  <div role="alert" className="space-y-2 rounded-xl bg-orange-50 px-4 py-3 text-sm text-gray-800">
                    <p>{saveError}</p>
                    <button
                      type="button"
                      onClick={() => publishInterviewResult(pendingResultRef.current)}
                      disabled={savingResult}
                      className="cursor-pointer font-semibold text-orange-700 underline disabled:opacity-60"
                    >
                      결과 다시 저장하기
                    </button>
                  </div>
                )}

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

          <ChatInput
            onSendMessage={handleSendMessage}
            disabled={inputDisabled}
            isInterviewEnded={isInterviewEnded}
            isLoading={isLoading}
          />
        </div>
      )}

      {showExitPopup && (
        <ExitConfirmPopup onConfirm={confirmExit} onCancel={cancelExit} />
      )}
    </div>
  )
}
