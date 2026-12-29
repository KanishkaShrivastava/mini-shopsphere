"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchUser = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me");
      const data = await res.json();

      setUser(res.ok ? data.user : null);
    } catch (error) {
      console.error(error);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    fetch("/api/auth/me", { signal: controller.signal })
      .then(async (res) => {
        const data = await res.json();
        setUser(res.ok ? data.user : null);
      })
      .catch((error) => {
        if (error?.name !== "AbortError") {
          console.error(error);
          setUser(null);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => {
      controller.abort();
    };
  }, []);

  const logout = useCallback(async () => {
    const res = await fetch("/api/auth/customer-logout", {
      method: "POST",
    });

    if (res.ok) {
      setUser(null);
    }
  }, []);

  const value = useMemo(
    () => ({ user, setUser, loading, logout, fetchUser }),
    [user, loading, logout, fetchUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
