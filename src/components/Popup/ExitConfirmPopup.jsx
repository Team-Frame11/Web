const ExitConfirmPopup = ({ onConfirm, onCancel }) => {
    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#666666]/30 px-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="exit-confirm-title"
        >
            <div className="w-full max-w-[380px] rounded-[20px] bg-white px-6 py-7 shadow-lg border border-[#E5E5E5] flex flex-col items-center">
                <h2
                    id="exit-confirm-title"
                    className="text-xl font-semibold text-neutral-900 text-center break-keep"
                >
                    검사를 끝내실 건가요?
                </h2>
                <p className="mt-2 text-sm text-red-500 text-center break-keep">
                    지금까지의 진행상황은 저장되지 않아요
                </p>
                <div className="mt-6 grid w-full grid-cols-2 gap-3">
                    <button
                        type="button"
                        onClick={onCancel}
                        className="h-12 rounded-[10px] bg-[#EDEDED] text-base font-medium text-neutral-700 cursor-pointer hover:bg-[#E0E0E0] transition-colors"
                    >
                        아니요
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        className="h-12 rounded-[10px] bg-[#FF8D1B] text-base font-medium text-white cursor-pointer hover:bg-[#FF9F13] shadow-xs transition-colors"
                    >
                        예
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ExitConfirmPopup;
