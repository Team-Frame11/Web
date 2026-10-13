import { useState } from "react";
import Check from "../../assets/ui/Check.svg"

export const OptionItem = ({
    text,
    selected = false,
    onClick,
    disabled = false,
    className = "",
}) => {
    return (
        <button
            onClick={!disabled ? onClick : undefined}
            className={`w-120 h-16.25 rounded-[10px] border-2 flex items-center justify-between px-6 cursor-pointer select-none transition-all duration-150 ${
                selected
                    ? "bg-[#FFDDC3] border-[#FF8D1B]"
                    : "bg-F4F4F4 border-white "
            } ${disabled ? "opacity-50 cursor-not-allowed" : ""} ${className}`}
        >
            <span className="text-black text-lg font-medium leading-none">
                {text}
            </span>

            {/* 우측 체크 박스 */}
            <div className="w-6.25 h-6.25 bg-white rounded-[3px] flex items-center justify-center shadow-xs cursor-pointer">
                {selected && <img src={Check} alt=""/>}
            </div>
        </button>
    );
};

const Option = ({
    options,
    multiple = false,
    selected: controlledSelected,
    onChange,
    // 개별 아이템으로 직접 사용할 때를 위한 props
    text,
    selected: singleSelected,
    onClick,
    disabled = false,
    className = "",
    gap = "gap-[30px]",
}) => {
    // 1. 단일 옵션 아이템으로 직접 호출된 경우 (<Option text="..." selected={...} onClick={...} />)
    if (!options) {
        return (
            <OptionItem
                text={text}
                selected={singleSelected}
                onClick={onClick}
                disabled={disabled}
                className={className}
            />
        );
    }

    // 2. 옵션 목록 리스트로 호출된 경우
    // 내부 state (controlled가 아닐 때 동작)
    const [internalSelected, setInternalSelected] = useState(
        multiple ? [] : null
    );

    const isControlled = controlledSelected !== undefined;
    const currentSelected = isControlled ? controlledSelected : internalSelected;

    // 아이템의 고유 식별자 및 텍스트 추출 헬퍼
    const getItemInfo = (item, index) => {
        if (typeof item === "string" || typeof item === "number") {
            return { id: item, label: item, value: item };
        }
        const id = item.id ?? item.value ?? index;
        const label = item.text ?? item.label ?? String(id);
        const value = item.value ?? item.id ?? label;
        return { id, label, value };
    };

    // 선택 여부 판별
    const checkIsSelected = (value) => {
        if (multiple) {
            return Array.isArray(currentSelected) && currentSelected.includes(value);
        }
        return currentSelected === value;
    };

    // 옵션 클릭 핸들러
    const handleSelect = (value) => {
        let nextSelected;

        if (multiple) {
            const list = Array.isArray(currentSelected) ? [...currentSelected] : [];
            const index = list.indexOf(value);
            if (index > -1) {
                list.splice(index, 1); // 이미 선택되어 있으면 해제
            } else {
                list.push(value); // 미선택 상태면 추가
            }
            nextSelected = list;
        } else {
            // 단일 선택의 경우 (다시 클릭해도 유지 or 해제: 라디오 방식이므로 해당 값으로 설정)
            nextSelected = value;
        }

        if (!isControlled) {
            setInternalSelected(nextSelected);
        }

        if (onChange) {
            onChange(nextSelected);
        }
    };

    return (
        <div className={`flex flex-col ${gap} ${className}`}>
            {options.map((item, index) => {
                const { id, label, value } = getItemInfo(item, index);
                const isSelected = checkIsSelected(value);

                return (
                    <OptionItem
                        key={id}
                        text={label}
                        selected={isSelected}
                        disabled={disabled || item.disabled}
                        onClick={() => handleSelect(value)}
                    />
                );
            })}
        </div>
    );
};

export default Option;
