import axios from "axios";

const tokenKey = "tpAccessToken";
export const saveAccessToken = (token) => sessionStorage.setItem(tokenKey, token);
export const clearAccessToken = () => sessionStorage.removeItem(tokenKey);

const configuredBaseUrl = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, "");
const apiBaseUrl = configuredBaseUrl
  ? /\/api\/v1$/i.test(configuredBaseUrl)
    ? configuredBaseUrl
    : `${configuredBaseUrl}/api/v1`
  : "/api/v1";

const api = axios.create({
  baseURL: apiBaseUrl,
  withCredentials: true,
  headers: { Accept: "application/json" },
});

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem(tokenKey);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  if (config.data instanceof FormData) {
    delete config.headers["Content-Type"];
  } else if (config.data && typeof config.data === "object") {
    config.headers["Content-Type"] = "application/json";
  }
  return config;
});

export default api;
