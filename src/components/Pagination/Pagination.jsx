const getPages = (page, total, siblings = 1) => {
    if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);

    const start = Math.max(2, page - siblings);
    const end = Math.min(total - 1, page + siblings);
    const pages = [1];

    if (start > 2) pages.push("...");

    for (let i = start; i <= end; i++) pages.push(i);

    if (end < total - 1) pages.push("...");

    pages.push(total);
    return pages;
};

const Pagination = ({ page, totalPages, onChange }) => (
    <nav className="flex items-center justify-center gap-5 pt-12 pb-16 text-sm">
        <button
            className="cursor-pointer font-light text-[#333] disabled:cursor-default disabled:text-gray-400"
            disabled={page === 1}
            onClick={() => onChange(page - 1)}
        >
            <span className="text-xl font-light align-[-2px]">‹</span> 이전
        </button>
        {getPages(page, totalPages).map((p, i) =>
            p === "..." ? (
                <span key={`d${i}`} className="font-normal text-gray-500">...</span>
            ) : (
                <button
                    key={p}
                    onClick={() => onChange(p)}
                    className={`h-7 w-7 cursor-pointer rounded-full ${
                        p === page ? "bg-[#FF8D1B] font-bold text-white" : "font-semibold text-[#333]"
                    }`}
                >
                    {p}
                </button>
            )
        )}
        <button
            className="cursor-pointer font-light text-[#333] disabled:cursor-default disabled:text-gray-400"
            disabled={page === totalPages}
            onClick={() => onChange(page + 1)}
        >
            다음 <span className="text-xl font-light align-[-2px]">›</span>
        </button>
    </nav>
);

export default Pagination;