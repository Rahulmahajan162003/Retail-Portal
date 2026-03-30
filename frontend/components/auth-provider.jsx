"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { api } from "@/lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const storedUser = window.localStorage.getItem("portal_user");
    const storedToken = window.localStorage.getItem("portal_token");

    if (storedUser && storedToken) {
      setUser(JSON.parse(storedUser));
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    if (loading) {
      return;
    }

    if (!user && pathname !== "/login") {
      router.replace("/login");
    }

    if (user && pathname === "/login") {
      router.replace("/dashboard");
    }
  }, [loading, pathname, router, user]);

  const value = useMemo(
    () => ({
      user,
      isAdmin: user?.role === "admin",
      loading,
      async register(payload) {
        const result = await api.post("/auth/register", payload);
        window.localStorage.setItem("portal_token", result.token);
        window.localStorage.setItem("portal_user", JSON.stringify(result.user));
        setUser(result.user);
        router.replace("/dashboard");
      },
      async login(credentials) {
        const payload = await api.post("/auth/login", credentials);
        window.localStorage.setItem("portal_token", payload.token);
        window.localStorage.setItem("portal_user", JSON.stringify(payload.user));
        setUser(payload.user);
        router.replace("/dashboard");
      },
      logout() {
        window.localStorage.removeItem("portal_token");
        window.localStorage.removeItem("portal_user");
        setUser(null);
        router.replace("/login");
      },
    }),
    [loading, router, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
}

export function AuthGate({ children }) {
  const { user, loading } = useAuth();
  const pathname = usePathname();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="panel rounded-[28px] px-8 py-6 text-sm text-[var(--muted)]">Loading session...</div>
      </div>
    );
  }

  if (!user && pathname !== "/login") {
    return null;
  }

  if (user && pathname === "/login") {
    return null;
  }

  return children;
}
