import { createContext, useContext, useEffect, useRef, useState } from "react";
import { getMe } from "../api/authApi";
import { getProfile } from "../api/profileApi";
import { refreshAccessToken } from "./refreshToken";
import { tokenStore } from "./tokenStore";
import { isExplicitlyLoggedOut, rememberLogout } from "./sessionPreference";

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

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === null) {
    throw new Error("useAuth는 AuthProvider 안에서 사용해야 합니다.");
  }
  return context;
}

async function loadFullUser() {
  const me = await getMe();
  let profile = null;
  try {
    profile = await getProfile();
  } catch {
    profile = null;
  }
  return normalizeUser({ ...me, ...(profile ?? {}) });
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const authVersion = useRef(0);

  useEffect(() => {
    let isActive = true;
    const versionAtStart = authVersion.current;

    async function restoreSession() {
      try {
        if (isExplicitlyLoggedOut()) return;
        await refreshAccessToken();
        if (!isActive || versionAtStart !== authVersion.current) return;
        const userInfo = await loadFullUser();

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

  function updateUser(patch) {
    setUser((current) =>
        current ? normalizeUser({ ...current, ...patch }) : current,
    );
  }

  function logout() {
    rememberLogout();
    tokenStore.clear();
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
            updateUser,
            logout,
          }}
      >
        {children}
      </AuthContext.Provider>
  );
}