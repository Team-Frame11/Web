import { useRef, useState } from "react";
import { createPostReport } from "../api/postReportApi";
import { reasonLabels } from "../pages/admin/postReportLabels";

export default function PostReportButton({ postId, disabled }) {
  const dialogRef = useRef(null);
  const submitting = useRef(false);
  const [reason, setReason] = useState("");
  const [details, setDetails] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState("");

  async function submit(event) {
    event.preventDefault();
    if (submitting.current || receipt) return;
    const trimmed = details.trim();
    if (!Object.hasOwn(reasonLabels, reason) || trimmed.length > 1000 || (reason === "OTHER" && !trimmed)) {
      setError("신고 사유를 선택해 주세요. 기타 사유는 상세 설명을 입력해 주세요.");
      return;
    }

    submitting.current = true;
    setPending(true);
    setError("");
    try {
      await createPostReport(postId, { reason, details: trimmed });
      setReceipt("신고가 접수됐어요.");
      dialogRef.current?.close();
    } catch (err) {
      const status = err.response?.status;
      if (status === 409) {
        setReceipt("이미 신고한 게시물이에요.");
        dialogRef.current?.close();
      } else {
        setError(status === 401
          ? "로그인이 필요해요. 다시 로그인해 주세요."
          : err.response?.data?.message || "신고를 접수하지 못했어요. 잠시 후 다시 시도해 주세요.");
      }
    } finally {
      submitting.current = false;
      setPending(false);
    }
  }

  return (
    <div className="text-right">
      {receipt ? <p role="status" className="text-sm font-medium text-gray-600">{receipt}</p> : (
        <button
          type="button"
          aria-haspopup="dialog"
          disabled={disabled}
          onClick={() => {
            setError("");
            dialogRef.current?.showModal();
          }}
          className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-700 transition hover:bg-red-50 disabled:opacity-50"
        >
          <span aria-hidden="true">⚠︎</span> 게시물 신고하기
        </button>
      )}
      <dialog
        ref={dialogRef}
        aria-labelledby="report-post-title"
        onCancel={(event) => { if (submitting.current) event.preventDefault(); }}
        className="m-auto w-[calc(100%_-_2rem)] max-w-md rounded-2xl border-0 bg-white p-6 text-left text-gray-800 shadow-xl backdrop:bg-black/40"
      >
        <form onSubmit={submit} aria-busy={pending}>
          <h2 id="report-post-title" className="text-lg font-semibold">게시물 신고하기</h2>
          <label className="mt-4 block text-sm font-medium">
            신고 사유
            <select
              value={reason}
              onChange={(event) => { setReason(event.target.value); setError(""); }}
              required
              disabled={pending}
              className="mt-2 block w-full rounded-lg border border-gray-300 bg-white p-2.5"
            >
              <option value="">사유를 선택해 주세요</option>
              {Object.entries(reasonLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
          <label className="mt-4 block text-sm font-medium">
            상세 설명 {reason === "OTHER" ? "(필수)" : "(선택)"}
            <textarea
              value={details}
              onChange={(event) => { setDetails(event.target.value); setError(""); }}
              maxLength={1000}
              required={reason === "OTHER"}
              disabled={pending}
              rows={4}
              className="mt-2 block w-full resize-y rounded-lg border border-gray-300 p-2.5"
            />
          </label>
          {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
          <div className="mt-5 flex justify-end gap-2">
            <button type="button" disabled={pending} onClick={() => dialogRef.current?.close()} className="rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium disabled:opacity-50">
              취소
            </button>
            <button type="submit" disabled={pending} className="rounded-lg bg-red-700 px-4 py-2 text-sm font-medium text-white hover:bg-red-800 disabled:opacity-50">
              {pending ? "신고 중…" : "신고 접수"}
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
