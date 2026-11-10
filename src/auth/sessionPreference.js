// 토큰은 저장하지 않습니다. 사용자가 명시적으로 로그아웃했는지만 기억합니다.
export const LOGOUT_STORAGE_KEY = "itda:explicit-logout";
let loggedOutInMemory = false;

export function isExplicitlyLoggedOut() {
  try {
    return loggedOutInMemory || globalThis.localStorage?.getItem(LOGOUT_STORAGE_KEY) === "1";
  } catch {
    return loggedOutInMemory;
  }
}

export function rememberLogout() {
  loggedOutInMemory = true;
  try {
    globalThis.localStorage?.setItem(LOGOUT_STORAGE_KEY, "1");
  } catch {
    // 저장소가 제한된 브라우저에서도 현재 페이지의 로그아웃은 유지합니다.
  }
}

export function allowSessionRestore() {
  loggedOutInMemory = false;
  try {
    globalThis.localStorage?.removeItem(LOGOUT_STORAGE_KEY);
  } catch {
    // 저장소 제한이 로그인 요청 자체를 실패시키지 않도록 합니다.
  }
}
