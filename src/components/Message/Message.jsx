import { useEffect, useState, memo } from 'react'
import { useNavigate } from 'react-router-dom'
import Logo from '../../assets/ui/Logo.svg'

function Message({
  sender = 'ai',
  text = '',
  time = '',
  showProfile = true,
  className = '',
  type = 'text',
  onNavigateMatch,
}) {
  const [isVisible, setIsVisible] = useState(false)
  const navigate = useNavigate()
  const isUser = sender === 'user'
  const isResult = type === 'result'

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(true)
    }, 20)
    return () => clearTimeout(timer)
  }, [])

  const handleButtonClick = () => {
    if (onNavigateMatch) {
      onNavigateMatch()
    } else {
      navigate('/match')
    }
  }

  return (
    <div
      className={`flex items-start gap-3 transition-all duration-300 ease-out transform ${
        isVisible ? 'translate-y-0 opacity-100' : 'translate-y-2.5 opacity-0'
      } ${isUser ? 'justify-end' : 'justify-start'} ${className}`}
    >
      {!isUser && showProfile && (
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gray-200 bg-white shadow-xs overflow-hidden">
          <img
            src={Logo}
            alt="잇다 AI"
            className="h-5 w-auto object-contain"
          />
        </div>
      )}

      <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} ${isResult ? 'w-full max-w-md sm:max-w-lg' : ''}`}>
        {isResult ? (
          <div className="w-full rounded-[24px] border border-gray-200 bg-[#F4F4F6] px-6 py-5 shadow-xs sm:px-7 sm:py-6">
            <p className="text-base font-bold text-gray-900 sm:text-[17px]">
              {text || '아래의 버튼을 통해 결과 확인 페이지로 넘어가세요.'}
            </p>
            <button
              type="button"
              onClick={handleButtonClick}
              className="mt-4 flex w-full cursor-pointer items-center justify-center rounded-xl bg-[#FF8D1B] py-3.5 text-base font-bold text-white transition-all duration-200 hover:bg-[#ea732d] active:scale-[0.98]"
            >
              확인하기
            </button>
          </div>
        ) : (
          <div
            className={`max-w-md whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-relaxed sm:max-w-lg sm:text-base ${
              isUser
                ? 'bg-[#F58342] text-white shadow-xs'
                : 'bg-gray-100/90 text-gray-800'
            }`}
          >
            {text}
          </div>
        )}
        {time && (
          <span className="mt-1 px-1 text-[11px] text-gray-400">{time}</span>
        )}
      </div>
    </div>
  )
}

export default memo(Message)
