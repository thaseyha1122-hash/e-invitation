import { createContext, useCallback, useContext, useEffect, useState } from "react";
import ConfirmLogoutModal from "../components/auth/ConfirmLogoutModal";
import { apiRequest, getStoredToken, setStoredToken } from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);

  const refreshUser = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const res = await apiRequest("/auth/me");
      setUser(res.data.user);
    } catch {
      setStoredToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (identifier, password) => {
    const res = await apiRequest("/auth/login", {
      method: "POST",
      body: JSON.stringify({ identifier, password }),
    });
    setStoredToken(res.data.token);
    setUser(res.data.user);
    return res.data.user;
  };

  const register = async ({ fullName, email, phone, password }) => {
    const res = await apiRequest("/auth/register", {
      method: "POST",
      body: JSON.stringify({ fullName, email, phone, password }),
    });
    if (res.data?.token && res.data?.user) {
      setStoredToken(res.data.token);
      setUser(res.data.user);
    }
    return { ...res.data, message: res.message };
  };

  const verifyOtp = async ({ email, code }) => {
    const res = await apiRequest("/auth/verify-otp", {
      method: "POST",
      body: JSON.stringify({ email, code }),
    });
    setStoredToken(res.data.token);
    setUser(res.data.user);
    return res.data.user;
  };

  const resendOtp = async (email) => {
    const res = await apiRequest("/auth/resend-otp", {
      method: "POST",
      body: JSON.stringify({ email }),
    });
    return { ...res.data, message: res.message };
  };

  const loginWithGoogle = async (credential) => {
    const res = await apiRequest("/auth/google", {
      method: "POST",
      body: JSON.stringify({ credential }),
    });
    setStoredToken(res.data.token);
    setUser(res.data.user);
    return res.data.user;
  };

  const loginWithTelegram = async (telegramPayload) => {
    const res = await apiRequest("/auth/telegram", {
      method: "POST",
      body: JSON.stringify(telegramPayload),
    });
    setStoredToken(res.data.token);
    setUser(res.data.user);
    return res.data.user;
  };

  const logoutNow = useCallback(() => {
    setLogoutModalOpen(false);
    setStoredToken(null);
    setUser(null);
  }, []);

  const logout = useCallback(() => {
    setLogoutModalOpen(true);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        verifyOtp,
        resendOtp,
        loginWithGoogle,
        loginWithTelegram,
        logout,
        logoutNow,
        refreshUser,
      }}
    >
      {children}
      <ConfirmLogoutModal
        open={logoutModalOpen}
        onCancel={() => setLogoutModalOpen(false)}
        onConfirm={logoutNow}
      />
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
