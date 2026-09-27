const Button = ({text,type}) => {
    return (
        <button
            className={"w-50 h-15 bg-FF8D1B hover:bg-FF9F13 rounded-[10px]"}>
            {text}
        </button>
    )
}

export default Button;