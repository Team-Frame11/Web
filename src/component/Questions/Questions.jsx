import {useState} from "react";
import Option from "./Option/Option.jsx";

const options = []

const Questions = () => {
    return (
        <>
            {/*<h1>{question}</h1>*/}
            <label>
                <Option></Option>
                <Option></Option>
                <Option></Option>
            </label>
        </>
    )
}

export default Questions;