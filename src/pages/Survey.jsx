import { useState } from "react";
import { useNavigate } from "react-router-dom";
import SurveyScreen from "../components/Survey/SurveyScreen.jsx";
import WelcomeSurvey from "../components/Survey/WelcomeSurvey.jsx";
import SurveyGuide from "../components/Survey/SurveyGuide.jsx";
import CompleteSurvey from "../components/Survey/CompleteSurvey.jsx";
import { useAuth } from "../auth/AuthContext.jsx";

const Survey = ({ onAllowChatAccess }) => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [surveyData, setSurveyData] = useState({});
    const [pageStep, setPageStep] = useState("start");
    const [isTransitioningToSurvey, setIsTransitioningToSurvey] = useState(false);

    const handleStartSurvey = () => {
        if (isTransitioningToSurvey) return;
        setIsTransitioningToSurvey(true);
        setPageStep("survey");
    };

    return (
        <div className="relative w-full min-h-screen overflow-x-hidden">
            {pageStep === "start" && (
                <WelcomeSurvey onStart={() => setPageStep("guide")} onNavigateMain={() => navigate("/home")} />
            )}
            {(pageStep === "guide" || isTransitioningToSurvey) && (
                <div
                    className={
                        isTransitioningToSurvey
                            ? "fixed inset-0 z-10 pointer-events-none animate-page-out-left"
                            : "w-full"
                    }
                >
                    <SurveyGuide onStart={handleStartSurvey} onNavigateMain={() => navigate("/home")}/>
                </div>
            )}
            {pageStep === "survey" && (
                <div
                    className={
                        isTransitioningToSurvey
                            ? "relative z-20 min-h-screen w-full bg-white animate-page-in-right"
                            : "w-full"
                    }
                    onAnimationEnd={(e) => {
                        if (e.target === e.currentTarget && isTransitioningToSurvey) {
                            setIsTransitioningToSurvey(false);
                        }
                    }}
                >
                    <SurveyScreen
                        onComplete={(data) => {
                            setSurveyData(data);
                            setPageStep("complete");
                        }}
                    />
                </div>
            )}

            {pageStep === "complete" && (
                <CompleteSurvey
                    surveyData={surveyData}
                    userName={user?.name || "OO"}
                    onNavigateMatch={() => {
                        if (surveyData?.total) {
                            onAllowChatAccess?.();
                            navigate("/chat", { state: surveyData });
                        }
                    }}
                    onNavigateMain={() => navigate("/home")}
                />
            )}
        </div>
    )
};

export default Survey;
