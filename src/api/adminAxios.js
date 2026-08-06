import axios from "axios";

const AdminAPI = axios.create({
  baseURL: "http://localhost:5000/api",
});

AdminAPI.interceptors.request.use((config) => {
  const token = localStorage.getItem("adminToken");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export default AdminAPI;