import { useEffect, useState } from 'react'
import Logo from '../assets/ui/Logo.svg'

/**
 * Message 컴포넌트
 *
 * @param {'ai' | 'user'} sender - 발신자 ('ai' 또는 'user')
 * @param {string} text - 말풍선 메시지 내용
 * @param {string} time - 메시지 전송 시간
 * @param {string} [profileImage] - AI 커스텀 프로필 이미지 URL (선택)
 * @param {boolean} [showProfile=true] - AI 프로필 사진 표시 여부
 * @param {string} [className] - 추가 스타일 클래스
 */
export default function Message({
  sender = 'ai',
  text = '',
  time = '',
  profileImage,
  showProfile = true,
  className = '',
}) {
  const [isVisible, setIsVisible] = useState(false)
  const isUser = sender === 'user'

  useEffect(() => {
    // translation(translate-y)과 투명도(opacity)를 이용한 부드러운 fade-in 트랜지션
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
      {/* AI 프로필 사진 (사용자가 보낼 때는 표시하지 않음) */}
      {!isUser && showProfile && (
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gray-200 bg-white shadow-xs overflow-hidden">
          <img
            src={profileImage || Logo}
            alt="잇다 AI"
            className="h-5 w-auto object-contain"
          />
        </div>
      )}

      {/* 말풍선 본문 및 시간 */}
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
