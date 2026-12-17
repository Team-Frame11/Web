import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import SurveyScreen from "../components/Survey/SurveyScreen.jsx";
import WelcomeSurvey from "../components/Survey/WelcomeSurvey.jsx";
import SurveyGuide from "../components/Survey/SurveyGuide.jsx";
import CompleteSurvey from "../components/Survey/CompleteSurvey.jsx";
import ExitConfirmPopup from "../components/Popup/ExitConfirmPopup.jsx";
import { useExamExitGuard } from "../hooks/useExamExitGuard.js";
import { useAuth } from "../auth/AuthContext.jsx";

const Survey = ({ onAllowChatAccess }) => {
    const navigate = useNavigate();
    const location = useLocation();
    const { user } = useAuth();
    const [surveyData, setSurveyData] = useState({});
    const [pageStep, setPageStep] = useState(() =>
        location.state?.initialStep === "guide" ? "guide" : "start"
    );
    const [isTransitioningToSurvey, setIsTransitioningToSurvey] = useState(false);

    useEffect(() => {
        if (location.state?.initialStep === "guide") {
            setPageStep("guide");
            setIsTransitioningToSurvey(false);
        }
    }, [location.key, location.state]);

    const { showExitPopup, confirmExit, cancelExit } = useExamExitGuard(
        pageStep === "survey",
        "/home"
    );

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
                            const targetAssessmentId =
                                surveyData?.assessment_id ||
                                surveyData?.assessmentId ||
                                sessionStorage.getItem("assessment_id");

                            onAllowChatAccess?.();
                            navigate("/chat", {
                                state: {
                                    assessment_id: targetAssessmentId,
                                    assessmentId: targetAssessmentId,
                                    surveyData,
                                },
                            });
                        }
                    }}
                    onNavigateMain={() => navigate("/home")}
                />
            )}

            {showExitPopup && (
                <ExitConfirmPopup onConfirm={confirmExit} onCancel={cancelExit} />
            )}
        </div>
    )
};

export default Survey;
