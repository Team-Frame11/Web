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
    multiple = false,
    selected: controlledSelected,
    onChange,
}) => {
    const [internalSelected, setInternalSelected] = useState(
        multiple ? [] : null
    );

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
            <div className="flex flex-col items-center justify-center">
                {question && (
                    <h1 className="text-[2.5rem] mb-8 text-neutral-800 text-center">
                        {question}
                    </h1>
                )}
                <Option
                    options={options}
                    multiple={multiple}
                    selected={selected}
                    onChange={handleChange}
                />
            </div>
    );
};

export default Questions;
