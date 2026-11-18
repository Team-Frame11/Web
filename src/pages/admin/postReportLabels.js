export const statusLabels = {
    RECEIVED: "접수",
    RESOLVED: "처리 완료",
    REJECTED: "기각",
};

export const reasonLabels = {
    FALSE_INFORMATION: "허위 정보",
    SPAM: "광고·스팸",
    INAPPROPRIATE_CONTENT: "부적절한 내용",
    PERSONAL_INFORMATION: "개인정보 노출",
    OTHER: "기타",
};

const dateFormat = new Intl.DateTimeFormat("ko-KR", {
    dateStyle: "medium",
    timeStyle: "short",
});

export function formatReportDate(value) {
    return dateFormat.format(new Date(value));
}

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
