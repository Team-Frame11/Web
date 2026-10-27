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
        if (isActive && versionAtStart === auth
