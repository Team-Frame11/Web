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
                    : "bg-F4F4F4 border-[#DDDDDD] "
            } ${disabled ? "opacity-50 cursor-not-allowed" : ""} ${className}`}
        >
            <span className="text-black text-xl font-normal leading-none">
                {text}
            </span>

            <div className="w-6.25 h-6.25 bg-white rounded-[3px] flex items-center justify-center shadow-xs cursor-pointer">
                {selected && <img src={Check} alt=""/>}
            </div>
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
    className = "h-96.25 justify-center",
    gap = "gap-[15px]",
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
