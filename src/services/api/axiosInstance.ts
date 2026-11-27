import axios, {
  AxiosError,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from "axios";

export class ApiError extends Error {
  readonly status?: number;
  readonly code?: string;
  constructor(message: string, status?: number, code?: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

export function normalizeApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;
  if (error instanceof AxiosError) {
    if (error.code === "ECONNABORTED")
      return new ApiError(
        "The song request timed out. Please try again.",
        undefined,
        error.code,
      );
    if (!error.response)
      return new ApiError(
        "Unable to reach the song library. Check your connection and try again.",
        undefined,
        error.code,
      );
    const status = error.response.status;
    return new ApiError(
      status >= 500
        ? "The song library is temporarily unavailable."
        : "The song library could not be loaded.",
      status,
      error.code,
    );
  }
  if (error instanceof Error) return new ApiError(error.message);
  return new ApiError("The song library could not be loaded.");
}

export const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 10000,
  headers: { Accept: "application/json" },
  responseType: "json",
});

axiosInstance.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  config.headers.set("X-Requested-With", "XMLHttpRequest");
  return config;
});

axiosInstance.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error: unknown) => Promise.reject(normalizeApiError(error)),
);
