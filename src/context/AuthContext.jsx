import { useCallback, useEffect, useRef, useState } from "react";
import API, { subscribeServerWakeup } from "../api/axios";
import { AuthContext } from "./useAuth";

const readStoredUser = () => {
  try {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    localStorage.removeItem("user");
    return null;
  }
};

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("token"));
  const [user, setUser] = useState(() =>
    localStorage.getItem("token") ? readStoredUser() : null
  );
  const [isCheckingAuth, setIsCheckingAuth] = useState(() =>
    Boolean(localStorage.getItem("token"))
  );
  const [serverWakingUp, setServerWakingUp] = useState(false);

  const validationInFlightRef = useRef(false);

  const clearSession = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken(null);
    setUser(null);
    setIsCheckingAuth(false);
  }, []);

  const loginWithSession = useCallback((newToken, userData) => {
    if (!newToken) return;
    localStorage.setItem("token", newToken);
    if (userData) {
      localStorage.setItem("user", JSON.stringify(userData));
      setUser(userData);
    }
    setToken(newToken);
    setIsCheckingAuth(false);
  }, []);

  const updateUser = useCallback((updatedUser) => {
    if (!updatedUser) return;
    setUser(updatedUser);
    localStorage.setItem("user", JSON.stringify(updatedUser));
  }, []);

  const logout = useCallback(() => {
    clearSession();
  }, [clearSession]);

  // Subscribe to backend wake-up state (>5s on initial/idle requests)
  useEffect(() => {
    return subscribeServerWakeup(setServerWakingUp);
  }, []);

  // Validate persisted JWT once on initial app mount
  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    if (!storedToken) {
      return;
    }

    if (validationInFlightRef.current) {
      return;
    }

    let ignore = false;
    validationInFlightRef.current = true;

    API.get("/auth/profile")
      .then((res) => {
        if (ignore) return;
        if (res.data?.success && res.data?.user) {
          setUser(res.data.user);
          localStorage.setItem("user", JSON.stringify(res.data.user));
          setToken(storedToken);
        } else {
          clearSession();
        }
      })
      .catch((err) => {
        if (ignore) return;
        const status = err.response?.status;
        if (status === 401 || status === 403 || !readStoredUser()) {
          clearSession();
        }
      })
      .finally(() => {
        validationInFlightRef.current = false;
        if (!ignore) {
          setIsCheckingAuth(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, [clearSession]);

  // Sync auth state when axios detects 401 on any protected request or storage changes across tabs
  useEffect(() => {
    const handleUnauthorized = () => {
      clearSession();
    };

    const handleStorage = (e) => {
      if (e.key === "token" || e.key === "user") {
        const currentToken = localStorage.getItem("token");
        if (!currentToken) {
          setToken(null);
          setUser(null);
        } else {
          setToken(currentToken);
          setUser(readStoredUser());
        }
      }
    };

    window.addEventListener("auth:unauthorized", handleUnauthorized);
    window.addEventListener("storage", handleStorage);

    return () => {
      window.removeEventListener("auth:unauthorized", handleUnauthorized);
      window.removeEventListener("storage", handleStorage);
    };
  }, [clearSession]);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(token && user),
        isCheckingAuth,
        loginWithSession,
        updateUser,
        logout,
      }}
    >
      {serverWakingUp && (
        <div
          role="status"
          aria-live="polite"
          style={{
            position: "fixed",
            bottom: "24px",
            right: "24px",
            zIndex: 9999,
            display: "flex",
            alignItems: "center",
            gap: "10px",
            padding: "12px 18px",
            borderRadius: "var(--radius-lg)",
            background: "rgba(15, 23, 42, 0.96)",
            border: "1px solid rgba(99, 102, 241, 0.45)",
            boxShadow: "var(--shadow-xl)",
            color: "var(--text-primary)",
            fontSize: "13px",
            fontWeight: 500,
            backdropFilter: "blur(10px)",
          }}
        >
          <span
            style={{
              width: "15px",
              height: "15px",
              border: "2px solid rgba(99, 102, 241, 0.3)",
              borderTopColor: "var(--primary)",
              borderRadius: "50%",
              animation: "spin 0.8s linear infinite",
              flexShrink: 0,
            }}
          />
          <span>Server is waking up, please wait...</span>
        </div>
      )}
      {children}
    </AuthContext.Provider>
  );
}
