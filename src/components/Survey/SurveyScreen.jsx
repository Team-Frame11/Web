import {useState} from "react";
import Questions from "../../components/Questions/Questions.jsx";
import Popup from "../../components/Popup/Popup.jsx";
import surveyData from "../../data/surveyQuestions.js";
import Button from "../../components/Button/Button.jsx";
import { createAssessment } from "../../api/assessmentApi.js";

const SurveyScreen = ({ onComplete }) => {
    const [currentStep, setCurrentStep] = useState(1);
    const [prevStep, setPrevStep] = useState(1);
    const [slideDirection, setSlideDirection] = useState(null);
    const totalSteps = surveyData.length;

    if (currentStep !== prevStep) {
        setSlideDirection(currentStep > prevStep ? "next" : "prev");
        setPrevStep(currentStep);
    }

    const [answers, setAnswers] = useState({});
    const [showPopup, setShowPopup] = useState(false);
    const [popupText, setPopupText] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const currentQuestion = surveyData[currentStep - 1];
    const isCurrentAnswered =
        Boolean(currentQuestion) &&
        answers[currentQuestion.id] !== undefined &&
        answers[currentQuestion.id] !== null;
    const answeredCount = surveyData.filter(
        (q) => answers[q.id] !== undefined && answers[q.id] !== null
    ).length;
    const isAllAnswered = answeredCount === totalSteps;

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
            return "#CDCDCD";
        }
        return "#FF8D1B";
    };

    const handleComplete = async (finalAnswers) => {
        const targetAnswers = finalAnswers || answers;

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
            const receivedAssessmentId = data?.assessment_id || data?.assessmentId;

            if (data?.session_id) {
                sessionStorage.setItem("assessment_session_id", data.session_id);
            }
            if (receivedAssessmentId) {
                sessionStorage.setItem("assessment_id", receivedAssessmentId);
            }

            if (onComplete) {
                onComplete({
                    ...data,
                    assessment_id: receivedAssessmentId,
                    assessmentId: receivedAssessmentId,
                });
            } else {
                setPopupText(
                    `설문 평가가 성공적으로 완료되었습니다!\n(${data?.total ? "적합" : "재검토"})`
                );
                setShowPopup(true);
            }
        } catch (error) {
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
            <div className="flex items-center gap-1 pt-5 pb-12">
                {Array.from({ length: totalSteps }).map((_, index) => {
                    const isFilled = index < answeredCount;
                    return (
                        <div
                            key={index}
                            onClick={() => setCurrentStep(index + 1)}
                            className="relative w-10 h-1 rounded-xs bg-CDCDCD overflow-hidden cursor-pointer"
                        >
                            <div
                                className={`h-full bg-linear-to-r from-[#FFCA77] to-[#FF8D1B] transition-[width] duration-300 ease-out ${
                                    isFilled ? "w-full" : "w-0"
                                }`}
                            />
                        </div>
                    );
                })}
                <span className="text-[#A0A0A0] text-sm font-normal ml-1">
                    {answeredCount}/{totalSteps}
                </span>
            </div>

            {currentQuestion && (
                <div className="w-240 overflow-hidden flex justify-center font-semibold">
                    <div
                        key={currentQuestion.id}
                        className={
                            slideDirection === "next"
                                ? "animate-slide-next"
                                : slideDirection === "prev"
                                    ? "animate-slide-prev"
                                    : ""
                        }
                    >
                        <Questions
                            question={currentQuestion.question}
                            options={currentQuestion.options}
                            selected={answers[currentQuestion.id]}
                            onChange={handleAnswerChange}
                            currentStep={currentStep}
                            setCurrentStep={setCurrentStep}
                            totalSteps={totalSteps}
                        />
                    </div>
                </div>
            )}

            <div className="w-240 flex justify-between items-center mt-10">
                <Button
                    text="이전으로"
                    color={colorChange()}
                    arrowDirection="left"
                    onClick={handlePrev}
                    disabled={currentStep <= 1 || submitting}
                />
                {isAllAnswered && (
                    <button
                        type="button"
                        onClick={() => handleComplete(answers)}
                        disabled={submitting}
                        className="animate-scale-in w-full max-w-120 h-15 bg-[#FF8D1B] hover:bg-[#FF9F13] text-white rounded-[10px] cursor-pointer disabled:opacity-60 transition-colors"
                    >
                        {submitting ? "제출 중…" : "제출하기"}
                    </button>
                )}
                <Button
                    text="다음으로"
                    color={currentStep >= totalSteps || !isCurrentAnswered ? "#CDCDCD" : "#FF8D1B"}
                    arrowDirection="right"
                    currentStep={currentStep}
                    setCurrentStep={setCurrentStep}
                    totalSteps={totalSteps}
                    answers={answers}
                    currentQuestion={currentQuestion}
                    setPopupText={setPopupText}
                    setShowPopup={setShowPopup}
                    disabled={currentStep >= totalSteps || !isCurrentAnswered || submitting}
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
}

export default SurveyScreen;