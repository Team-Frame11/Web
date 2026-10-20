import { useState } from "react";
import Questions from "../../components/Questions/Questions.jsx";
import Popup from "../../components/Popup/Popup.jsx";
import surveyData from "./surveyData.js";
import Button from "../../components/Button/Button.jsx";

const Survey = () => {
    const [currentStep, setCurrentStep] = useState(1);
    const totalSteps = surveyData.length;

    const [answers, setAnswers] = useState({});

    const [showPopup, setShowPopup] = useState(false);
    const [popupText, setPopupText] = useState("");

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
    }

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
                                : "bg-D9D9D9"
                        }`}
                    />
                ))}
                <span className="text-[#A0A0A0] text-sm font-normal ml-1">
                    {currentStep}/{totalSteps}
                </span>
            </div>

            {currentQuestion && (
                <Questions
                    question={currentQuestion.question}
                    options={currentQuestion.options}
                    multiple={currentQuestion.multiple}
                    selected={answers[currentQuestion.id]}
                    onChange={handleAnswerChange}
                    currentStep={currentStep}
                    setCurrentStep={setCurrentStep}
                    totalSteps={totalSteps}
                />
            )}

            <div className="w-120 flex justify-between items-center mt-10">
                <Button
                    text="이전으로"
                    color = {colorChange()}
                    arrowDirection="left"
                    onClick={handlePrev}
                />
                <Button
                    text={currentStep === totalSteps ? "완료하기" : "다음으로"}
                    color="#FF8D1B"
                    arrowDirection="right"
                    currentStep={currentStep}
                    setCurrentStep={setCurrentStep}
                    totalSteps={totalSteps}
                    answers={answers}
                    currentQuestion={currentQuestion}
                    setPopupText={setPopupText}
                    setShowPopup={setShowPopup}
                />
            </div>

            {showPopup && (
                <div onClick={() => setShowPopup(false)}>
                    <Popup text={popupText} />
                </div>
            )}
        </div>
    );
};

export default Survey;
