import {useState} from "react";
import Questions from "../component/Questions/Questions.jsx";
import Popup from "../component/Popup/Popup.jsx";

const Survey = () => {
    return (
        <div className="w-full h-full flex justify-center">
            <Questions />
            {/*<Popup text={"답변을 선택해주세요."} />*/}
        </div>
    )
}

export default Survey;