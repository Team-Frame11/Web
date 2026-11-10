import { useState } from "react";
import SurveyScreen from "../components/Survey/SurveyScreen.jsx";
import WelcomeSurvey from "../components/Survey/WelcomeSurvey.jsx";
import CompleteSurvey from "../components/Survey/CompleteSurvey.jsx";
import { useAuth } from "../auth/AuthContext.jsx";

const Survey = () => {
    const [surveyData, setSurveyData] = useState({});
    const [pageStep, setPageStep] = useState("start");
    const { user } = useAuth();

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
                <CompleteSurvey
                    surveyData={surveyData}
                    userName={user?.name || user?.username || "OO"}
                />
            )}
        </div>
    )
};

export default Survey;
