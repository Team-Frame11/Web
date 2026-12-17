import { useState } from "react";
import Option from "./Option.jsx";

const defaultOptions = [
    "전혀 그렇지 않다",
    "그렇지 않다",
    "보통이다",
    "그렇다",
    "매우 그렇다",
];

const Questions = ({
    question,
    options = defaultOptions,
    selected: controlledSelected,
    onChange,
}) => {
    const [internalSelected, setInternalSelected] = useState();

    const selected =
        controlledSelected !== undefined ? controlledSelected : internalSelected;

    const handleChange = (val) => {
        if (controlledSelected === undefined) {
            setInternalSelected(val);
        }
        if (onChange) {
            onChange(val);
        }
    };

    return (
            <div className="w-full flex flex-col items-start justify-center">
                {question && (
                    <h1 className="w-full text-xl sm:text-[27px] leading-snug mb-6 sm:mb-10 text-left break-keep">
                        {question}
                    </h1>
                )}
                <Option
                    options={options}
                    selected={selected}
                    onChange={handleChange}
                />
            </div>
    );
};

export default Questions;
