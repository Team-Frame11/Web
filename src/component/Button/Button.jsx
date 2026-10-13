import arrowIcon from "../../assets/ui/arrow.svg";

const Button = ({text,type,arrow}) => {
    return (
        <button
            className={"w-50 h-15 bg-FF8D1B hover:bg-FF9F13 text-white rounded-[10px]"}>
            <div className={"flex gap-7.5 justify-center"}>
                <img src={arrowIcon} alt=""/>
                {text}
            </div>
        </button>
    )
}

export default Button;