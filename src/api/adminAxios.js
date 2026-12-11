import axios from "axios";

export const API_URL = import.meta.env?.VITE_API_URL || "http://localhost:5000/api";

const ADMIN_TIMEOUT_MS = 65000;
let isRedirectingToAdminLogin = false;

const getSafeServerMessage = (data) => {
  if (typeof data?.message !== "string") return "";
  const msg = data.message.trim();
  if (!msg || /\n\s*at\s+/i.test(msg) || msg.length > 240) {
    return "";
  }
  return msg;
};

export const getAdminErrorMessage = (
  error,
  fallbackMessage = "Something went wrong. Please try again."
) => {
  if (!error) return fallbackMessage;

  if (
    error.code === "ECONNABORTED" ||
    error.message?.toLowerCase().includes("timeout")
  ) {
    return "Admin request timed out. The server may be waking up or busy—please try again.";
  }

  if (!error.response) {
    return "Unable to reach the server. Please check your internet connection and try again.";
  }

  const { status, data } = error.response;
  const safeMessage = getSafeServerMessage(data);

  switch (status) {
    case 400:
      return safeMessage || "Invalid request parameters. Please verify your input.";
    case 401:
      return safeMessage || "Admin session expired or unauthorized. Please sign in again.";
    case 403:
      return safeMessage || "Access denied. Administrator privileges are required.";
    case 404:
      return safeMessage || "The requested admin resource could not be found.";
    case 429:
      return (
        safeMessage ||
        "Too many requests right now. Please wait a moment and try again."
      );
    default:
      if (status >= 500) {
        return "A server error occurred while processing the admin request. Please try again shortly.";
      }
      return safeMessage || fallbackMessage;
  }
};

const AdminAPI = axios.create({
  baseURL: API_URL,
  timeout: ADMIN_TIMEOUT_MS,
});

AdminAPI.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("adminToken");

    if (token) {
      isRedirectingToAdminLogin = false;
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

AdminAPI.interceptors.response.use(
  (response) => response,
  (error) => {
    error.userMessage = getAdminErrorMessage(error);

    if (error.response?.status === 401) {
      const requestUrl = String(error.config?.url || "").toLowerCase();
      const isLoginRequest = requestUrl.includes("/admin/login");
      const currentPath =
        typeof window !== "undefined" ? window.location.pathname : "";

      if (!isLoginRequest && currentPath !== "/admin/login") {
        localStorage.removeItem("adminToken");
        localStorage.removeItem("admin");
        error.isAuthRedirect = true;

        if (!isRedirectingToAdminLogin && typeof window !== "undefined") {
          isRedirectingToAdminLogin = true;
          window.location.href = "/admin/login";
        }
      }
    }

    return Promise.reject(error);
  }
);

export default AdminAPI;