import { useState } from "react";
import { useNavigate } from "react-router-dom";
import arrowIcon from "../../../assets/ui/arrow.svg";
import ExitConfirmPopup from "../../Popup/ExitConfirmPopup.jsx";

const CompleteSuccess = ({ userName = "OO",
                             assessmentId,
                             surveyData,
                             onNavigateMatch,
                             onNavigateMain
}) => {
    const navigate = useNavigate();
    const [showExitPopup, setShowExitPopup] = useState(false);

    const handleNavigate = () => {
        if (onNavigateMatch) {
            onNavigateMatch();
            return;
        }

        const targetAssessmentId =
            assessmentId ||
            surveyData?.assessment_id ||
            surveyData?.assessmentId ||
            sessionStorage.getItem("assessment_id");

        navigate("/chat", {
            state: {
                assessment_id: targetAssessmentId,
                assessmentId: targetAssessmentId,
                surveyData,
            },
        });
    };

    const handleConfirmExit = () => {
        setShowExitPopup(false);
        if (onNavigateMain) {
            onNavigateMain();
            return;
        }
        navigate("/home");
    };

    return (
        <div className="min-h-screen w-full flex flex-col items-center justify-center select-none px-4 bg-[radial-gradient(ellipse_120%_100%_at_80%_85%,#FEE0C8_0%,#FFF8F2_40%,#FFFFFF_80%)]">
            <div className="flex flex-col items-center text-center max-w-xl">
                <p className="text-xl sm:text-[22px] md:text-[24px] font-normal text-[#1A1A1A]">
                    축하합니다 {userName}님 설문을 완료했어요!
                </p>

                <h1 className="text-2xl sm:text-[32px] md:text-[34px] font-bold text-black tracking-tight leading-snug mt-2.5 sm:mt-3">
                    이제 한 단계 남았어요
                </h1>

                <p className="text-base sm:text-[18px] md:text-[19px] text-[#6B7280] font-normal mt-3 sm:mt-4">
                    이제 AI와의 대화를 통해 심층 검사를 진행해보세요.
                </p>

                <div
                    className="my-10 sm:my-12 text-[100px] sm:text-[120px] md:text-[130px] leading-none select-none drop-shadow-xs transition-transform duration-200 hover:scale-105"
                    style={{ fontFamily: "'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji', sans-serif" }}
                    aria-label="폭죽 이모지"
                    role="img"
                >
                    🎉
                </div>

                <button
                    type="button"
                    onClick={handleNavigate}
                    className="w-52 h-[52px] bg-[#FF8D1B] hover:bg-[#FF9F13] active:bg-[#EA7D12] text-white text-base sm:text-[17px] font-medium rounded-[10px] cursor-pointer shadow-xs transition-all duration-150 flex items-center justify-center gap-2"
                >
                    <span>다음 단계로</span>
                    <img src={arrowIcon} alt="" className="w-4 h-4 rotate-180" />
                </button>
                <span
                    onClick={() => setShowExitPopup(true)}
                    className="text-[#909090] hover:cursor-pointer hover:underline hover:text-[#FF8D1B] active:text-[#FF9F13] mt-3 duration-400"
                >
                    다음에 하기
                </span>
            </div>

            {showExitPopup && (
                <ExitConfirmPopup
                    onCancel={() => setShowExitPopup(false)}
                    onConfirm={handleConfirmExit}
                />
            )}
        </div>
    );
};

export default CompleteSuccess;
