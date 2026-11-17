import client from "./client";

const path = "/api/admin/post-reports";

export async function createPostReport(postId, { reason, details }) {
    const { data } = await client.post(`/api/posts/${encodeURIComponent(postId)}/reports`, {
        reason,
        ...(details ? { details } : {}),
    });
    return data;
}

export async function getPostReports({ status, page }, signal) {
    const { data } = await client.get(path, { params: { status: status || undefined, page }, signal });
    return data;
}

export async function getPostReport(reportId, signal) {
    const { data } = await client.get(`${path}/${encodeURIComponent(reportId)}`, { signal });
    return data;
}

export async function processPostReport(reportId, request) {
    const { data } = await client.patch(`${path}/${encodeURIComponent(reportId)}`, request);
    return data;
}
