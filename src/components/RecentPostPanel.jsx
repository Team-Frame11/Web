import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getPosts } from "../api/postApi";
import useFetch from "../hooks/useFetch";
import SafeImage from "./SafeImage/SafeImage";

const relativeTime = new Intl.RelativeTimeFormat("ko", { numeric: "always" });
const dateFormat = new Intl.DateTimeFormat("ko-KR", { timeZone: "Asia/Seoul", dateStyle: "medium" });
const loadLatestPosts = () => getPosts({ dateOrder: "최신순", page: 1, size: 4 });

function toReportTimestamp(value) {
    if (typeof value !== "string") return NaN;
    const date = value.trim();
    // The server currently returns its UTC timestamps without an offset.
    const utcDate = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?$/.test(date)
        ? `${date}Z`
        : date;
    return Date.parse(utcDate);
}

function formatReportedTime(value, now) {
    const timestamp = toReportTimestamp(value);
    if (!Number.isFinite(timestamp)) return null;
    const minutes = Math.max(0, Math.floor((now - timestamp) / 60000));
    let label = "방금 전";
    if (minutes >= 7 * 24 * 60) label = dateFormat.format(timestamp);
    else if (minutes >= 24 * 60) label = relativeTime.format(-Math.floor(minutes / (24 * 60)), "day");
    else if (minutes >= 60) label = relativeTime.format(-Math.floor(minutes / 60), "hour");
    else if (minutes > 0) label = relativeTime.format(-minutes, "minute");
    return { label, dateTime: new Date(timestamp).toISOString() };
}

export default function RecentPostPanel() {
    const [retry, setRetry] = useState(0);
    const [now, setNow] = useState(Date.now);
    const { data, loading, error } = useFetch(loadLatestPosts, [retry]);
    const items = data?.items ?? [];

    useEffect(() => {
        const timer = window.setInterval(() => setNow(Date.now()), 60000);
        return () => window.clearInterval(timer);
    }, []);

    return (
        <section aria-labelledby="recent-posts-heading" className="mt-8 min-w-0">
            <h2 id="recent-posts-heading" className="mb-4 text-2xl font-bold md:text-3xl">최근 실종·발견</h2>
            <div className="rounded-3xl border border-gray-200 p-4 shadow-sm md:p-7">
                <div className="flex justify-end">
                    <Link to="/post" className="shrink-0 text-sm font-semibold text-orange-700 hover:underline">
                        전체 보기 <span aria-hidden="true">→</span>
                    </Link>
                </div>

                {loading ? (
                    <p role="status" className="my-auto py-8 text-center text-sm text-gray-500">게시글을 불러오는 중이에요.</p>
                ) : error ? (
                    <div className="my-auto py-8 text-center text-sm text-gray-600">
                        <p>게시글을 불러오지 못했어요.</p>
                        <button type="button" onClick={() => setRetry((n) => n + 1)} className="mt-2 font-semibold text-orange-700 underline">
                            다시 시도
                        </button>
                    </div>
                ) : items.length === 0 ? (
                    <p className="my-auto py-8 text-center text-sm text-gray-500">아직 등록된 제보가 없어요.</p>
                ) : (
                    <ul className="mt-5 grid gap-4 md:grid-cols-2">
                        {items.slice(0, 4).map((post) => {
                            const status = post.type?.trim();
                            const found = status === "발견";
                            const lost = status === "실종";
                            const animal = [post.color?.trim(), post.breed?.trim() || "동물"].filter(Boolean).join(" ");
                            const title = found ? `${animal} 발견했어요` : lost ? `${animal} 찾습니다` : animal;
                            const time = formatReportedTime(post.createdAt ?? post.date, now);
                            const location = post.location?.trim();

                            return (
                                <li key={post.id}>
                                    <Link
                                        to={`/post/${encodeURIComponent(post.id)}`}
                                        className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-lg bg-gray-50 p-3 text-inherit no-underline hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-orange-500"
                                    >
                                        <SafeImage src={post.imageUrl} alt="" className="size-14 shrink-0 rounded-lg object-cover sm:size-16" />
                                        <div className="min-w-0">
                                            <span className={`inline-block rounded-full px-2 py-0.5 text-[11px] font-semibold ${found ? "bg-blue-50 text-blue-700" : lost ? "bg-orange-50 text-orange-800" : "bg-gray-100 text-gray-700"}`}>
                                                {status || "제보"}
                                            </span>
                                            <p className="truncate text-sm leading-5 font-semibold text-gray-900" title={title}>{title}</p>
                                            {(location || time) && (
                                                <p className="flex items-center gap-1 truncate text-xs text-gray-600">
                                                    {location && <span className="truncate">{location}</span>}
                                                    {location && time && <span aria-hidden="true">·</span>}
                                                    {time && <time dateTime={time.dateTime} className="shrink-0">{time.label}</time>}
                                                </p>
                                            )}
                                        </div>
                                        <span aria-hidden="true" className="text-lg text-gray-400">›</span>
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                )}
            </div>
        </section>
    );
}
