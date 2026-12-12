import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { getMe } from "../api/authApi";
import { getProfile } from "../api/profileApi";
import { getRecommendationStatus } from "../api/matchApi";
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
  let profile;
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
  const [hasCompletedPbi, setHasCompletedPbi] = useState(false);
  const [lastCompletedAt, setLastCompletedAt] = useState(null);
  const authVersion = useRef(0);

  const refreshRecommendationStatus = useCallback(async () => {
    const versionAtStart = authVersion.current;
    try {
      const { completed, lastCompletedAt: nextCompletedAt } = await getRecommendationStatus();
      if (versionAtStart === authVersion.current) {
        setHasCompletedPbi(Boolean(completed));
        setLastCompletedAt(nextCompletedAt ?? null);
      }
      return Boolean(completed);
    } catch {
      return false;
    }
  }, []);

  useEffect(() => {
    let isActive = true;
    const versionAtStart = authVersion.current;

    async function restoreSession() {
      try {
        if (isExplicitlyLoggedOut()) return;
        await refreshAccessToken();
        if (!isActive || versionAtStart !== authVersion.current) return;
        const [userInfo, statusResult] = await Promise.all([
          loadFullUser(),
          getRecommendationStatus().catch(() => ({ completed: false, lastCompletedAt: null })),
        ]);

        if (isActive && versionAtStart === authVersion.current) {
          setUser(userInfo);
          setHasCompletedPbi(Boolean(statusResult?.completed));
          setLastCompletedAt(statusResult?.lastCompletedAt ?? null);
        }
      } catch {
        if (isActive && versionAtStart === authVersion.current) {
          tokenStore.clear();
          setUser(null);
          setHasCompletedPbi(false);
          setLastCompletedAt(null);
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
    return refreshRecommendationStatus();
  }

  function updateUser(patch) {
    setUser((current) => (current ? normalizeUser({ ...current, ...patch }) : current));
  }

  function markPbiCompleted(completedAt) {
    setHasCompletedPbi(true);
    setLastCompletedAt(completedAt ?? new Date().toISOString());
  }

  function logout() {
    rememberLogout();
    tokenStore.clear();
    authVersion.current += 1;
    setUser(null);
    setHasCompletedPbi(false);
    setLastCompletedAt(null);
    setIsAuthLoading(false);
  }

  return (
      <AuthContext.Provider
          value={{
            user,
            isLoggedIn: user !== null,
            isAuthLoading,
            hasCompletedPbi,
            lastCompletedAt,
            refreshRecommendationStatus,
            markPbiCompleted,
            login,
            updateUser,
            logout,
          }}
      >
        {children}
      </AuthContext.Provider>
  );
}
