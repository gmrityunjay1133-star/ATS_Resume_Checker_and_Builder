import { useState, useEffect, useCallback } from "react";
import api from "../api";
import { AuthContext } from "./authContext";

const TOKEN_KEY = "resumeai_token";

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(localStorage.getItem(TOKEN_KEY)));

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    if (!token) {
      return;
    }

    let active = true;

    api
      .get("/auth/me")
      .then((response) => {
        if (!active) return;
        setUser(response.data?.data || null);
      })
      .catch(() => {
        if (!active) return;
        localStorage.removeItem(TOKEN_KEY);
        setToken(null);
        setUser(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [token]);

  const login = useCallback(async ({ email, password }) => {
    const response = await api.post("/auth/login", { email, password });
    const nextToken = response.data?.data?.token;
    const nextUser = response.data?.data?.user;

    if (!nextToken || !nextUser) {
      throw new Error(response.data?.message || "Invalid login response.");
    }

    localStorage.setItem(TOKEN_KEY, nextToken);
    setToken(nextToken);
    setUser(nextUser);
    return nextUser;
  }, []);

  const register = useCallback(async ({ name, email, password, targetRole }) => {
    const response = await api.post("/auth/register", {
      name,
      email,
      password,
      targetRole
    });
    const nextToken = response.data?.data?.token;
    const nextUser = response.data?.data?.user;

    if (!nextToken || !nextUser) {
      throw new Error(response.data?.message || "Invalid registration response.");
    }

    localStorage.setItem(TOKEN_KEY, nextToken);
    setToken(nextToken);
    setUser(nextUser);
    return nextUser;
  }, []);

  const updateProfile = useCallback(async ({ name, targetRole }) => {
    const response = await api.put("/auth/profile", { name, targetRole });
    const updated = response.data?.data;
    if (updated) setUser(updated);
    return updated;
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(user && token),
        login,
        register,
        logout,
        updateProfile
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
