import React, { useState, useEffect } from "react";
import CompleteSuccess from "./Complete/CompleteSuccess.jsx";
import CompleteFailure from "./Complete/CompleteFailure.jsx";

const CompleteSurvey = ({
    initialStatus = "success",
    status: controlledStatus,
    surveyData,
    userName = "OO",
    onNavigateMain,
    onNavigateMatch,
    showDevToggle = false,
}) => {
    const [status, setStatus] = useState(() => {
        if (controlledStatus) return controlledStatus;
        if (surveyData?.total !== undefined) {
            return surveyData.total ? "success" : "fail";
        }
        return initialStatus;
    });

    useEffect(() => {
        if (controlledStatus) {
            setStatus(controlledStatus);
        } else if (surveyData?.total !== undefined) {
            setStatus(surveyData.total ? "success" : "fail");
        }
    }, [controlledStatus, surveyData]);

    const isSuccess = status === "success";
    const assessmentId = surveyData?.assessment_id || surveyData?.assessmentId;

    return (
        <div className="relative w-full animate-welcome-blur">
            {isSuccess ? (
                <CompleteSuccess
                    userName={userName}
                    assessmentId={assessmentId}
                    surveyData={surveyData}
                    onNavigateMatch={onNavigateMatch || onNavigateMain}
                    onNavigateMain={onNavigateMain}
                />
            ) : (
                <CompleteFailure userName={userName} onNavigateMain={onNavigateMain} />
            )}

            {showDevToggle && (
                <div className="fixed bottom-4 right-4 z-50 flex items-center gap-2 bg-white/90 backdrop-blur-xs border border-gray-200 p-2 rounded-lg shadow-md text-xs">
                    <span className="text-gray-500 font-medium">상태:</span>
                    <button
                        type="button"
                        onClick={() => setStatus("success")}
                        className={`px-2.5 py-1 rounded cursor-pointer transition-colors ${
                            isSuccess ? "bg-[#FF8D1B] text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                        }`}
                    >
                        성공
                    </button>
                    <button
                        type="button"
                        onClick={() => setStatus("fail")}
                        className={`px-2.5 py-1 rounded cursor-pointer transition-colors ${
                            !isSuccess ? "bg-[#FF8D1B] text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                        }`}
                    >
                        실패
                    </button>
                </div>
            )}
        </div>
    );
};

export { CompleteSuccess, CompleteFailure };
export default CompleteSurvey;
