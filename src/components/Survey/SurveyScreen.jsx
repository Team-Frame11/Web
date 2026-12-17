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

            if (data?.total && !receivedAssessmentId) {
                throw new Error("면접 정보를 받지 못했어요. 설문을 다시 제출해 주세요.");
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
        <div className="w-full h-full flex flex-col items-center px-4 sm:px-6 pb-8">
            <div className="w-full max-w-240 flex items-center justify-center gap-1 pt-5 pb-8 sm:pb-12">
                {Array.from({ length: totalSteps }).map((_, index) => {
                    const isFilled = index < answeredCount;
                    return (
                        <div
                            key={index}
                            onClick={() => setCurrentStep(index + 1)}
                            className="relative flex-1 max-w-10 h-1.5 sm:h-1 rounded-xs bg-CDCDCD overflow-hidden cursor-pointer"
                        >
                            <div
                                className={`h-full bg-linear-to-r from-[#FFCA77] to-[#FF8D1B] transition-[width] duration-300 ease-out ${
                                    isFilled ? "w-full" : "w-0"
                                }`}
                            />
                        </div>
                    );
                })}
                <span className="text-[#A0A0A0] text-xs sm:text-sm font-normal ml-1 shrink-0">
                    {answeredCount}/{totalSteps}
                </span>
            </div>

            {currentQuestion && (
                <div className="w-full max-w-240 overflow-hidden flex justify-center font-semibold">
                    <div
                        key={currentQuestion.id}
                        className={`w-full ${
                            slideDirection === "next"
                                ? "animate-slide-next"
                                : slideDirection === "prev"
                                    ? "animate-slide-prev"
                                    : ""
                        }`}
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

            <div className="w-full max-w-240 flex justify-between items-center gap-3 mt-8 sm:mt-10">
                <Button
                    text="이전으로"
                    color={colorChange()}
                    arrowDirection="left"
                    onClick={handlePrev}
                    disabled={currentStep <= 1 || submitting}
                />
                <Button
                    text={
                        currentStep >= totalSteps
                            ? submitting
                                ? "제출 중…"
                                : "제출하기"
                            : "다음으로"
                    }
                    color={
                        currentStep >= totalSteps
                            ? isAllAnswered
                                ? "#FF8D1B"
                                : "#CDCDCD"
                            : !isCurrentAnswered
                                ? "#CDCDCD"
                                : "#FF8D1B"
                    }
                    arrowDirection="right"
                    currentStep={currentStep}
                    setCurrentStep={setCurrentStep}
                    totalSteps={totalSteps}
                    answers={answers}
                    currentQuestion={currentQuestion}
                    setPopupText={setPopupText}
                    setShowPopup={setShowPopup}
                    onComplete={handleComplete}
                    disabled={
                        submitting ||
                        (currentStep >= totalSteps ? !isAllAnswered : !isCurrentAnswered)
                    }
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