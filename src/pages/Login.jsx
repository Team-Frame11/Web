import { useState } from 'react'
import Logo from '../assets/ui/Logo.svg'
import eye_open from '../assets/ui/eye_open.svg'


function Login() {
  const [id, setId] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)


  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F6F6F6] p-5">
      <div className="min-h-162.5 w-full max-w-130 rounded-2xl bg-white p-6 sm:p-10 shadow-[0_3px_4px_rgba(0,0,0,0.25)]">
        {/* 위쪽 로고 부분 */}
        <div>
            <img
              src={Logo}
              alt="잇다 로고"
              className="mx-auto h-auto w-25"
            />
            <p className="mt-4 text-center">
              모든 반려동물을 따뜻한 품으로
            </p>
        </div>

        {/* 폼태그 부분 */}
        <form className="mt-12 space-y-10">
          <div className="relative">

            {/* 아이디 */}
            <input
              id='userId'
              type="text"
              name="id"
              value={id}
              onChange={(event) => setId(event.target.value)}
              placeholder=" "
              className="
                peer
                w-full
                border-b border-gray-300
                bg-transparent
                px-3 py-5
                outline-none
              "
            />
              <label
                htmlFor="userId"
                className="
                  absolute left-3 top-7
                  cursor-text
                  text-base text-gray-500
                  transition-all duration-300

                  peer-focus:top-0
                  peer-focus:text-sm
                  peer-focus:text-orange-500

                  peer-not-placeholder-shown:top-0
                  peer-not-placeholder-shown:text-sm
                "
              >
                아이디
              </label>
            <span
              aria-hidden="true"
              className="
                absolute bottom-0 left-1/2
                h-0.5 w-full
                -translate-x-1/2 scale-x-0
                bg-orange-500
                transition-transform duration-300 ease-out
                peer-focus:scale-x-100
              "
            />
          </div>

          {/* 비밀번호 */}
          <div className="relative">
            <input
                type={showPassword ? 'text' : 'password'}
                id='pwd_ID'
                name="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder=" "
                className="
                  peer
                  w-full
                  border-b border-gray-300
                  bg-transparent
                  px-3 py-5 
                  outline-none
                "
            />
                <button  
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer">
                  <img
                    src={eye_open}
                    alt={showPassword ? '비밀번호 숨기기' : '비밀번호 보기'}
                    className="h-auto w-6"
                  />
              </button>
               <label
                htmlFor="pwd_ID"
                className="
                  absolute left-3 top-7
                  cursor-text
                  text-base text-gray-500
                  transition-all duration-300

                  peer-focus:top-0
                  peer-focus:text-sm
                  peer-focus:text-orange-500

                  peer-not-placeholder-shown:top-0
                  peer-not-placeholder-shown:text-sm
                "
              >
                비밀번호
              </label>
              <span
                  aria-hidden="true"
                  className="
                    absolute bottom-0 left-1/2
                    h-0.5 w-full
                    -translate-x-1/2 scale-x-0
                    bg-orange-500
                    transition-transform duration-300 ease-out
                    peer-focus:scale-x-100
                  "
              />
          </div>
        </form>
      </div>
    </div>
  )
}

export default Login