import {useState} from "react";
import Questions from "../component/Questions/Questions.jsx";
import Popup from "../component/Popup/Popup.jsx";

const Survey = () => {
    return (
        <div className="w-full h-full flex justify-center">
            <Questions />
            {/*<Popup text={"뭐시기 더 입력해주세요."} />*/}
        </div>
    )
}

export default Survey;