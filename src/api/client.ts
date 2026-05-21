import axios from "axios";

const baseURL = "https://nesto-fe-exam.vercel.app/api";

function getHeaders() {
  const candidat =
    import.meta.env.VITE_NESTO_CANDIDAT?.trim() || "Anonymous";
  return {
    Accept: "application/json",
    "Content-Type": "application/json",
    "X-Nesto-Candidat": candidat,
  };
}

export const api = axios.create({
  baseURL,
  timeout: 25_000,
});

api.interceptors.request.use((config) => {
  Object.assign(config.headers, getHeaders());
  return config;
});

export function getErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as { message?: string } | undefined;
    if (data?.message) return data.message;
    if (err.response?.status)
      return `Request failed (${err.response.status}). Try again.`;
    if (err.code === "ECONNABORTED")
      return "The request timed out. Check your connection.";
    return err.message || "Something went wrong.";
  }
  if (err instanceof Error) return err.message;
  return "Something went wrong.";
}
