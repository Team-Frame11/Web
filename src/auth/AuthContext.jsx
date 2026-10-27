import { createContext, useContext, useEffect, useRef, useState } from "react";
import { getMe } from "../api/authApi";
import { refreshAccessToken } from "./refreshToken";
import { tokenStore } from "./tokenStore";

const AuthContext = createContext(null);

function normalizeUser(userInfo) {
  if (userInfo && typeof userInfo === "object" && !Array.isArray(userInfo)) {
    const profile = { ...userInfo };
    delete profile.password;
    delete profile.passwrd;
    return profile;
  }

  return null;
}

// 컨텍스트 훅을 컴포넌트와 함께 export하므로 Fast Refresh 검사에서 제외합니다.
// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === null) {
    throw new Error("useAuth는 AuthProvider 안에서 사용해야 합니다.");
  }
  return context;
}
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const authVersion = useRef(0);

  // 새로고침 후 리프레시 쿠키로 토큰을 재발급하고 로그인 사용자를 복원합니다.
  useEffect(() => {
    let isActive = true;
    const versionAtStart = authVersion.current;

    async function restoreSession() {
      try {
        await refreshAccessToken();
        if (!isActive || versionAtStart !== authVersion.current) return;
        const userInfo = normalizeUser(await getMe());

        if (isActive && versionAtStart === authVersion.current) {
          setUser(userInfo);
        }
      } catch {
        if (isActive && versionAtStart === authVersion.current) {
          tokenStore.clear();
          setUser(null);
        }
      } finally {
        if (isActive && versionAtStart === authVersion.current) {
          setIsAuthLoading(false);
        }
      }
    }

    restoreSession();
    return () => {
      isActive = false;
    };
  }, []);

  function login(userInfo) {
    authVersion.current += 1;
    setUser(normalizeUser(userInfo));
    setIsAuthLoading(false);
  }

  function logout() {
    authVersion.current += 1;
    setUser(null);
    setIsAuthLoading(false);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoggedIn: user !== null,
        isAuthLoading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
