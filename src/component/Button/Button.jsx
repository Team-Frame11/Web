import arrowIcon from "../../assets/ui/arrow.svg";

const Button = ({
    text,
    type = "button",
    arrow = true,
    onClick,
    disabled = false,
    className = "",
}) => {
    return (
        <button
            type={type}
            onClick={onClick}
            disabled={disabled}
            className={`w-50 h-15 bg-[#FF8D1B] hover:bg-[#FF9F13] disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-[10px] cursor-pointer transition-colors ${className}`}
        >
            <div className="flex gap-4 justify-center items-center">
                {arrow && <img src={arrowIcon} alt="" className="w-5 h-5" />}
                <span>{text}</span>
            </div>
        </button>
    );
};

export default Button;
