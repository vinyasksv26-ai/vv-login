import type { ApiResponse } from "../../shared/types";

const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/$/, "");

export function apiUrl(path: string): string {
  return `${apiBaseUrl}${path}`;
}

export async function readApiResponse(response: Response): Promise<ApiResponse> {
  const parsed: unknown = await response.json();

  if (
    typeof parsed !== "object" ||
    parsed === null ||
    !("message" in parsed) ||
    typeof parsed.message !== "string"
  ) {
    throw new Error("The server returned an invalid response.");
  }

  return parsed as ApiResponse;
}

export function errorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}
