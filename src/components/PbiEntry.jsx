import { useQuery } from "@tanstack/react-query";
import { Link, Navigate } from "react-router-dom";
import { getRecommendationStatus } from "../api/matchApi";
import { useAuth } from "../auth/AuthContext";

const RETAKE_DELAY = 720 * 60 * 60 * 1000;
const MAX_TIMER_DELAY = 2_147_000_000;
const dateFormat = new Intl.DateTimeFormat("ko-KR", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Seoul",
});

function retryTime(status) {
    return Date.parse(status?.lastCompletedAt) + RETAKE_DELAY;
}

export default function PbiEntry({ children }) {
    const { isAuthLoading, isLoggedIn, user } = useAuth();
    const status = useQuery({
        queryKey: ["pbiStatus", user?.userId],
        queryFn: getRecommendationStatus,
        enabled: isLoggedIn,
        staleTime: 0,
        refetchOnMount: "always",
        refetchOnWindowFocus: (query) => query.state.data?.isCheck === true,
        refetchInterval: (query) => {
            const data = query.state.data;
            const next = retryTime(data);
            if (!data?.isCheck || !Number.isFinite(next)) return false;
            const remaining = next - Date.now();
            return remaining > 0 ? Math.min(Math.max(remaining, 1000), MAX_TIMER_DELAY) : 30_000;
        },
        retry: false,
    });

    if ((!isAuthLoading && !isLoggedIn) || status.error?.response?.status === 401) {
        return <Navigate to="/login" replace />;
    }

    if (isAuthLoading || status.isPending || (status.isFetching && !status.isFetchedAfterMount)) {
        return <p role="status" className="py-24 text-center text-gray-600">검사 상태를 확인하고 있어요.</p>;
    }

    if (status.isError) {
        return (
            <div className="px-6 py-24 text-center text-gray-700">
                <p role="alert">검사 상태를 불러오지 못했어요.</p>
                <button type="button" onClick={() => status.refetch()} className="mt-4 cursor-pointer underline">
                    다시 확인하기
                </button>
            </div>
        );
    }

    const { isCheck, lastCompletedAt } = status.data;
    if (!isCheck) return children;

    const next = retryTime(status.data);
    return (
        <div className="mx-auto max-w-lg space-y-4 px-6 py-24 text-center text-gray-700">
            <h1 className="text-2xl font-semibold text-gray-900">PBI 검사를 완료했어요</h1>
            <p>완료 후 30일이 지나면 다시 검사할 수 있어요.</p>
            {Number.isFinite(next) && (
                <dl className="space-y-2">
                    <div><dt className="font-medium">마지막 검사 완료</dt><dd>{dateFormat.format(new Date(lastCompletedAt))}</dd></div>
                    <div><dt className="font-medium">재검사 가능 시각</dt><dd>{dateFormat.format(next)} (한국 시간)</dd></div>
                </dl>
            )}
            <div className="flex justify-center gap-5">
                <Link to="/match" state={{ previous: true }} className="font-semibold text-orange-700 underline">이전 결과 보기</Link>
                <Link to="/home" className="underline">홈으로</Link>
            </div>
        </div>
    );
}
