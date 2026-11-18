export function reportErrorMessage(error, fallback) {
    switch (error.response?.status) {
        case 401:
            return "로그인이 필요합니다.";
        case 403:
            return "관리자 페이지에 접근할 권한이 없습니다.";
        default:
            return error.response?.data?.message || fallback;
    }
}
