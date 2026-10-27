import { useState } from "react";
import SurveyScreen from "../../components/Survey/SurveyScreen.jsx";
import WelcomeSurvey from "../../components/Survey/WelcomeSurvey.jsx";
import CompleteSurvey from "../../components/Survey/CompleteSurvey.jsx";

const Survey = () => {
    const [surveyData, setSurveyData] = useState({});
    const [pageStep,setPageStep] = useState("start");

    return (
        <div>
            {pageStep === "start" && (
                <WelcomeSurvey onStart={() => setPageStep('survey') }/>
            )}
            {pageStep === "survey" && (
                <SurveyScreen
                    onComplete={(data) => {
                        setSurveyData(data);
                        setPageStep('complete');
                    }}
                />
            )}

            {pageStep === 'complete' && (
                <CompleteSurvey surveyData={surveyData} />
            )}
        </div>
    )
};

export default Survey;
