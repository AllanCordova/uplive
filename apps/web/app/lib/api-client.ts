import axios from "axios";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "http://localhost:3000",
  withCredentials: true,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    if (status === 401 && typeof window !== "undefined") {
      const path = window.location.pathname;
      if (!path.startsWith("/sign-in") && !path.startsWith("/sign-up") && !path.startsWith("/access/")) {
        window.location.assign("/sign-in");
      }
    }

    const data = error.response?.data;
    const message =
      data?.errors?.join(", ") ??
      data?.error ??
      error.message ??
      "Request failed";
    return Promise.reject(new Error(message));
  },
);
