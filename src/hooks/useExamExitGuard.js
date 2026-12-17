import { useEffect, useRef, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";

export function useExamExitGuard(active, fallbackPath = "/home") {
    const navigate = useNavigate();
    const [showExitPopup, setShowExitPopup] = useState(false);
    const pendingActionRef = useRef(null);
    const isExitingRef = useRef(false);
    const guardPushedRef = useRef(false);

    useEffect(() => {
        if (!active) {
            guardPushedRef.current = false;
            isExitingRef.current = false;
            return;
        }

        if (!guardPushedRef.current) {
            window.history.pushState(
                { ...(window.history.state || {}), __examGuard: true },
                "",
                window.location.href
            );
            guardPushedRef.current = true;
        }

        const handlePopState = () => {
            if (isExitingRef.current) return;

            window.history.pushState(
                { ...(window.history.state || {}), __examGuard: true },
                "",
                window.location.href
            );
            pendingActionRef.current = () => navigate(fallbackPath, { replace: true });
            setShowExitPopup(true);
        };

        const handleBeforeUnload = (e) => {
            if (isExitingRef.current) return;
            e.preventDefault();
            e.returnValue = "";
        };

        window.addEventListener("popstate", handlePopState);
        window.addEventListener("beforeunload", handleBeforeUnload);

        return () => {
            window.removeEventListener("popstate", handlePopState);
            window.removeEventListener("beforeunload", handleBeforeUnload);
        };
    }, [active, fallbackPath, navigate]);

    const requestExit = useCallback(
        (action) => {
            if (!active) {
                if (action) action();
                else navigate(fallbackPath);
                return;
            }
            pendingActionRef.current = action || (() => navigate(fallbackPath, { replace: true }));
            setShowExitPopup(true);
        },
        [active, fallbackPath, navigate]
    );

    const confirmExit = useCallback(() => {
        isExitingRef.current = true;
        setShowExitPopup(false);
        const action = pendingActionRef.current;
        pendingActionRef.current = null;
        if (action) {
            action();
        } else {
            navigate(fallbackPath, { replace: true });
        }
    }, [fallbackPath, navigate]);

    const cancelExit = useCallback(() => {
        pendingActionRef.current = null;
        setShowExitPopup(false);
    }, []);

    return {
        showExitPopup,
        requestExit,
        confirmExit,
        cancelExit,
    };
}

export default useExamExitGuard;
