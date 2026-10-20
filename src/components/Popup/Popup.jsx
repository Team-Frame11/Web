import {useEffect} from "react";


const Popup = ({text}) => {
    return (
        <>
            <div className='w-full h-full absolute bg-[#666666]/30'>
                <div className='w-full h-full bg-mist-700-300/30 flex justify-center '>
                    <div
                        className="w-100 h-35 mt-13 rounded-[20px] font-medium bg-white border border-solid border-BFBFBF flex flex-col items-center gap-4">
                        <span className='text-2xl mt-5.5'>
                            {text}
                        </span>
                        <button
                            className='w-85 h-12 text-xl rounded-[10px] bg-[#FF8D1B] text-white flex items-center justify-center cursor-pointer hover:bg-click_FF8D1B shadow-xs'>
                            확인
                        </button>
                    </div>
                </div>
            </div>
        </>
    )
}

export default Popup;