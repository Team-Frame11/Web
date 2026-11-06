import { useState, useRef, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import Arrow from "../assets/ui/arrow.svg"
import Logo from '../assets/ui/Logo.svg'
import Message from '../components/Message.jsx'
import aiApi from '../api/aiApi.js'

function parseVerdictText(rawVerdict) {
  if (!rawVerdict || typeof rawVerdict !== 'string') return ''
  const trimmed = rawVerdict.trim()
  if (trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed)
      if (typeof parsed?.total_verdict === 'string') {
        return parsed.total_verdict
      }
    } catch {
    }
  }
  return trimmed
}

function formatGenderLabel(gender) {
  const genderMap = {
    male: '수컷',
    female: '암컷',
    neutering: '중성화',
  }
  return genderMap[gender] || gender || '-'
}

function formatVerdictMessage(result) {
  if (!result) return '면접 결과를 불러오지 못했습니다.'
  const verdict = parseVerdictText(result.total_verdict)
  return verdict || '종합 판정 결과를 불러오지 못했습니다.'
}

function formatStatisticsMessage(result) {
  if (!result) return ''
  const details = []

  if (result.recommendation) {
    details.push(`• 추천 견종: ${result.recommendation}`)
  }
  if (result.gender) {
    details.push(`• 추천 성별: ${formatGenderLabel(result.gender)}`)
  }
  if (result.min_age !== undefined && result.max_age !== undefined) {
    details.push(`• 추천 나이: ${result.min_age}세 ~ ${result.max_age}세`)
  }
  if (result.min_weight !== undefined && result.max_weight !== undefined) {
    details.push(`• 추천 체중: ${result.min_weight}kg ~ ${result.max_weight}kg`)
  }

  let surveyScoreSection = ''
  try {
    const rawScores =
      sessionStorage.getItem('assessment_score') ||
      sessionStorage.getItem('assessment_result')
    if (rawScores) {
      const parsed = JSON.parse(rawScores)
      const scores = []
      if (parsed.neo !== undefined) scores.push(`• 성향(NEO): ${parsed.neo}점`)
      if (parsed.anger !== undefined) scores.push(`• 감정 조절: ${parsed.anger}점`)
      if (parsed.pclr !== undefined) scores.push(`• 책임 의식(PCL-R): ${parsed.pclr}점`)
      if (parsed.pref !== undefined) scores.push(`• 환경 적합도: ${parsed.pref}점`)
      if (scores.length > 0) {
        surveyScoreSection = `[설문 평가 점수]\n${scores.join('\n')}\n\n`
      }
    }
  } catch {}

  if (details.length === 0 && !surveyScoreSection) return ''

  return `${surveyScoreSection}[전체 통계 자료]\n${details.join('\n')}`
}

function checkIsInterviewEnded(res) {
  if (!res) return false
  return Boolean(
    res.ent === true ||
    res.end === true ||
    res.is_end === true ||
    res.isEnd === true ||
    String(res.ent).toLowerCase() === 'true' ||
    String(res.end).toLowerCase() === 'true'
  )
}

export default function Chat() {
  const navigate = useNavigate()
  const location = useLocation()

  const searchParams = new URLSearchParams(location.search)
  const initialAssessmentId =
    location.state?.assessment_id ||
    location.state?.assessmentId ||
    searchParams.get('assessment_id') ||
    sessionStorage.getItem('assessment_id') ||
    '168b2ba9-110b-418a-922e-7d8ebbb724d5'

  const [assessmentId, setAssessmentId] = useState(initialAssessmentId)
  const [messages, setMessages] = useState([])
  const [previousTurns, setPreviousTurns] = useState([])
  const [currentQuestion, setCurrentQuestion] = useState(null)
  const [isInterviewEnded, setIsInterviewEnded] = useState(false)
  const [inputValue, setInputValue] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isExamStarted, setIsExamStarted] = useState(false)
  const [isFadingOut, setIsFadingOut] = useState(false)
  const [isOverlayDismissed, setIsOverlayDismissed] = useState(false)
  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)
  const isSubmittingRef = useRef(false)
  const isLastQuestionRef = useRef(false)
  const hasRequestedResultRef = useRef(false)

  const getCurrentTime = () =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages, isLoading])

  const fetchAndAppendInterviewResult = async (targetAssessmentId) => {
    if (hasRequestedResultRef.current) return
    hasRequestedResultRef.current = true
    setIsInterviewEnded(true)
    setCurrentQuestion(null)

    try {
      const result = await aiApi.getInterviewResult(targetAssessmentId)
      sessionStorage.setItem('interview_result', JSON.stringify(result))

      const verdictText = formatVerdictMessage(result)
      const statisticsText = formatStatisticsMessage(result)
      const now = Date.now()

      if (verdictText) {
        setMessages((prev) => [
          ...prev,
          {
            id: now + 2,
            sender: 'ai',
            text: verdictText,
            time: getCurrentTime(),
          },
        ])
      }

      if (statisticsText) {
        setTimeout(() => {
          setMessages((prev) => [
            ...prev,
            {
              id: now + 3,
              sender: 'ai',
              text: statisticsText,
              time: getCurrentTime(),
            },
          ])
        }, 350)
      }
    } catch (resultErr) {
      console.error('면접 결과 조회 실패:', resultErr)
      const resultErrorMsg = {
        id: Date.now() + 2,
        sender: 'ai',
        text: '면접 결과를 불러오는 중 문제가 발생했습니다. 잠시 후 다시 시도해 주세요.',
        time: getCurrentTime(),
      }
      setMessages((prev) => [...prev, resultErrorMsg])
    }
  }

  const handleStartExam = () => {
    setIsFadingOut(true)
    setTimeout(async () => {
      setIsExamStarted(true)
      setIsOverlayDismissed(true)
      setIsLoading(true)

      try {
        const res = await aiApi.getFirstQuestion({
          assessment_id: assessmentId,
          answers: location.state?.answers,
          profile: location.state?.profile,
        })

        const activeId = res?.assessment_id || assessmentId
        if (res?.assessment_id) {
          setAssessmentId(res.assessment_id)
        }

        const isEnded = checkIsInterviewEnded(res)
        const hasQuestion = Boolean(
          res?.question &&
          typeof res.question === 'string' &&
          res.question.trim() &&
          res.question !== 'null'
        )

        if (isEnded && !hasQuestion) {
          setIsInterviewEnded(true)
          setCurrentQuestion(null)
          setMessages([
            {
              id: Date.now(),
              sender: 'ai',
              text: '모든 질문이 완료되었습니다! 최종 면접 결과를 불러오고 있습니다...',
              time: getCurrentTime(),
            },
          ])
          await fetchAndAppendInterviewResult(activeId)
          return
        }

        const firstQuestionText =
          (hasQuestion && res.question.trim()) ||
          '안녕하세요! 잇다 AI 검사를 시작하겠습니다.\n반려동물에 대해 편안하게 이야기해 주세요.'

        setCurrentQuestion(firstQuestionText)
        setMessages([
          {
            id: Date.now(),
            sender: 'ai',
            text: firstQuestionText,
            time: getCurrentTime(),
          },
        ])
      } catch (err) {
        console.error('첫 번째 질문 로드 실패:', err)
        const detail = err?.response?.data?.detail

        if (
          err?.response?.status === 400 &&
          typeof detail === 'string' &&
          detail.includes('면접이 이미 끝났습니다')
        ) {
          setIsInterviewEnded(true)
          setCurrentQuestion(null)
          setMessages([
            {
              id: Date.now(),
              sender: 'ai',
              text: '이미 완료된 면접입니다. 최종 면접 결과를 불러옵니다...',
              time: getCurrentTime(),
            },
          ])
          await fetchAndAppendInterviewResult(assessmentId)
        } else {
          setMessages([
            {
              id: Date.now(),
              sender: 'ai',
              text: '안녕하세요! 잇다 AI 검사를 시작하겠습니다.\n반려동물에 대해 편안하게 이야기해 주세요.',
              time: getCurrentTime(),
            },
          ])
        }
      } finally {
        setIsLoading(false)
        setTimeout(() => {
          inputRef.current?.focus()
        }, 100)
      }
    }, 700)
  }

  const handleSendMessage = async (e) => {
    e?.preventDefault()
    const trimmed = inputValue.trim()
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

    // 만약 직전 질문이 마지막 질문이었던 경우: follow-up을 다시 호출하지 않고 바로 result로 진행
    if (isLastQuestionRef.current) {
      const userMsg = {
        id: Date.now(),
        sender: 'user',
        text: trimmed,
        time: getCurrentTime(),
      }

      setMessages((prev) => [...prev, userMsg])
      setInputValue('')
      setIsLoading(true)
      setIsInterviewEnded(true)
      setCurrentQuestion(null)
      inputRef.current?.blur()

      const endReply = {
        id: Date.now() + 1,
        sender: 'ai',
        text: '모든 질문이 완료되었습니다! 소중한 답변 감사합니다.\n최종 면접 결과를 분석하고 있습니다...',
        time: getCurrentTime(),
      }
      setMessages((prev) => [...prev, endReply])

      await fetchAndAppendInterviewResult(assessmentId)
      setIsLoading(false)
      return
    }

    const userMsg = {
      id: Date.now(),
      sender: 'user',
      text: trimmed,
      time: getCurrentTime(),
    }

    const updatedTurns = currentQuestion
      ? [...previousTurns, { question: currentQuestion, answer: trimmed }]
      : previousTurns

    setMessages((prev) => [...prev, userMsg])
    setPreviousTurns(updatedTurns)
    setInputValue('')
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
      const hasQuestion = Boolean(
        res?.question &&
        typeof res.question === 'string' &&
        res.question.trim() &&
        res.question !== 'null'
      )

      // 1. 응답에 질문이 있으면서 종료 플래그(end: true / ent: true)이거나 4번째 질문인 경우:
      // 이 질문이 마지막 질문이므로 질문을 먼저 출력하고, 사용자의 마지막 답변을 기다림
      // (여기서 result를 바로 부르거나 다음 follow-up을 미리 날리지 않음)
      if (hasQuestion && (isEnded || res?.question_number === 4 || res?.question_count === 4)) {
        isLastQuestionRef.current = true
        setCurrentQuestion(res.question.trim())
        const aiReply = {
          id: Date.now() + 1,
          sender: 'ai',
          text: res.question.trim(),
          time: getCurrentTime(),
        }
        setMessages((prev) => [...prev, aiReply])
        return
      }

      // 2. 더 이상 질문이 없거나 서버에서 이미 완전히 종료된 경우:
      if (isEnded || !hasQuestion) {
        setIsInterviewEnded(true)
        setCurrentQuestion(null)
        inputRef.current?.blur()

        if (hasQuestion) {
          const aiReply = {
            id: Date.now() + 1,
            sender: 'ai',
            text: res.question.trim(),
            time: getCurrentTime(),
          }
          setMessages((prev) => [...prev, aiReply])
        } else {
          const endReply = {
            id: Date.now() + 1,
            sender: 'ai',
            text: '모든 질문이 완료되었습니다! 소중한 답변 감사합니다.\n최종 면접 결과를 분석하고 있습니다...',
            time: getCurrentTime(),
          }
          setMessages((prev) => [...prev, endReply])
        }

        await fetchAndAppendInterviewResult(activeId)
        return
      }

      // 3. 일반적인 다음 질문인 경우:
      if (hasQuestion) {
        setCurrentQuestion(res.question.trim())
        const aiReply = {
          id: Date.now() + 1,
          sender: 'ai',
          text: res.question.trim(),
          time: getCurrentTime(),
        }
        setMessages((prev) => [...prev, aiReply])
      }
    } catch (err) {
      console.error('후속 질문 전송 실패:', err)
      const detail = err?.response?.data?.detail

      if (
        err?.response?.status === 400 &&
        typeof detail === 'string' &&
        detail.includes('면접이 이미 끝났습니다')
      ) {
        setIsInterviewEnded(true)
        setCurrentQuestion(null)
        inputRef.current?.blur()
        await fetchAndAppendInterviewResult(assessmentId)
      } else {
        const errorReply = {
          id: Date.now() + 1,
          sender: 'ai',
          text: '답변을 처리하는 중 문제가 발생했습니다. 다시 한 번 말씀해 주시겠어요?',
          time: getCurrentTime(),
        }
        setMessages((prev) => [...prev, errorReply])
      }
    } finally {
      setIsLoading(false)
      setTimeout(() => {
        if (!isInterviewEnded && !hasRequestedResultRef.current) {
          inputRef.current?.focus()
        }
      }, 100)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      if (e.nativeEvent.isComposing) return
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
              />
            ))}

            {isLoading && (
              <div className="flex items-start gap-3 justify-start">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gray-200 bg-white shadow-xs">
                  <img src={Logo} alt="잇다 AI" className="h-5 w-auto object-contain" />
                </div>
                <div className="rounded-2xl bg-gray-100/90 px-4 py-3 text-sm text-gray-500">
                  <span className="inline-flex items-center gap-1">
                    잇다 AI가 답변을 생각하고 있어요
                    <span className="animate-pulse">···</span>
                  </span>
                </div>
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
            placeholder={
              isInterviewEnded
                ? 'AI 면접 검사가 완료되었습니다.'
                : isLoading
                ? '잇다 AI가 답변을 준비 중입니다...'
                : '잇다 AI와 검사를 진행하세요'
            }
            disabled={(!isExamStarted && !isOverlayDismissed) || isLoading || isInterviewEnded}
            className="flex-1 bg-transparent text-sm text-black placeholder:text-[#8B8B8B] outline-none disabled:cursor-not-allowed sm:text-base"
          />

          <button
            type="submit"
            disabled={!inputValue.trim() || isLoading || isInterviewEnded}
            aria-label="전송"
            className={`ml-2 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full transition ${
              inputValue.trim() && !isLoading && !isInterviewEnded
                ? 'bg-[#F58342] text-white hover:bg-[#ea732d]'
                : 'bg-[#BFBFBF] text-white cursor-not-allowed opacity-60'
            }`}
          >
            <img src={Arrow} alt="" className={"rotate-90 w-1/2"}/>
          </button>
        </form>
      </footer>
    </div>
  )
}
