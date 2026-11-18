import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { getPostReports } from "../../api/postReportApi";
import Pagination from "../../components/Pagination/Pagination";
import { formatReportDate, reasonLabels, reportErrorMessage, statusLabels } from "./postReportLabels";

const statuses = [["", "전체"], ...Object.entries(statusLabels)];

export default function PostReportList() {
    const [searchParams] = useSearchParams();
    const statusParam = searchParams.get("status");
    const status = Object.hasOwn(statusLabels, statusParam) ? statusParam : "";
    const pageParam = Number(searchParams.get("page"));
    const page = Number.isInteger(pageParam) && pageParam > 0 && pageParam <= 2147483647 ? pageParam : 1;

    return <ReportList key={`${status}:${page}`} status={status} page={page} />;
}

function ReportList({ status, page }) {
    const [, setSearchParams] = useSearchParams();
    const [data, setData] = useState(null);
    const [error, setError] = useState("");
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        const controller = new AbortController();
        getPostReports({ status, page }, controller.signal)
            .then((response) => {
                if (!controller.signal.aborted) setData(response);
            })
            .catch((failure) => {
                if (!controller.signal.aborted) {
                    setError(reportErrorMessage(failure, "신고 목록을 불러오지 못했습니다."));
                }
            });
        return () => controller.abort();
    }, [status, page, attempt]);

    function retry() {
        setError("");
        setAttempt((value) => value + 1);
    }

    function selectPage(nextPage) {
        setSearchParams(listParams(status, nextPage));
    }

    const listSearch = new URLSearchParams(listParams(status, page)).toString();

    return (
        <>
            <nav aria-label="신고 상태" className="mb-5 flex flex-wrap gap-2">
                {statuses.map(([value, label]) => (
                    <Link
                        key={value}
                        to={{ search: new URLSearchParams(listParams(value, 1)).toString() }}
                        aria-current={value === status ? "page" : undefined}
                        className={`rounded-lg px-4 py-2 text-sm font-medium ${value === status
                            ? "bg-orange-100 text-orange-900"
                            : "border border-gray-200 text-gray-700 hover:bg-gray-50"}`}
                    >
                        {label}
                    </Link>
                ))}
            </nav>

            {error ? (
                <div>
                    <p role="alert" className="text-red-700">{error}</p>
                    <button type="button" className="mt-2 underline" onClick={retry}>다시 불러오기</button>
                </div>
            ) : !data ? (
                <p role="status">신고 목록을 불러오고 있습니다.</p>
            ) : data.items.length === 0 ? (
                <div className="rounded-xl border border-gray-200 p-8 text-center">
                    <p>{data.totalElements ? "이 페이지에 표시할 신고가 없습니다." : "선택한 상태에 해당하는 신고가 없습니다."}</p>
                    {page > 1 && <button type="button" className="mt-2 underline" onClick={() => selectPage(1)}>첫 페이지로</button>}
                </div>
            ) : (
                <>
                    <ul className="divide-y divide-gray-200 rounded-xl border border-gray-200">
                        {data.items.map((report) => (
                            <li key={report.id}>
                                <Link
                                    to={{ pathname: String(report.id), search: listSearch }}
                                    className="flex flex-wrap justify-between gap-2 px-5 py-4 hover:bg-orange-50"
                                >
                                    <span>
                                        <span className="font-semibold">{reasonLabels[report.reason]}</span>
                                        <span className="ml-2 text-sm text-gray-600">게시물 #{report.postId}</span>
                                    </span>
                                    <span className="flex flex-wrap gap-3 text-sm text-gray-700">
                                        <span>{statusLabels[report.status]}</span>
                                        <time dateTime={report.createdAt}>{formatReportDate(report.createdAt)}</time>
                                    </span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                    {data.totalPages > 1 && (
                        <Pagination page={page} totalPages={data.totalPages} onChange={selectPage} />
                    )}
                </>
            )}
        </>
    );
}

function listParams(status, page) {
    const params = {};
    if (status) params.status = status;
    if (page > 1) params.page = String(page);
    return params;
}
