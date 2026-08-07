import axios from "axios";

const AdminAPI = axios.create({
  baseURL: "https://ai-interview-platform-backend-q91i.onrender.com/api",
});

AdminAPI.interceptors.request.use((config) => {
  const token = localStorage.getItem("adminToken");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export default AdminAPI;