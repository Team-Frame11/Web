import { useState } from "react";
import { useNavigate } from "react-router-dom";
import SurveyScreen from "../components/Survey/SurveyScreen.jsx";
import WelcomeSurvey from "../components/Survey/WelcomeSurvey.jsx";
import SurveyGuide from "../components/Survey/SurveyGuide.jsx";
import CompleteSurvey from "../components/Survey/CompleteSurvey.jsx";
import { useAuth } from "../auth/AuthContext.jsx";

const Survey = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [surveyData, setSurveyData] = useState({});
    const [pageStep, setPageStep] = useState("start");

    return (
        <div>
            {pageStep === "start" && (
                <WelcomeSurvey onStart={() => setPageStep("guide")} onNavigateMain={() => navigate("/home")} />
            )}
            {pageStep === "guide" && (
                <SurveyGuide onStart={() => setPageStep("survey")} onNavigateMain={() => navigate("/home")}/>
            )}
            {pageStep === "survey" && (
                <SurveyScreen
                    onComplete={(data) => {
                        setSurveyData(data);
                        setPageStep("complete");
                    }}
                />
            )}

            {pageStep === "complete" && (
                <CompleteSurvey
                    surveyData={surveyData}
                    userName={user?.name || "OO"}
                    onNavigateMatch={() => navigate("/chat", { state: surveyData })}
                    onNavigateMain={() => navigate("/home")}
                />
            )}
        </div>
    )
};

export default Survey;
