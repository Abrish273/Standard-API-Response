import React, { createContext, useContext, useEffect, useState } from "react";
import { apiFetch } from "../api/apiClient";

interface User {
  id: string;
  name?: string;
  email?: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  setUser: (u: User | null) => void;
  login: (email: string, password: string) => Promise<boolean>;
  register: (name: string, email: string, password: string) => Promise<boolean>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUserState] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        setLoading(false);
        return;
      }
      const res = await apiFetch<User>("/api/auth/me");
      if (res.success && res.data) {
        setUserState(res.data);
        localStorage.setItem("user", JSON.stringify(res.data));
      } else {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
      }
      setLoading(false);
    })();
  }, []);

  const setUser = (u: User | null) => {
    setUserState(u);
    if (u) localStorage.setItem("user", JSON.stringify(u));
    else localStorage.removeItem("user");
  };

  const login = async (email: string, password: string) => {
    const res = await apiFetch<{ user: User; token: string }>(
      "/api/auth/login",
      {
        method: "POST",
        body: JSON.stringify({ email, password }),
      }
    );
    if (res.success && res.data) {
      localStorage.setItem("token", res.data.token);
      setUser(res.data.user);
      return true;
    }
    return false;
  };

  const register = async (name: string, email: string, password: string) => {
    const res = await apiFetch<{ user: User; token: string }>(
      "/api/auth/register",
      {
        method: "POST",
        body: JSON.stringify({ name, email, password }),
      }
    );
    if (res.success && res.data) {
      localStorage.setItem("token", res.data.token);
      setUser(res.data.user);
      return true;
    }
    return false;
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    window.location.href = "/login";
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, setUser, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
};
