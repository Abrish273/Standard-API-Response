import type { ApiResponse } from "../types/api";
import { toast } from "react-toastify";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

export async function apiFetch<T = any>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  try {
    const token = localStorage.getItem("token");
    const res = await fetch(`${API_BASE_URL}${endpoint}`, {
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {}),
      },
      ...options,
      body: options.body ? options.body : undefined,
    });

    // try parse; if no body (204) then synthetic response
    const text = await res.text();
    const json: ApiResponse<T> = text
      ? JSON.parse(text)
      : {
          success: true,
          statusCode: res.status,
          message: "No content",
          data: null,
          error: null,
          action: null,
        };

    if (!json.success) handleError(json);

    return json;
  } catch (err: any) {
    console.error("apiFetch network error:", err);
    toast.error("Network error — please try again.");
    return {
      success: false,
      statusCode: 500,
      message: "Network or unexpected error",
      data: null,
      error: { details: err.message },
      action: "RETRY",
    };
  }
}

function handleError(res: ApiResponse) {
  switch (res.statusCode) {
    case 401:
      toast.error(res.message || "Session expired. Logging out...");
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      setTimeout(() => (window.location.href = "/login"), 700);
      break;
    case 403:
      toast.error(res.message || "Access denied.");
      break;
    case 402:
      toast.warn(res.message || "Payment required.");
      break;
    case 500:
      toast.error(res.message || "Server error.");
      break;
    default:
      toast.error(res.message || "An error occurred.");
  }
}
