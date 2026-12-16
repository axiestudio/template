import type { ApiError, ApiErrorCode, MeResponse } from "@corbi/domain";

export class ApiRequestError extends Error {
  readonly status: number;
  readonly code: ApiErrorCode;

  constructor(status: number, code: ApiErrorCode, message: string) {
    super(message);
    this.name = "ApiRequestError";
    this.status = status;
    this.code = code;
  }
}

async function parseJson<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const raw = await response.text();
    if (raw.length === 0) {
      throw new ApiRequestError(response.status, "INTERNAL_ERROR", `Request failed with status ${response.status}.`);
    }
    const body = JSON.parse(raw) as ApiError;
    throw new ApiRequestError(response.status, body.error.code, body.error.message);
  }
  return (await response.json()) as T;
}

export async function apiGet<T>(path: string): Promise<T> {
  const response = await fetch(path, { method: "GET", credentials: "include" });
  return parseJson<T>(response);
}

export async function apiPatch<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(path, {
    method: "PATCH",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return parseJson<T>(response);
}

export async function apiPost<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(path, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return parseJson<T>(response);
}

export async function fetchMe(): Promise<MeResponse | null> {
  const response = await fetch("/api/me", { method: "GET", credentials: "include" });
  if (response.status === 401) {
    return null;
  }
  return parseJson<MeResponse>(response);
}
