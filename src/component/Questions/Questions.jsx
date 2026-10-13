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
}) => {
    // 단일 선택 기본값 설정 예시 (이미지와 동일하게 첫 번째 항목 선택)
    const [selected, setSelected] = useState(multiple ? ["A. 1마리"] : "A. 1마리");

    return (
        <div className="flex flex-col items-center justify-center py-6">
            {question && (
                <h1 className="text-2xl font-bold mb-6 text-neutral-800">
                    {question}
                </h1>
            )}
            <Option
                options={options}
                multiple={multiple}
                selected={selected}
                onChange={(val) => {
                    setSelected(val);
                    console.log("선택된 옵션:", val);
                }}
            />
        </div>
    );
};

export default Questions;
