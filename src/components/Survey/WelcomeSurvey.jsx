import React from "react";

const WelcomeSurvey = ({ onStart }) => {
    return (
        <div className="min-h-screen w-full flex flex-col items-center justify-center select-none px-4 bg-[radial-gradient(ellipse_120%_100%_at_80%_85%,#FEE0C8_0%,#FFF8F2_40%,#FFFFFF_80%)]">
            <div className="flex flex-col items-center text-center max-w-xl">
                {/* 헤더 타이틀 */}
                <h1 className="text-2xl sm:text-[32px] md:text-[34px] font-bold text-black tracking-tight leading-snug">
                    잇다에 가입하신것을 환영합니다!
                </h1>

                {/* 서브 타이틀 */}
                <p className="text-base sm:text-[19px] md:text-[20px] text-[#222222] font-normal mt-3 sm:mt-4">
                    서비스를 이용하기 전에 간단한 조사를 진행할게요
                </p>

                {/* 중앙 파티 이모지 */}
                <div
                    className="my-12 sm:my-16 text-[100px] sm:text-[120px] md:text-[130px] leading-none select-none drop-shadow-xs transition-transform duration-200 hover:scale-105"
                    style={{ fontFamily: "'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji', sans-serif" }}
                    aria-label="축하 이모지"
                    role="img"
                >
                    🥳
                </div>

                {/* 조사 시작하기 버튼 */}
                <button
                    type="button"
                    onClick={onStart}
                    className="w-52 h-13 bg-[#FF8D1B] hover:bg-[#FF9F13] active:bg-[#EA7D12] text-white text-base sm:text-[17px] font-medium rounded-[10px] cursor-pointer shadow-xs transition-all duration-150 flex items-center justify-center"
                >
                    조사 시작하기
                </button>
            </div>
        </div>
    );
};

export default WelcomeSurvey;
