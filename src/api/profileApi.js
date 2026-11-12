import client from "./client";

export async function getProfile() {
  const { data } = await client.get("/api/users/me");
  return data;
}

export async function updateProfile({ name, username, birth, gender }) {
  const { data } = await client.patch("/api/users/me", { name, username, birth, gender });
  return data;
}

export async function uploadProfileImage(image) {
  const formData = new FormData();
  formData.append("image", image);
  // Content-Type의 boundary는 브라우저가 파일에 맞춰 생성합니다.
  const { data } = await client.put("/api/users/me/image", formData);
  return data;
}
