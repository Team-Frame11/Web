import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import commentIcon from "../assets/ui/comment.svg";
import settingsIcon from "../assets/ui/settings.svg";
import {
  createComment,
  createPost as createPostRequest,
  deletePost as deletePostRequest,
  getComments,
  getPost,
  getPosts,
  MAX_POST_IMAGE_SIZE,
} from "../api/postApi";
import { useAuth } from "../auth/AuthContext";
import PostReportButton from "../components/PostReportButton.jsx";
const FILTERS = [
  {
    key: "period",
    label: "최근 1년",
    options: ["최근 1년", "최근 6개월", "최근 1개월", "전체 기간"],
  },
  {
    key: "location",
    label: "모든 지역",
    options: ["모든 지역", "서울", "경기", "인천", "대전", "대구", "부산"],
  },
  {
    key: "breed",
    label: "모든 종",
    options: ["모든 종", "강아지", "고양이", "기타"],
  },
];

// 게시글 작성 폼에서 공통으로 사용하는 입력창 스타일입니다.
const FORM_CONTROL_CLASS =
  "mt-2 block h-10 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-800 outline-none focus:border-orange-400";

function formatPhoneNumber(value) {
  const digits = value.replace(/\D/g, "").slice(0, 11);

  if (digits.length <= 3) return digits;
  if (digits.length <= 7) return `${digits.slice(0, 3)}-${digits.slice(3)}`;
  return `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7)}`;
}

function formatWeightInput(value) {
  const [whole, ...fraction] = value.replace(/[^0-9.]/g, "").split(".");
  return fraction.length ? `${whole || "0"}.${fraction.join("")}` : whole;
}

function formatPostDate(value) {
  if (typeof value !== "string" || !value.trim()) return "정보 없음";
  const date = value.trim();
  const calendarDate = date.match(/^\d{4}-\d{2}-\d{2}(?=T|\s|$)/)?.[0];
  return calendarDate ? calendarDate.replaceAll("-", ".") : date;
}

function formatPostDetailValue(fieldName, value) {
  if (fieldName === "date") return formatPostDate(value);
  if (value == null || value === "") return "정보 없음";
  if (fieldName === "weight") return `${String(value).replace(/kg$/i, "").trim()}kg`;
  return value;
}

// 날짜 입력의 기본값은 UTC가 아닌 사용자의 오늘 날짜를 사용합니다.
function initialPost() {
  const now = new Date();
  const date = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, "0"), String(now.getDate()).padStart(2, "0")].join("-");
  return { breed: "", gender: "", age: "", weight: "", color: "", comment: "", date, location: "", contact: "", content: "", type: "발견" };
}

// 페이지 수가 많아도 현재 위치 주변의 버튼만 표시합니다.
function pageNumbers(current, total) {
  const pages = [...new Set([1, total, ...Array.from({ length: 5 }, (_, i) => current - 2 + i)])]
    .filter((page) => page >= 1 && page <= total).sort((a, b) => a - b);
  return pages.flatMap((page, i) => i > 0 && page - pages[i - 1] > 1 ? [`gap-${page}`, page] : [page]);
}

function PostImage({ src, alt, className, fallback }) {
  const [failed, setFailed] = useState(false);
  if (!src) return fallback;
  if (failed) return <p className="p-4 text-center text-sm text-gray-500">사진을 불러올 수 없습니다.</p>;
  return <img src={src} alt={alt} className={className} onError={() => setFailed(true)} />;
}

// 필터 선택 드롭다운
function Dropdown({ label, value, options, onChange, className = "" }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function closeOnOutsideClick(event) {
      if (!dropdownRef.current?.contains(event.target)) setIsOpen(false);
    }
    function closeOnEscape(event) {
      if (event.key === "Escape") setIsOpen(false);
    }
    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  return (
    <div ref={dropdownRef} className={`relative ${className}`}>
      <button
        type="button"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((wasOpen) => !wasOpen)}
        className={`flex h-9 w-full items-center justify-between gap-3 rounded-full border bg-white px-4 text-xs text-gray-700 outline-none transition-colors hover:border-orange-400 focus-visible:ring-2 focus-visible:ring-orange-200 sm:text-sm ${isOpen ? "border-orange-400" : "border-gray-300"}`}
      >
        <span className="truncate">{value}</span>
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          className={`h-4 w-4 shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m3 6 5 5 5-5" />
        </svg>
      </button>
      {isOpen && (
        <ul
          role="listbox"
          aria-label={label}
          className="absolute left-0 top-[calc(100%+8px)] z-40 max-h-64 min-w-full overflow-y-auto rounded-xl border border-gray-100 bg-white p-1.5 shadow-[0_8px_24px_rgba(0,0,0,0.14)]"
        >
          {options.map((option) => (
            <li key={option} role="option" aria-selected={value === option}>
              <button
                type="button"
                onClick={() => {
                  onChange(option);
                  setIsOpen(false);
                }}
                className={`w-full whitespace-nowrap rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${value === option ? "bg-orange-50 font-semibold text-orange-600" : "text-gray-700 hover:bg-gray-50"}`}
              >
                {option}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// 목록에 표시되는 게시글 카드
function AnimalCard({ post, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="min-w-0 cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-400"
    >
      <div
        className={`relative flex aspect-4/3 items-center justify-center overflow-hidden rounded-lg bg-gradient-to-br ${post.tone}`}
      >
        <PostImage
            key={post.imageUrl}
            src={post.imageUrl}
            alt={post.breed}
            className="h-full w-full object-cover"
            fallback={<span
            aria-hidden="true"
            className="text-[5.5rem] drop-shadow-sm sm:text-[7rem]"
          >
            {post.emoji}
          </span>}
        />
      </div>
      <div className="mt-2 flex items-center justify-between gap-1">
        <p className="truncate text-[13px] font-semibold text-[#333] sm:text-sm">
          <span
            className={post.type === "발견" ? "text-[#f28b21]" : "text-[#555]"}
          >
            {post.type}
          </span>
          <span className="mx-1">·</span>
          {post.breed}
        </p>
        <span
          className="flex shrink-0 items-center gap-1 text-[11px] text-gray-500"
          aria-label={post.commentCount == null ? "댓글 수 확인 중이거나 알 수 없음" : `댓글 ${post.commentCount}개`}
        >
          <img
            src={commentIcon}
            alt=""
            aria-hidden="true"
            className="h-3 w-3 object-contain"
          />
          {post.commentCount ?? "—"}
        </span>
      </div>
      <dl className="mt-1 space-y-0.5 text-[10px] leading-4 text-gray-500 sm:text-[11px]">
        <div className="flex gap-2">
          <dt className="shrink-0">등록일</dt>
          <dd>{formatPostDate(post.date)}</dd>
        </div>
        <div className="truncate">
          {post.breed} | {post.gender} | {post.age}
        </div>
        <div className="truncate">
          {post.type} · {post.color} · {post.comment}
        </div>
        <div className="truncate">마지막 장소 · {post.location}</div>
      </dl>
    </button>
  );
}

// 게시글 상세와 댓글 영역
function PostDetail({ post: fallbackPost, postId }) {
  const navigate = useNavigate();
  const { user, isLoggedIn, isAuthLoading } = useAuth();
  const deleteDialogRef = useRef(null);
  const [deletePending, setDeletePending] = useState(false);
  const [deleteMessage, setDeleteMessage] = useState("");
  const [post, setPost] = useState(fallbackPost);
  const isAdmin = isLoggedIn && user?.role === "ADMIN";
  const canDelete = isAdmin && post?.canDelete !== false;
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState("");
  const [commentMessage, setCommentMessage] = useState("");
  const [commentPending, setCommentPending] = useState(false);
  const [detailLoading, setDetailLoading] = useState(true);
  const [detailMessage, setDetailMessage] = useState("");
  const [commentsLoading, setCommentsLoading] = useState(true);
  const [commentsError, setCommentsError] = useState("");
  const [reloadVersion, setReloadVersion] = useState(0);
  useEffect(() => {
    if (isAuthLoading) return undefined;
    let active = true;
    getPost(postId)
      .then((result) => {
        if (active && result) {
          setPost(result);
          setDetailMessage("");
        }
      })
      .catch((error) => {
        if (active) setDetailMessage(error.response?.data?.message || "게시물을 불러오지 못했습니다.");
      })
      .finally(() => { if (active) setDetailLoading(false); });
    getComments(postId)
      .then((result) => {
        if (active) {
          setComments(result);
          setCommentsError("");
        }
      })
      .catch((error) => {
        if (active) setCommentsError(error.response?.data?.message || "댓글을 불러오지 못했습니다.");
      })
      .finally(() => { if (active) setCommentsLoading(false); });
    return () => {
      active = false;
    };
  }, [postId, reloadVersion, isLoggedIn, isAuthLoading]);
  async function submitComment(event) {
    event.preventDefault();
    if (commentPending || commentsLoading) return;
    const content = commentText.trim();
    if (!content) {
      setCommentMessage("댓글 내용을 입력해 주세요.");
      return;
    }
    if (!isLoggedIn) {
      setCommentMessage("댓글 작성은 로그인 후 이용할 수 있습니다.");
      return;
    }
    setCommentPending(true);
    setCommentMessage("");
    try {
      await createComment(postId, content);
      setCommentText("");
      try {
        setComments(await getComments(postId));
        setCommentsError("");
      } catch {
        setCommentsError("댓글은 등록되었지만 목록을 갱신하지 못했습니다. 다시 불러와 주세요.");
      }
    } catch (error) {
      setCommentMessage(
        error.response?.data?.message ||
          error.message || "댓글 등록에 실패했습니다. 잠시 후 다시 시도해 주세요.",
      );
    } finally {
      setCommentPending(false);
    }
  }

  // 서버가 삭제에 성공한 경우에만 상세를 닫고 목록을 다시 조회합니다.
  async function handleDelete(event) {
    event.preventDefault();
    if (deletePending || !canDelete) return;
    setDeletePending(true);
    setDeleteMessage("");
    try {
      await deletePostRequest(postId);
      deleteDialogRef.current?.close();
      navigate("/post", { replace: true });
    } catch (error) {
      setDeleteMessage(
        error.response?.data?.message ||
        (error.response?.status === 403
          ? "이 게시물을 삭제할 권한이 없습니다."
          : "게시물을 삭제하지 못했습니다. 잠시 후 다시 시도해 주세요."),
      );
    } finally {
      setDeletePending(false);
    }
  }
  if (detailLoading && !post)
    return (
      <section className="min-h-[60vh] p-10 text-center text-gray-500">
        게시물을 불러오는 중입니다…
      </section>
    );
  if (!post) return <section className="min-h-[60vh] p-10 text-center"><p role="alert">{detailMessage || "게시물을 찾을 수 없습니다."}</p><button type="button" onClick={() => navigate("/post")} className="mt-4 text-orange-500">목록으로</button></section>;
  const detailFields = [
    ["breed", "종"],
    ["gender", "성별"],
    ["age", "나이"],
    ["weight", "몸무게"],
    ["color", "색"],
    ["comment", "특징"],
    ["date", "제보 등록 날짜"],
    ["location", "장소"],
    ["contact", "연락처"],
  ];
  return (
    <section className="min-h-[60vh] bg-[#F8F8F8] px-4 py-8 sm:px-8 sm:py-12">
      <article className="mx-auto max-w-5xl rounded-2xl border border-[#eee] bg-white p-5 sm:p-8">
        <div className="mb-5 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate("/post")}
          className="text-sm text-gray-500 hover:text-orange-500"
        >
          ← 목록으로
        </button>
        {isLoggedIn && !isAdmin && <PostReportButton postId={postId} disabled={detailLoading} />}
        {canDelete && (
          <button
            type="button"
            disabled={detailLoading || commentPending || deletePending}
            aria-haspopup="dialog"
            onClick={() => {
              setDeleteMessage("");
              deleteDialogRef.current?.showModal();
            }}
            className="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
          >
            게시물 삭제
          </button>
        )}
        </div>
        {detailMessage && <p role="alert" className="mb-4 text-sm text-amber-700">{detailMessage}</p>}
        <div className="grid gap-8 md:grid-cols-2">
          <div
            className={`flex aspect-square items-center justify-center rounded-xl bg-gradient-to-br ${post.tone || "from-orange-100 to-amber-100"} text-9xl`}
          >
            <PostImage
                key={post.imageUrl}
                src={post.imageUrl}
                alt={post.breed}
                className="h-full w-full rounded-xl object-cover"
                fallback={post.emoji || "🐾"}
            />
          </div>
          <div>
            <p className="text-sm font-semibold text-orange-500">{post.type}</p>
            <h1 className="mb-5 mt-1 text-2xl font-bold">{post.breed}</h1>
            <dl className="divide-y divide-gray-100 border-y border-gray-100">
              {detailFields.map(([fieldName, label]) => (
                <div
                  key={fieldName}
                  className="grid grid-cols-[7rem_1fr] gap-2 py-3 text-sm"
                >
                  <dt className="text-gray-500">{label}</dt>
                  <dd className="break-words text-gray-800">
                    {formatPostDetailValue(fieldName, post[fieldName])}
                  </dd>
                </div>
              ))}
            </dl>
            <h2 className="mt-6 font-bold">상세 내용</h2>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-gray-600">
              {post.content}
            </p>
          </div>
        </div>
        <section className="mt-8 border-t border-gray-100 pt-6">
          <h2 className="font-bold">
            댓글 <span className="text-orange-500">{comments.length}</span>
          </h2>
          <ul className="mt-3 divide-y divide-gray-100">
            {comments.map((item, index) => (
              <li key={item.id ?? `comment-${index}`} className="py-3">
                <p className="whitespace-pre-wrap break-words text-sm text-gray-800">{item.content}</p>
                <p className="mt-1 text-xs text-gray-400">
                  {[
                    item.nickname,
                    item.author?.nickname,
                    item.authorNickname,
                    typeof item.author === "string" ? item.author : item.author?.name,
                    item.author?.username,
                  ].find((name) => typeof name === "string" && name.trim())?.trim() ?? "사용자"}
                  {item.createdAt
                    ? ` · ${String(item.createdAt).slice(0, 10)}`
                    : ""}
                </p>
              </li>
            ))}
          </ul>
          {commentsLoading && <p className="py-4 text-sm text-gray-500">댓글을 불러오는 중입니다…</p>}
          {commentsError && <div role="alert" className="py-4 text-sm text-amber-700"><p>{commentsError}</p><button type="button" onClick={() => { setCommentsError(""); setDetailMessage(""); setCommentsLoading(true); setReloadVersion((value) => value + 1); }} className="mt-2 text-orange-500">다시 불러오기</button></div>}
          {!commentsLoading && !commentsError && !comments.length && (
            <p className="py-4 text-sm text-gray-500">아직 댓글이 없습니다.</p>
          )}
          <form
            onSubmit={submitComment}
            className="mt-3 flex flex-col gap-2 sm:flex-row"
          >
            <input
              value={commentText}
              onChange={(event) => setCommentText(event.target.value)}
              maxLength={500}
              disabled={!isLoggedIn || commentPending || commentsLoading}
              placeholder={
                isLoggedIn
                  ? "댓글을 입력해 주세요."
                  : "로그인 후 댓글을 작성할 수 있습니다."
              }
              aria-label="댓글 내용"
              className="h-11 min-w-0 flex-1 rounded-lg border border-gray-200 px-3 text-sm outline-none focus:border-orange-400"
            />
            <button
              type="submit"
              disabled={!isLoggedIn || commentPending || commentsLoading}
              className="h-11 rounded-lg bg-orange-500 px-5 text-sm font-semibold text-white disabled:opacity-50"
            >
              등록
            </button>
          </form>
          {commentMessage && (
            <p role="alert" className="mt-2 text-sm text-red-500">
              {commentMessage}
            </p>
          )}
        </section>
      </article>
      {canDelete && <dialog
        ref={deleteDialogRef}
        aria-labelledby="delete-post-title"
        aria-describedby="delete-post-description"
        onCancel={(event) => { if (deletePending) event.preventDefault(); }}
        className="m-auto w-[calc(100%_-_2rem)] max-w-sm rounded-2xl border-0 bg-white p-6 text-gray-800 shadow-xl backdrop:bg-black/40"
      >
        <form onSubmit={handleDelete} aria-busy={deletePending}>
          <h2 id="delete-post-title" className="text-lg font-semibold">게시물을 삭제하시겠습니까?</h2>
          <p id="delete-post-description" className="mt-3 text-sm leading-6 text-gray-500">삭제하면 게시물 목록에서 사라집니다.</p>
          {deleteMessage && <p role="alert" className="mt-3 text-sm text-red-600">{deleteMessage}</p>}
          <div className="mt-6 flex justify-end gap-2">
            <button
              type="button"
              disabled={deletePending}
              onClick={() => deleteDialogRef.current?.close()}
              className="rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium disabled:opacity-50"
            >취소</button>
            <button
              type="submit"
              disabled={deletePending}
              className="rounded-lg bg-red-500 px-4 py-2 text-sm font-medium text-white hover:bg-red-600 disabled:opacity-50"
            >{deletePending ? "삭제 중…" : "삭제"}</button>
          </div>
        </form>
      </dialog>}
    </section>
  );
}

function Post() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { isLoggedIn, isAuthLoading } = useAuth();
  const imageInputRef = useRef(null);
  const [image, setImage] = useState(null);
  const imagePreview = useMemo(
    () => (image ? URL.createObjectURL(image) : ""),
    [image],
  );
  const [posts, setPosts] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterValues, setFilterValues] = useState({
    period: "최근 1년",
    location: "모든 지역",
    breed: "모든 종",
  });
  const [filterOpen, setFilterOpen] = useState(false);
  const [sortOrder, setSortOrder] = useState("최신순");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageCount, setPageCount] = useState(1);
  const [listMessage, setListMessage] = useState("");
  const [listLoading, setListLoading] = useState(true);
  const [listVersion, setListVersion] = useState(0);
  const [createPending, setCreatePending] = useState(false);
  const [createMessage, setCreateMessage] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [newPost, setNewPost] = useState(initialPost);
  const pageSize = 12;
  const visiblePosts = posts;
  const selectedPost = posts.find((post) => post.id === id);

  useEffect(() => {
    return () => {
      if (imagePreview) URL.revokeObjectURL(imagePreview);
    };
  }, [imagePreview]);

  // 필터·검색·페이지 또는 로그인 상태가 바뀌면 목록을 다시 조회합니다.
  useEffect(() => {
    if (id || isAuthLoading) return undefined;

    let active = true;
    const commentRequests = new AbortController();
    const timer = window.setTimeout(
      async () => {
        setListLoading(true);
        setListMessage("");
        try {
          const result = await getPosts({
            ...filterValues,
            dateOrder: sortOrder,
            search: searchTerm.trim(),
            page: currentPage,
            size: pageSize,
          });
          if (!active) return;
          const totalPages = Math.max(1, result.totalPages || 1);
          if (currentPage > totalPages) {
            setCurrentPage(totalPages);
            return;
          }
          const pagePosts = result.items.map((post) => ({
            ...post,
            id: String(post.id),
            commentCount: Number.isInteger(post.commentCount) && post.commentCount >= 0
              ? post.commentCount
              : null,
            emoji: /강아지|견|개/.test(post.breed || "") ? "🐶" : "🐱",
            tone: "from-orange-100 to-amber-100",
          }));
          setPosts(pagePosts);

          // 목록 API에 댓글 수가 없는 게시글만 현재 페이지에서 별도로 조회합니다.
          for (const post of pagePosts) {
            if (post.commentCount != null) continue;
            getComments(post.id, { signal: commentRequests.signal })
              .then((comments) => {
                if (active) {
                  setPosts((current) => current.map((item) =>
                    item.id === post.id ? { ...item, commentCount: comments.length } : item,
                  ));
                }
              })
              .catch(() => {
                // 확인하지 못한 수를 0으로 표시하지 않습니다.
              });
          }
          setPageCount(totalPages);
          setListMessage("");
        } catch (error) {
          if (!active) return;
          setPosts([]);
          setPageCount(1);
          setListMessage(error.response?.data?.message || error.message || "게시물 목록을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.");
        } finally {
          if (active) setListLoading(false);
        }
      },
      searchTerm ? 300 : 0,
    );
    return () => {
      active = false;
      window.clearTimeout(timer);
      commentRequests.abort();
    };
  }, [id, filterValues, sortOrder, searchTerm, currentPage, listVersion, isLoggedIn, isAuthLoading]);

  if (id) return <PostDetail key={id} post={selectedPost} postId={id} />;

  function updateFilter(key, value) {
    setFilterValues((previousValues) => ({ ...previousValues, [key]: value }));
    setCurrentPage(1);
  }

  // 작성 폼 데이터를 API로 보내고, 성공하면 목록 화면에 반영합니다.
  async function createPost(event) {
    event.preventDefault();
    if (createPending || !isLoggedIn) return;
    if (!image) {
      setCreateMessage("사진을 선택해 주세요.");
      imageInputRef.current?.focus();
      return;
    }
    setCreatePending(true);
    setCreateMessage("");
    try {
      await createPostRequest(newPost, image);
      // 등록 후 목록을 다시 조회하여 필터·정렬·페이지 수를 서버와 맞춥니다.
      setCurrentPage(1);
      setListVersion((value) => value + 1);
      setCreateOpen(false);
      setImage(null);
      setNewPost(initialPost());
    } catch (error) {
      setCreateMessage(
        error.response?.data?.message ||
          error.message || "게시물 등록에 실패했습니다. 로그인 상태와 서버 연결을 확인해 주세요.",
      );
    } finally {
      setCreatePending(false);
    }
  }

  const formFields = [
    ["breed", "종 / 품종"],
    ["gender", "성별"],
    ["age", "나이"],
    ["weight", "몸무게"],
    ["color", "색"],
    ["comment", "특징"],
    ["date", "제보 등록 날짜"],
    ["location", "장소"],
    ["contact", "연락처"],
  ];

  return (
    <section className="min-h-[70vh] bg-white px-4 py-8 text-[#333] sm:px-8 lg:px-10">
      <div className="mx-auto max-w-[1440px]">
        <div className="mb-7 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setFilterOpen((isOpen) => !isOpen)}
              aria-label="필터 열기"
              aria-expanded={filterOpen}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-gray-300 text-gray-600 transition hover:border-orange-400 hover:text-orange-500"
            >
              <img
                src={settingsIcon}
                alt=""
                aria-hidden="true"
                className="h-5 w-5 object-contain"
              />
            </button>
            {FILTERS.map((filter) => (
              <Dropdown
                key={filter.key}
                label={filter.label}
                value={filterValues[filter.key]}
                options={filter.options}
                onChange={(value) => updateFilter(filter.key, value)}
                className="w-[min(38vw,140px)]"
              />
            ))}
          </div>
          <div className="flex min-w-0 flex-wrap items-center justify-end gap-2 xl:flex-nowrap xl:flex-none">
            <Dropdown
              label="정렬"
              value={sortOrder}
              options={["최신순", "오래된순"]}
              onChange={(value) => { setSortOrder(value); setCurrentPage(1); }}
              className="w-32 shrink-0"
            />
            <input
              value={searchTerm}
              onChange={(event) => {
                setSearchTerm(event.target.value);
                setCurrentPage(1);
              }}
              placeholder="검색어를 입력하세요"
              aria-label="제보 검색"
              className="h-9 min-w-24 max-w-64 flex-1 rounded-full border border-gray-300 px-4 text-xs outline-none placeholder:text-gray-400 focus:border-orange-400 sm:w-52"
            />
            {isLoggedIn && (
              <button
                type="button"
                onClick={() => setCreateOpen(true)}
                className="h-9 shrink-0 rounded-lg bg-[#ff9b24] px-4 text-xs font-semibold text-white transition hover:bg-[#f28712]"
              >
                게시물 작성
              </button>
            )}
          </div>
        </div>

        {filterOpen && (
          <div className="mb-6 flex flex-wrap items-center gap-3 rounded-xl border border-orange-100 bg-orange-50/50 p-4">
            {FILTERS.map((filter) => (
              <div
                key={filter.key}
                className="flex items-center gap-2 text-xs text-gray-600"
              >
                <span>{filter.label}</span>
                <Dropdown
                  label={filter.label}
                  value={filterValues[filter.key]}
                  options={filter.options}
                  onChange={(value) => updateFilter(filter.key, value)}
                  className="min-w-32"
                />
              </div>
            ))}
          </div>
        )}

        {listMessage && (
          <div role="alert" className="mb-4 text-sm text-amber-700"><p>{listMessage}</p><button type="button" onClick={() => setListVersion((value) => value + 1)} className="mt-2 text-orange-500">다시 불러오기</button></div>
        )}
        {listLoading && <p role="status" className="py-10 text-center text-sm text-gray-500">게시물을 불러오는 중입니다…</p>}

        <div className="grid grid-cols-2 gap-x-5 gap-y-7 sm:grid-cols-3 lg:grid-cols-4 xl:gap-x-7">
          {visiblePosts.map((post) => (
            <AnimalCard
              key={post.id}
              post={post}
              onClick={() => navigate(`/post/${post.id}`)}
            />
          ))}
        </div>
        {!listLoading && !listMessage && !visiblePosts.length && (
          <p className="py-20 text-center text-sm text-gray-500">
            조건에 맞는 제보가 없습니다.
          </p>
        )}

        <nav
          aria-label="페이지 이동"
          className="mt-12 flex items-center justify-center gap-2 border-t border-gray-200 pt-6 text-sm"
        >
          <button
            type="button"
            disabled={listLoading || currentPage <= 1}
            onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
            className="px-2 py-1 text-gray-500 disabled:opacity-40"
          >
            ‹ 이전
          </button>
          {pageNumbers(currentPage, pageCount).map(
            (page) => typeof page === "string" ? <span key={page} aria-hidden="true">…</span> : (
              <button
                key={page}
                type="button"
                disabled={listLoading}
                aria-current={currentPage === page ? "page" : undefined}
                onClick={() => setCurrentPage(page)}
                className={`h-7 w-7 rounded-full ${currentPage === page ? "bg-[#ff9b24] font-bold text-white" : "text-gray-600 hover:bg-orange-50"}`}
              >
                {page}
              </button>
            ),
          )}
          <button
            type="button"
            disabled={listLoading || currentPage >= pageCount}
            onClick={() =>
              setCurrentPage((page) => Math.min(pageCount, page + 1))
            }
            className="px-2 py-1 text-gray-500 disabled:opacity-40"
          >
            다음 ›
          </button>
        </nav>
      </div>

      {createOpen && isLoggedIn && (
        <div
          className="fixed inset-0 z-60 flex items-center justify-center overflow-y-auto bg-black/40 p-4"
          role="presentation"
          onMouseDown={(event) => {
            if (!createPending && event.target === event.currentTarget) setCreateOpen(false);
          }}
        >
          <form
            onSubmit={createPost}
            className="my-auto max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-5 shadow-xl sm:p-8"
            aria-labelledby="create-post-title"
          >
            <div className="mb-5 flex items-center justify-between">
              <h2 id="create-post-title" className="text-xl font-bold">
                실종/발견 제보하기
              </h2>
              <button
                type="button"
                disabled={createPending}
                onClick={() => setCreateOpen(false)}
                aria-label="닫기"
                className="text-2xl text-gray-400 hover:text-gray-700"
              >
                ×
              </button>
            </div>
            <fieldset disabled={createPending} className="min-w-0">
            <div className="mb-5 grid grid-cols-2 gap-2 rounded-lg bg-gray-100 p-1">
              <button
                type="button"
                onClick={() =>
                  setNewPost((previousPost) => ({
                    ...previousPost,
                    type: "발견",
                  }))
                }
                className={`rounded-md py-2 text-sm ${newPost.type === "발견" ? "bg-orange-500 text-white" : "text-gray-600"}`}
              >
                발견
              </button>
              <button
                type="button"
                onClick={() =>
                  setNewPost((previousPost) => ({
                    ...previousPost,
                    type: "실종",
                  }))
                }
                className={`rounded-md py-2 text-sm ${newPost.type === "실종" ? "bg-orange-500 text-white" : "text-gray-600"}`}
              >
                실종
              </button>
            </div>

            <div className="mb-5">
              <label className="block text-xs font-medium text-gray-600">
                사진 (필수)
                <input
                  ref={imageInputRef}
                  type="file"
                  required={!image}
                  accept="image/*"
                  onChange={(event) => {
                    const selectedFile = event.target.files?.[0] ?? null;
                    if (!selectedFile) return;
                    if (!selectedFile.type.startsWith("image/")) {
                      setImage(null);
                      setCreateMessage("이미지 파일만 선택할 수 있습니다.");
                      event.target.value = "";
                      return;
                    }
                    if (!selectedFile.size || selectedFile.size > MAX_POST_IMAGE_SIZE) {
                      setImage(null);
                      setCreateMessage("사진은 10MB 이하만 업로드할 수 있습니다.");
                      event.target.value = "";
                      return;
                    }
                    setCreateMessage("");
                    setImage(selectedFile);
                  }}
                  className="mt-2 block w-full rounded-lg border border-gray-200 p-2 text-sm text-gray-600 file:mr-3 file:rounded-md file:border-0 file:bg-orange-50 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-orange-600 hover:file:bg-orange-100"
                />
              </label>
              {imagePreview && (
                <div className="mt-3 flex items-start gap-3">
                  <img
                    src={imagePreview}
                    alt="업로드할 사진 미리보기"
                    className="h-24 w-24 rounded-lg object-cover"
                  />
                  <div className="min-w-0 text-xs text-gray-500">
                    <p className="max-w-56 truncate">{image.name}</p>
                    <p className="mt-1">최대 10MB</p>
                    <button
                      type="button"
                      onClick={() => { setImage(null); if (imageInputRef.current) imageInputRef.current.value = ""; }}
                      className="mt-2 font-medium text-orange-600 hover:text-orange-700"
                    >
                      사진 제거
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="grid gap-x-5 sm:grid-cols-2">
              {formFields.map(([fieldName, label]) => (
                <label
                  key={fieldName}
                  className="mb-4 block text-xs font-medium text-gray-600"
                >
                  {label}
                  {fieldName === "breed" || fieldName === "gender" ? (
                    <select
                      required
                      value={newPost[fieldName]}
                      onChange={(event) =>
                        setNewPost((previousPost) => ({
                          ...previousPost,
                          [fieldName]: event.target.value,
                        }))
                      }
                      className={FORM_CONTROL_CLASS}
                    >
                      <option value="" disabled>
                        선택해 주세요
                      </option>
                      {(fieldName === "breed"
                        ? ["고양이", "강아지", "기타"]
                        : ["암컷", "수컷", "모름"]
                      ).map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  ) : fieldName === "weight" ? (
                    <div className="relative">
                      <input
                        type="text"
                        inputMode="decimal"
                        pattern="[0-9]+([.][0-9]*)?"
                        value={newPost.weight}
                        onChange={(event) =>
                          setNewPost((previousPost) => ({
                            ...previousPost,
                            weight: formatWeightInput(event.target.value),
                          }))
                        }
                        className={`${FORM_CONTROL_CLASS} pr-10`}
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-gray-500">
                        kg
                      </span>
                    </div>
                  ) : fieldName === "contact" ? (
                    <input
                      required
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel-national"
                      pattern="[0-9]{3}-[0-9]{4}-[0-9]{4}"
                      placeholder="010-1234-5678"
                      value={newPost.contact}
                      onChange={(event) =>
                        setNewPost((previousPost) => ({
                          ...previousPost,
                          contact: formatPhoneNumber(event.target.value),
                        }))
                      }
                      className={FORM_CONTROL_CLASS}
                    />
                  ) : (
                    <input
                      required={fieldName !== "comment"}
                      type={fieldName === "date" ? "date" : "text"}
                      value={newPost[fieldName]}
                      onChange={(event) =>
                        setNewPost((previousPost) => ({
                          ...previousPost,
                          [fieldName]: event.target.value,
                        }))
                      }
                      className={FORM_CONTROL_CLASS}
                    />
                  )}
                </label>
              ))}
            </div>
            <label className="block text-xs font-medium text-gray-600">
              상세 내용
              <textarea
                required
                rows="4"
                maxLength={1000}
                value={newPost.content}
                onChange={(event) =>
                  setNewPost((previousPost) => ({
                    ...previousPost,
                    content: event.target.value,
                  }))
                }
                className="mt-2 block w-full rounded-lg border border-gray-200 p-3 text-sm outline-none focus:border-orange-400"
              />
              <span className="mt-1 block text-right text-xs text-gray-400">
                {newPost.content.length}/1000
              </span>
            </label>
            {createMessage && (
              <p role="alert" className="mt-3 text-sm text-red-500">
                {createMessage}
              </p>
            )}
            <button
              type="submit"
              disabled={createPending}
              className="mt-6 h-11 w-full rounded-lg bg-[#ff9b24] text-sm font-semibold text-white hover:bg-[#f28712] disabled:opacity-50"
            >
              {createPending ? "등록 중…" : "제보 등록"}
            </button>
            </fieldset>
          </form>
        </div>
      )}
    </section>
  );
}
export default Post;
