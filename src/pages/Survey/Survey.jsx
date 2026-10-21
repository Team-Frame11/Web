import { useState } from "react";
import Questions from "../../components/Questions/Questions.jsx";
import Popup from "../../components/Popup/Popup.jsx";
import surveyData from "./surveyData.js";
import Button from "../../components/Button/Button.jsx";
import { createAssessment } from "../../api/assessmentApi.js";

const Survey = () => {
    const [currentStep, setCurrentStep] = useState(1);
    const totalSteps = surveyData.length;

    const [answers, setAnswers] = useState({});
    const [showPopup, setShowPopup] = useState(false);
    const [popupText, setPopupText] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [result, setResult] = useState(null);

    const currentQuestion = surveyData[currentStep - 1];

    const handleAnswerChange = (val) => {
        setAnswers((prev) => ({
            ...prev,
            [currentQuestion.id]: val,
        }));
    };

    const handlePrev = () => {
        if (currentStep > 1) {
            setCurrentStep((prev) => prev - 1);
        }
    };

    const colorChange = () => {
        if (currentStep <= 1) {
            return "#D9D9D9";
        }
        return "#FF8D1B";
    };

    const handleComplete = async (finalAnswers) => {
        const targetAnswers = finalAnswers || answers;

        // 1~21번 문항 중 미답변 항목 확인
        const unanswered = [];
        for (let i = 1; i <= totalSteps; i++) {
            if (targetAnswers[i] === undefined || targetAnswers[i] === null) {
                unanswered.push(i);
            }
        }

        if (unanswered.length > 0) {
            setPopupText(`아직 답변하지 않은 문항이 있습니다. (${unanswered[0]}번 문항으로 이동합니다)`);
            setShowPopup(true);
            setCurrentStep(unanswered[0]);
            return;
        }

        setSubmitting(true);
        try {
            const data = await createAssessment(targetAnswers);
            setResult(data);

            // 세션 및 평가 ID 로컬 저장 (다음 단계 면접/추천 등에서 활용)
            if (data?.session_id) {
                sessionStorage.setItem("assessment_session_id", data.session_id);
            }
            if (data?.assessment_id) {
                sessionStorage.setItem("assessment_id", data.assessment_id);
            }

            setPopupText(
                `설문 평가가 성공적으로 완료되었습니다!\n(적합도 결과: ${data?.total ? "적합" : "재검토"} / 총점: NEO ${data?.neo}점, 분노 ${data?.anger}점, 책임 ${data?.pclr}점, 선호 ${data?.pref}점)`
            );
            setShowPopup(true);
        } catch (error) {
            console.error("평가 API 호출 에러:", error);
            const errorMsg =
                error.response?.data?.detail ||
                error.message ||
                "평가 전송 중 오류가 발생했습니다. 다시 시도해 주세요.";
            setPopupText(
                typeof errorMsg === "string" ? errorMsg : JSON.stringify(errorMsg)
            );
            setShowPopup(true);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="w-full h-full flex flex-col items-center">
            <div className="flex items-center gap-3 pt-6 pb-6">
                {Array.from({ length: totalSteps }).map((_, index) => (
                    <div
                        key={index}
                        onClick={() => setCurrentStep(index + 1)}
                        className={`w-9 h-1.5 rounded-[2px] transition-all duration-200 cursor-pointer ${
                            index < currentStep
                                ? "bg-linear-to-r from-[#FFCA77] to-[#FF8D1B]"
                                : "bg-[#D9D9D9]"
                        }`}
                    />
                ))}
                <span className="text-[#A0A0A0] text-sm font-normal ml-1">
                    {currentStep}/{totalSteps}
                </span>
            </div>

            {/* 현재 문항 */}
            {currentQuestion && (
                <Questions
                    question={"Q" + currentQuestion.id + ". " + currentQuestion.question}
                    options={currentQuestion.options}
                    multiple={currentQuestion.multiple}
                    selected={answers[currentQuestion.id]}
                    onChange={handleAnswerChange}
                    currentStep={currentStep}
                    setCurrentStep={setCurrentStep}
                    totalSteps={totalSteps}
                />
            )}

            {/* 이전 / 다음 / 완료 버튼 */}
            <div className="w-120 flex justify-between items-center mt-10">
                <Button
                    text="이전으로"
                    color={colorChange()}
                    arrowDirection="left"
                    onClick={handlePrev}
                    disabled={currentStep <= 1 || submitting}
                />
                <Button
                    text={
                        submitting
                            ? "제출 중…"
                            : currentStep === totalSteps
                            ? "완료하기"
                            : "다음으로"
                    }
                    color="#FF8D1B"
                    arrowDirection="right"
                    currentStep={currentStep}
                    setCurrentStep={setCurrentStep}
                    totalSteps={totalSteps}
                    answers={answers}
                    currentQuestion={currentQuestion}
                    setPopupText={setPopupText}
                    setShowPopup={setShowPopup}
                    onComplete={handleComplete}
                    disabled={submitting}
                />
            </div>

            {showPopup && (
                <Popup
                    text={popupText}
                    onClose={() => setShowPopup(false)}
                />
            )}
        </div>
    );
};

export default Survey;
