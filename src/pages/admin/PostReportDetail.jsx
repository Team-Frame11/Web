import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { getPostReport, processPostReport } from "../../api/postReportApi";
import Button from "../../components/Button/Button";
import SafeImage from "../../components/SafeImage/SafeImage";
import { formatReportDate, reasonLabels, reportErrorMessage, statusLabels } from "./postReportLabels";

export default function PostReportDetail() {
    const { reportId } = useParams();
    const { search } = useLocation();

    return (
        <>
            <Link to={{ pathname: "/admin/post-reports", search }} className="mb-5 inline-block text-sm underline">
                신고 목록으로
            </Link>
            <ReportDetail key={reportId} reportId={reportId} />
        </>
    );
}

function ReportDetail({ reportId }) {
    const [report, setReport] = useState(null);
    const [lookupError, setLookupError] = useState("");
    const [attempt, setAttempt] = useState(0);
    const [status, setStatus] = useState("");
    const [adminNote, setAdminNote] = useState("");
    const [saving, setSaving] = useState(false);
    const [saveError, setSaveError] = useState("");
    const [saved, setSaved] = useState(false);

    useEffect(() => {
        const controller = new AbortController();
        getPostReport(reportId, controller.signal)
            .then((response) => {
                if (!controller.signal.aborted) setReport(response);
            })
            .catch((error) => {
                if (!controller.signal.aborted) {
                    setLookupError(reportErrorMessage(error, "신고 상세를 불러오지 못했습니다."));
                }
            });
        return () => controller.abort();
    }, [reportId, attempt]);

    async function save(event) {
        event.preventDefault();
        if (!status || saving) return;

        setSaving(true);
        setSaveError("");
        try {
            setReport(await processPostReport(reportId, { status, adminNote: adminNote.trim() || null }));
            setSaved(true);
        } catch (error) {
            const responseStatus = error.response?.status;
            setSaveError(reportErrorMessage(error, "처리 결과를 저장하지 못했습니다. 다시 시도해 주세요."));
            if ([401, 403, 404, 409].includes(responseStatus)) {
                setReport(null);
                setAttempt((value) => value + 1);
            }
        } finally {
            setSaving(false);
        }
    }

    if (lookupError) {
        return (
            <>
                <p role="alert" className="text-red-700">{lookupError}</p>
                <button
                    type="button"
                    className="mt-2 underline"
                    onClick={() => {
                        setLookupError("");
                        setAttempt((value) => value + 1);
                    }}
                >
                    다시 불러오기
                </button>
            </>
        );
    }

    return (
        <>
            {saved && <p role="status" className="mb-4 text-green-800">처리 결과를 저장했습니다.</p>}
            {saveError && <p role="alert" className="mb-4 text-red-700">{saveError}</p>}
            {!report ? (
                <p role="status">신고 상세를 불러오고 있습니다.</p>
            ) : (
                <>
                    <section className="mb-4 rounded-xl border border-gray-200 p-5">
                        <h2 className="mb-2 text-lg font-semibold">신고 #{report.id}</h2>
                        <p className="text-sm text-gray-700">
                            {statusLabels[report.status]} · 신고자 #{report.reporterId} ·{" "}
                            <time dateTime={report.createdAt}>{formatReportDate(report.createdAt)}</time>
                        </p>
                        <h3 className="mt-4 font-medium">{reasonLabels[report.reason]}</h3>
                        {report.details && <p className="mt-1 whitespace-pre-wrap break-words">{report.details}</p>}
                    </section>

                    <section className="mb-4 rounded-xl border border-gray-200 p-5">
                        <h2 className="mb-2 text-lg font-semibold">대상 게시물 #{report.postId}</h2>
                        {report.post ? (
                            <>
                                <Link to={`/post/${report.postId}`} className="text-sm underline">
                                    {[report.post.type, report.post.breed].filter(Boolean).join(" · ")} 게시물 보기
                                </Link>
                                {report.post.imageUrl && (
                                    <SafeImage src={report.post.imageUrl} alt="신고된 게시물 사진" className="mt-3 max-h-64 max-w-full rounded-lg object-contain" />
                                )}
                                <p className="mt-2 whitespace-pre-wrap break-words">{report.post.content}</p>
                            </>
                        ) : (
                            <p className="text-gray-700">삭제된 게시물입니다.</p>
                        )}
                    </section>

                    <section className="rounded-xl border border-gray-200 p-5">
                        <h2 className="mb-3 text-lg font-semibold">처리 결과</h2>
                        {report.status === "RECEIVED" ? (
                            <form onSubmit={save} className="grid gap-3">
                                <div className="grid gap-1 text-sm">
                                    <label htmlFor="report-status" className="font-medium">상태</label>
                                    <select
                                        id="report-status"
                                        className="rounded-lg border border-gray-300 p-2"
                                        value={status}
                                        disabled={saving}
                                        required
                                        onChange={(event) => setStatus(event.target.value)}
                                    >
                                        <option value="" disabled>상태 선택</option>
                                        <option value="RESOLVED">처리 완료</option>
                                        <option value="REJECTED">기각</option>
                                    </select>
                                </div>
                                <div className="grid gap-1 text-sm">
                                    <label htmlFor="report-admin-note" className="font-medium">관리자 메모</label>
                                    <textarea
                                        id="report-admin-note"
                                        className="rounded-lg border border-gray-300 p-2"
                                        rows={4}
                                        maxLength={1000}
                                        value={adminNote}
                                        disabled={saving}
                                        onChange={(event) => setAdminNote(event.target.value)}
                                    />
                                </div>
                                <Button type="submit" text={saving ? "저장 중…" : "처리 결과 저장"} arrow={false} disabled={saving} />
                            </form>
                        ) : (
                            <>
                                <p>{statusLabels[report.status]} · 관리자 #{report.processedByUserId} ·{" "}
                                    <time dateTime={report.processedAt}>{formatReportDate(report.processedAt)}</time>
                                </p>
                                {report.adminNote && <p className="mt-2 whitespace-pre-wrap break-words">{report.adminNote}</p>}
                            </>
                        )}
                    </section>
                </>
            )}
        </>
    );
}
