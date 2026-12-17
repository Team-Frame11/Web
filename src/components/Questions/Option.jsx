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
            className={`w-full min-h-14 sm:h-16 py-3 sm:py-0 rounded-xl border-2 flex items-center justify-start gap-3 sm:gap-4 px-4 sm:px-6 cursor-pointer select-none transition-all duration-150 ${
                selected
                    ? "bg-[#FFDDC3] border-[#FF8D1B]"   
                    : "bg-F4F4F4 border-[#E2E8F0] "
            } ${disabled ? "opacity-50 cursor-not-allowed" : ""} ${className}`}
        >
            <div
                className={`w-5.5 h-5.5 sm:w-6.25 sm:h-6.25 shrink-0 rounded-full bg-white flex items-center justify-center shadow-xs border transition-colors duration-150 ${
                    selected ? "border-[#FF8D1B]" : "border-[#DDDDDD]"
                }`}
            >
                <div
                    className={`w-2.75 h-2.75 sm:w-3.25 sm:h-3.25 rounded-full bg-[#FF8D1B] transition-transform duration-150 ${
                        selected ? "scale-100" : "scale-0"
                    }`}
                />
            </div>

            <span className="text-[#1D1D1F] text-base sm:text-xl font-normal leading-snug sm:leading-none text-left break-keep">
                {text}
            </span>
        </button>
    );
};

const Option = ({
    options,
    selected: controlledSelected,
    onChange,
    text,
    onClick,
    disabled = false,
    className = "min-h-0 sm:h-100 justify-center",
    gap = "gap-3 sm:gap-[15px]",
}) => {

    if (!options) {
        return (
            <OptionItem
                text={text}
                onClick={onClick}
                disabled={disabled}
                className={className}
            />
        );
    }

    const [internalSelected, setInternalSelected] = useState();

    const isControlled = controlledSelected !== undefined;
    const currentSelected = isControlled ? controlledSelected : internalSelected;

    const getItemInfo = (item, index) => {
        if (typeof item === "string" || typeof item === "number") {
            return { id: item, label: item, value: item };
        }
        const id = item.id ?? item.value ?? index;
        const label = item.text ?? item.label ?? String(id);
        const value = item.value ?? item.id ?? label;
        return { id, label, value };
    };

    const checkIsSelected = (value) => {
        return currentSelected === value;
    };

    const handleSelect = (value) => {
        let nextSelected = value;

        if (!isControlled) {
            setInternalSelected(nextSelected);
        }

        if (onChange) {
            onChange(nextSelected);
        }
    };

    return (
        <div className={`w-full flex flex-col ${gap} ${className}`}>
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
