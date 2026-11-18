import client from './client'

// API 응답이 item 또는 post로 감싸져 있어도 게시물 객체를 반환합니다.
const unwrap = (data) => data?.item ?? data?.post ?? data

export const MAX_POST_IMAGE_SIZE = 10 * 1024 * 1024

// 현재 댓글 조회 응답의 comment를 화면에서 사용하는 content로 맞춥니다.
function normalizeComment(item) {
  const content = item?.content ?? item?.comment
  if (typeof content !== 'string') throw new Error('서버에서 댓글 내용을 받지 못했습니다.')
  return { ...item, content }
}

// 화면의 전체 선택 문구와 빈 검색어는 검색 조건으로 전송하지 않습니다.
function filterValue(value, allLabel) {
  const trimmed = typeof value === 'string' ? value.trim() : value
  return trimmed === allLabel || trimmed === '' ? undefined : trimmed
}

// 공개 조회는 토큰이 있으면 첨부하고, 없으면 비로그인 상태로 요청합니다.
// 게시글 목록 조회: 필터와 페이지 정보를 쿼리 파라미터로 보냅니다.
export async function getPosts(filters = {}) {
  const params = {
    period: filterValue(filters.period, '전체 기간'),
    dateOrder: filterValue(filters.dateOrder, '등록일 기준'),
    location: filterValue(filters.location, '모든 지역'),
    breed: filterValue(filters.breed, '모든 종'),
    search: filterValue(filters.search),
    page: filters.page ?? 1,
    size: filters.size ?? 12,
  }
  Object.keys(params).forEach((key) => params[key] == null && delete params[key])
  const { data } = await client.get('/api/posts', { params, optionalAuth: true })
  const items = Array.isArray(data) ? data : data?.items
  if (!Array.isArray(items)) throw new Error('게시물 목록 응답 형식을 확인해 주세요.')
  return {
    items,
    page: data?.page ?? params.page,
    size: data?.size ?? params.size,
    totalElements: data?.totalElements ?? items.length,
    totalPages: data?.totalPages ?? 1,
  }
}



// 게시글 상세 조회
export async function getPost(postId) {
  const { data } = await client.get(`/api/posts/${encodeURIComponent(postId)}`, { optionalAuth: true })
  return unwrap(data)
}

// 본문 없이 DELETE 요청을 보냅니다. 인증 토큰은 공통 client에서 첨부합니다.
export async function deletePost(postId) {
  await client.delete(`/api/posts/${encodeURIComponent(postId)}`)
}


// 새 게시글과 사진을 multipart/form-data로 등록합니다.
// post 파트는 JSON, image 파트는 필수 이미지 파일입니다.
export async function createPost(post, image) {
  if (!image) throw new Error('사진을 선택해 주세요.')
  if (!image.type.startsWith('image/')) throw new Error('이미지 파일만 선택할 수 있습니다.')
  if (!image.size || image.size > MAX_POST_IMAGE_SIZE) throw new Error('사진은 0바이트보다 크고 10MB 이하여야 합니다.')

  const payload = Object.fromEntries(Object.entries(post).map(([key, value]) => [
    key, typeof value === 'string' ? value.trim() : value,
  ]))
  const requiredFields = ['type', 'breed', 'gender', 'age', 'color', 'date', 'location', 'contact', 'content']
  if (requiredFields.some((field) => !payload[field])) throw new Error('필수 입력 항목을 확인해 주세요.')
  if (payload.content.length > 1000) throw new Error('상세 내용은 1000자 이하로 입력해 주세요.')
  if (!/^\d{3}-\d{4}-\d{4}$/.test(payload.contact)) throw new Error('연락처를 010-1234-5678 형식으로 입력해 주세요.')
  if (payload.weight !== '' && payload.weight != null && (!Number.isFinite(Number(payload.weight)) || Number(payload.weight) < 0)) {
    throw new Error('몸무게는 0 이상의 숫자로 입력해 주세요.')
  }
  const formData = new FormData()
  formData.append(
    'post',
    new Blob([JSON.stringify(payload)], { type: 'application/json' }),
  )
  formData.append('image', image)

  const { data } = await client.post('/api/posts', formData)
  return unwrap(data)
}

// 게시글 댓글 목록 조회
export async function getComments(postId, { signal } = {}) {
  const { data } = await client.get(`/api/posts/${encodeURIComponent(postId)}/comments`, { optionalAuth: true, signal })
  const items = Array.isArray(data) ? data : data?.items
  if (!Array.isArray(items)) throw new Error('댓글 목록 응답 형식을 확인해 주세요.')
  return items.map(normalizeComment)
}

// 댓글 등록: 내용은 JSON의 content 필드로 전송합니다.
export async function createComment(postId, content) {
  const trimmed = content.trim()
  if (!trimmed || trimmed.length > 500) throw new Error('댓글은 1~500자로 입력해 주세요.')
  const { data } = await client.post(`/api/posts/${encodeURIComponent(postId)}/comments`, { content: trimmed })
  const item = data?.item ?? (typeof data?.comment === 'object' ? data.comment : data)
  return item && (typeof item.content === 'string' || typeof item.comment === 'string')
    ? normalizeComment(item)
    : item
}
