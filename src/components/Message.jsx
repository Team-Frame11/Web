import { useEffect, useState, memo } from 'react'
import Logo from '../assets/ui/Logo.svg'

function Message({
  sender = 'ai',
  text = '',
  time = '',
  showProfile = true,
  className = '',
}) {
  const [isVisible, setIsVisible] = useState(false)
  const isUser = sender === 'user'

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(true)
    }, 20)
    return () => clearTimeout(timer)
  }, [])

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

      <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
        <div
          className={`max-w-md whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-relaxed sm:max-w-lg sm:text-base ${
            isUser
              ? 'bg-[#F58342] text-white shadow-xs'
              : 'bg-gray-100/90 text-gray-800'
          }`}
        >
          {text}
        </div>
        {time && (
          <span className="mt-1 px-1 text-[11px] text-gray-400">{time}</span>
        )}
      </div>
    </div>
  )
}

export default memo(Message)
