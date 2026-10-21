const Popup = ({ text, onClose }) => {
    return (
        <div className="fixed inset-0 z-50 flex justify-center items-start pt-13 bg-[#666666]/30">
            <div className="w-100 min-h-35 rounded-[20px] font-medium bg-white border border-solid border-[#BFBFBF] flex flex-col items-center gap-4 p-5 shadow-lg">
                <span className="text-xl mt-2 text-center text-neutral-800 break-words whitespace-pre-line">
                    {text}
                </span>
                <button
                    type="button"
                    onClick={onClose}
                    className="w-85 h-12 text-xl rounded-[10px] bg-[#FF8D1B] text-white flex items-center justify-center cursor-pointer hover:bg-[#FF9F13] shadow-xs transition-colors"
                >
                    확인
                </button>
            </div>
        </div>
    );
};

export default Popup;
