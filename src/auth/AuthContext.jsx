import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === null) {
    throw new Error("useAuth는 AuthProvider 안에서 사용해야 합니다.");
  }
  return context;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  function login(userInfo) {
    setUser(userInfo);
  }
  function logout() {
    setUser(null);
  }
  return (
    <AuthContext.Provider
      value={{
        user,
        isLoggedIn: user !== null,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
