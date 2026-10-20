import arrowIcon from "../../assets/ui/arrow.svg";

const Button = ({
    text,
    type = "button",
    arrow = true,
    arrowDirection = "left",
    color = "#FF8D1B",
    onClick,
    disabled = false,
    className = "",
    currentStep,
    setCurrentStep,
    totalSteps,
    answers,
    currentQuestion,
    setPopupText,
    setShowPopup,
    onComplete,
}) => {
    const hasArrow = Boolean(arrow && arrow !== "none" && arrowDirection !== "none");
    const direction =
        typeof arrow === "string" && (arrow === "left" || arrow === "right")
            ? arrow
            : arrowDirection;

    const getColorClass = () => {
        if (
            color === "#D9D9D9"
        ) {
            return "bg-[#D9D9D9] hover:bg-[#C9C9C9]";
        }
        if (color === "#FF8D1B") {
            return "bg-[#FF8D1B] hover:bg-[#FF9F13]";
        }
        if (typeof color === "string" && color.startsWith("bg-")) {
            return color;
        }
        return "bg-[#FF8D1B] hover:bg-[#FF9F13]";
    };

    const handleNext = () => {
        if (currentQuestion && answers && !answers[currentQuestion.id]) {
            if (setPopupText) setPopupText("답변을 선택해주세요.");
            if (setShowPopup) setShowPopup(true);
            return;
        }

        if (currentStep !== undefined && totalSteps !== undefined && setCurrentStep) {
            if (currentStep < totalSteps) {
                setCurrentStep((prev) => prev + 1);
            } else {
                if (setPopupText) setPopupText("설문이 모두 완료되었습니다!");
                if (setShowPopup) setShowPopup(true);
                if (answers) {
                    console.log("설문 최종 답변:", answers);
                }
                if (onComplete) {
                    onComplete(answers);
                }
            }
        }
    };

    const handleClick = (e) => {
        if (onClick) {
            onClick(e);
            return;
        }
        handleNext();
    };

    return (
        <button
            type={type}
            onClick={handleClick}
            disabled={disabled}
            className={`w-50 h-15 ${getColorClass()} disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-[10px] cursor-pointer transition-colors ${className}`}
        >
            <div className="flex gap-4 justify-center items-center">
                {hasArrow && direction === "left" && (
                    <img src={arrowIcon} alt="" className="w-5 h-5" />
                )}
                <span>{text}</span>
                {hasArrow && direction === "right" && (
                    <img src={arrowIcon} alt="" className="w-5 h-5 rotate-180" />
                )}
            </div>
        </button>
    );
};

export default Button;
