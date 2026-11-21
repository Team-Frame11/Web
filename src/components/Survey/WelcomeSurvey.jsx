import React from "react";

const WelcomeSurvey = ({ onStart, onNavigateMain }) => {
    return (
        <div className="min-h-screen w-full flex flex-col items-center justify-center select-none px-4 bg-[radial-gradient(ellipse_120%_100%_at_80%_85%,#FEE0C8_0%,#FFF8F2_40%,#FFFFFF_80%)] animate-welcome-blur">
            <div className="flex flex-col items-center text-center max-w-xl">
                <h1 className="text-2xl sm:text-[32px] md:text-[34px] font-bold text-black tracking-tight leading-snug">
                    잇다에 가입하신것을 환영합니다!
                </h1>

                <p className="text-base sm:text-[19px] md:text-[20px] text-[#222222] font-normal mt-3 sm:mt-4">
                    잇다가 PBI검사를 통해 사용자 님과 잘 맞는 아이를 매칭해 드릴 수 있어요.
                </p>

                <div
                    className="my-12 sm:my-16 text-[100px] sm:text-[120px] md:text-[130px] leading-none select-none drop-shadow-xs transition-transform duration-200 hover:scale-105"
                    style={{ fontFamily: "'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji', sans-serif" }}
                    aria-label="축하 이모지"
                    role="img"
                >
                    🥳
                </div>

                <button
                    type="button"
                    onClick={onStart}
                    className="w-52 h-13 bg-[#FF8D1B] hover:bg-[#FF9F13] active:bg-[#EA7D12] text-white text-base sm:text-[17px] font-medium rounded-[10px] cursor-pointer shadow-xs transition-all duration-150 flex items-center justify-center"
                >
                    PBI검사하러가기
                </button>
                <span onClick={onNavigateMain} className={"text-[#909090] hover:cursor-pointer hover:underline hover:text-[#FF8D1B] active:text-[#FF9F13] mt-3 duration-400"}>다음에 하기</span>
            </div>
        </div>
    );
};

export default WelcomeSurvey;
