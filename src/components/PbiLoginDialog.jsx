import { useId } from "react";
import { Link } from "react-router-dom";

export default function PbiLoginDialog({ dialogRef }) {
    const titleId = useId();

    return (
    <dialog ref={dialogRef} aria-labelledby={titleId} className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-md rounded-[24px] border border-gray-200 bg-white px-7 pt-12 pb-6 text-center shadow-xl backdrop:bg-black/25">
        <form method="dialog" className="absolute top-3 left-3">
            <button type="submit" aria-label="닫기" className="grid size-9 cursor-pointer place-items-center rounded-full text-2xl text-gray-600 hover:bg-gray-100">×</button>
        </form>
        <h2 id={titleId} className="text-xl font-semibold text-gray-900">로그인 후 이용해주세요</h2>
        <Link to="/login" onClick={() => dialogRef.current?.close()} className="mt-6 block rounded-xl bg-[#FF8D1B] px-5 py-3.5 font-semibold text-gray-950 hover:bg-orange-400 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-600">
            로그인 하러가기
        </Link>
    </dialog>
    );
}
