import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { loginRequest, registerRequest, getMeRequest } from "../services/authService";
import { getToken, getStoredUser, saveSession, updateStoredUser, clearSession } from "../utils/storage";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // If a token exists we start with the stored user and verify it with the server.
  const [user, setUser] = useState(() => (getToken() ? getStoredUser() : null));
  const [initializing, setInitializing] = useState(() => Boolean(getToken()));

  // Persistent login: after a page refresh, verify the saved token via GET /api/auth/me
  useEffect(() => {
    if (!getToken()) return;
    let cancelled = false;

    getMeRequest()
      .then((data) => {
        if (cancelled) return;
        setUser(data.user);
        updateStoredUser(data.user);
      })
      .catch((error) => {
        if (cancelled) return;
        // Expired/invalid token -> log out. (Network errors keep the stored session.)
        if (error.response?.status === 401) {
          clearSession();
          setUser(null);
        }
      })
      .finally(() => {
        if (!cancelled) setInitializing(false);
      });

    return () => { cancelled = true; };
  }, []);

  // api.js fires this event when any protected request returns 401
  useEffect(() => {
    const onForcedLogout = () => setUser(null);
    window.addEventListener("auth:logout", onForcedLogout);
    return () => window.removeEventListener("auth:logout", onForcedLogout);
  }, []);

  const login = useCallback(async ({ email, password, remember }) => {
    const data = await loginRequest({ email, password });
    saveSession({ token: data.token, user: data.user }, remember);
    setUser(data.user);
    return data.user;
  }, []);

  const register = useCallback(async ({ name, email, password }) => {
    const data = await registerRequest({ name, email, password });
    saveSession({ token: data.token, user: data.user }, true);
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(() => {
    clearSession();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isAdmin: user?.role === "admin",
      initializing,
      login,
      register,
      logout,
    }),
    [user, initializing, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}