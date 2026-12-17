import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { authApi, TOKEN_KEY } from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
    setLoading(false);
  }, []);

  useEffect(() => {
    const onExpired = () => logout();
    window.addEventListener("devtrack:session-expired", onExpired);
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      setLoading(false);
    } else {
      authApi.me()
        .then((data) => setUser(data.user))
        .catch(() => logout())
        .finally(() => setLoading(false));
    }
    return () => window.removeEventListener("devtrack:session-expired", onExpired);
  }, [logout]);

  const signIn = useCallback((data) => {
    localStorage.setItem(TOKEN_KEY, data.token);
    setUser(data.user);
  }, []);

  const value = useMemo(() => ({ user, loading, signIn, logout }), [user, loading, signIn, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
