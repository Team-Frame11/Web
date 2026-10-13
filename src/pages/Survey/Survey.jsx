import { useState } from "react";
import Questions from "../../component/Questions/Questions.jsx";
import Popup from "../../component/Popup/Popup.jsx";

const Survey = () => {
    const [currentStep, setCurrentStep] = useState(2);
    const totalSteps = 21;

    return (
        <div className="w-full h-full flex flex-col items-center">
            <div className="flex items-center gap-3 pt-6 pb-6">
                {Array.from({ length: totalSteps }).map((_, index) => (
                    <div
                        key={index}
                        className={`w-9 h-1.5 rounded-[2px] transition-all duration-200 ${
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

            <div>
            </div>
            <Questions
                question={"야르"}
                currentStep={currentStep}
                setCurrentStep={setCurrentStep}
                totalSteps={totalSteps}
            />
        </div>
    );
};

export default Survey;
