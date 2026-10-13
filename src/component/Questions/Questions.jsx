import { useState } from "react";
import Option from "./Option.jsx";

const defaultOptions = [
    "A. 1마리",
    "A. 2~3마리",
    "A. 4마리 이상",
    "A. 없음",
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
                <h1 className="text-2xl font-bold mb-8 text-neutral-800 text-center">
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
