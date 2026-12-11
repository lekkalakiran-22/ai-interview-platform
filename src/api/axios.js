import axios from "axios";

export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
export const SERVER_URL = API_URL.replace(/\/api\/?$/, "");

const WAKEUP_DELAY_MS = 5000;
const SERVER_IDLE_SLEEP_MS = 10 * 60 * 1000;
const LONG_RUNNING_ENDPOINTS = [
  "/interview/start",
  "/evaluation",
  "/resume/analyze",
  "/profile/upload",
];

let lastServerResponseAt = 0;
let activeWakeupRequests = 0;
let isServerWakingUp = false;
const wakeupListeners = new Set();

const notifyWakeupListeners = () => {
  wakeupListeners.forEach((listener) => listener(isServerWakingUp));
};

export const subscribeServerWakeup = (listener) => {
  wakeupListeners.add(listener);
  listener(isServerWakingUp);
  return () => {
    wakeupListeners.delete(listener);
  };
};

const shouldTrackWakeup = (config) => {
  if (!config || config.skipWakeupNotice) return false;

  const url = String(config.url || "").toLowerCase();
  const isLongRunning = LONG_RUNNING_ENDPOINTS.some((path) => url.includes(path));
  const mayBeAsleep =
    lastServerResponseAt === 0 ||
    Date.now() - lastServerResponseAt > SERVER_IDLE_SLEEP_MS;

  // Avoid showing wake-up banner for normal slow AI/upload calls when server is already awake
  if (!mayBeAsleep) return false;
  if (isLongRunning && lastServerResponseAt > 0) return false;

  return true;
};

const clearWakeupTimer = (config, serverResponded) => {
  if (config?._wakeupTimer) {
    clearTimeout(config._wakeupTimer);
    config._wakeupTimer = null;
  }

  if (config?._triggeredWakeup) {
    config._triggeredWakeup = false;
    activeWakeupRequests = Math.max(0, activeWakeupRequests - 1);
  }

  if (serverResponded) {
    lastServerResponseAt = Date.now();
    activeWakeupRequests = 0;
  }

  if ((serverResponded || activeWakeupRequests === 0) && isServerWakingUp) {
    isServerWakingUp = false;
    notifyWakeupListeners();
  }
};

export const getApiErrorMessage = (
  error,
  fallbackMessage = "Something went wrong. Please try again."
) => {
  if (!error) return fallbackMessage;

  if (
    error.code === "ECONNABORTED" ||
    error.message?.toLowerCase().includes("timeout")
  ) {
    return "Request timed out. The server may be busy—please try again.";
  }

  if (!error.response) {
    return "Unable to reach the server. Please check your internet connection and try again.";
  }

  const { status, data } = error.response;
  const serverMessage =
    typeof data?.message === "string" ? data.message.trim() : "";

  if (status === 429) {
    return (
      serverMessage ||
      "Too many requests right now. Please wait a moment and try again."
    );
  }

  if (status >= 500) {
    return serverMessage && serverMessage !== "Server Error"
      ? serverMessage
      : "A server error occurred. Please try again shortly.";
  }

  return serverMessage || fallbackMessage;
};

const API = axios.create({
  baseURL: API_URL,
  timeout: 65000,
});

API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    if (shouldTrackWakeup(config)) {
      config._wakeupTimer = setTimeout(() => {
        config._triggeredWakeup = true;
        activeWakeupRequests += 1;
        if (!isServerWakingUp) {
          isServerWakingUp = true;
          notifyWakeupListeners();
        }
      }, WAKEUP_DELAY_MS);
    }

    return config;
  },
  (error) => Promise.reject(error)
);

API.interceptors.response.use(
  (response) => {
    clearWakeupTimer(response.config, true);
    return response;
  },
  (error) => {
    clearWakeupTimer(error.config, Boolean(error.response));

    if (error.response && error.response.status === 401) {
      const requestUrl = String(error.config?.url || "").toLowerCase();
      const isCredentialAttempt =
        requestUrl.includes("/auth/login") ||
        requestUrl.includes("/auth/register");
      const path = window.location.pathname;

      if (
        !isCredentialAttempt &&
        path !== "/" &&
        path !== "/register" &&
        !path.startsWith("/admin")
      ) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.dispatchEvent(
          new CustomEvent("auth:unauthorized", {
            detail: {
              message:
                error.response?.data?.message ||
                "Your session has expired. Please sign in again.",
            },
          })
        );
      }
    }

    return Promise.reject(error);
  }
);

export default API;