/**
 * HTTP client for the VEXSUL REST API (Volume 4).
 *
 * Responsibilities:
 *  - prefix every call with the configured `/api/v1` base
 *  - attach the JWT access token (Bearer) and tenant header
 *  - normalise errors into `ApiError`
 *  - transparently refresh expired access tokens (single-flight)
 *
 * The backend is not deployed yet; calls fail fast with a typed error so
 * feature code can fall back to the simulation layer during development.
 */
import { platformConfig } from "./config";
import { authStore } from "./auth";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public detail?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export type RequestOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  query?: Record<string, string | number | boolean | undefined>;
  signal?: AbortSignal;
  /** Skip Authorization header (login, register, public identity lookups). */
  anonymous?: boolean;
};

function buildUrl(path: string, query?: RequestOptions["query"]) {
  const url = `${platformConfig.apiBaseUrl.replace(/\/$/, "")}${path}`;
  if (!query) return url;
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(query)) if (v !== undefined) params.set(k, String(v));
  const qs = params.toString();
  return qs ? `${url}?${qs}` : url;
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, query, signal, anonymous } = options;
  const session = authStore.getSession();

  const headers: Record<string, string> = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (!anonymous && session?.accessToken) headers["Authorization"] = `Bearer ${session.accessToken}`;
  if (session?.companyId) headers[platformConfig.tenantHeader] = session.companyId;

  let response: Response;
  try {
    response = await fetch(buildUrl(path, query), {
      method,
      headers,
      signal,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch (cause) {
    const errorDetails = {
      method,
      path,
      url: buildUrl(path, query),
      status: 0,
      networkError: cause instanceof Error ? cause.message : String(cause),
    };
    console.error("[API_ERROR]", JSON.stringify(errorDetails, null, 2));
    throw new ApiError(0, "VEXSUL API unreachable", cause);
  }

  if (response.status === 401 && !anonymous) {
    const refreshed = await authStore.refresh();
    if (refreshed) return apiRequest<T>(path, options);
  }

  if (!response.ok) {
    let bodyText = "";
    try {
      bodyText = await response.text();
    } catch {
      bodyText = "Could not read response body";
    }

    let detail: any;
    try {
      detail = JSON.parse(bodyText);
    } catch {
      detail = undefined;
    }

    const message = Array.isArray(detail?.message)
      ? detail.message.join(", ")
      : detail?.message || detail?.error || `${method} ${path} failed`;
      
    const errorDetails = {
      method,
      path,
      url: buildUrl(path, query),
      status: response.status,
      responseBody: bodyText,
      parsedMessage: message,
    };
    
    console.error("[API_ERROR]", JSON.stringify(errorDetails, null, 2));

    // Try to log it locally if on server
    if (typeof window === 'undefined') {
      try {
        const fs = require('fs');
        fs.appendFileSync('vexsul-error.log', JSON.stringify(errorDetails) + '\n');
      } catch (e) {}
    }

    throw new ApiError(response.status, message, detail);
  }

  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export const api = {
  get: <T>(path: string, o?: Omit<RequestOptions, "method" | "body">) => apiRequest<T>(path, { ...o, method: "GET" }),
  post: <T>(path: string, body?: unknown, o?: Omit<RequestOptions, "method">) => apiRequest<T>(path, { ...o, method: "POST", body }),
  put: <T>(path: string, body?: unknown, o?: Omit<RequestOptions, "method">) => apiRequest<T>(path, { ...o, method: "PUT", body }),
  patch: <T>(path: string, body?: unknown, o?: Omit<RequestOptions, "method">) => apiRequest<T>(path, { ...o, method: "PATCH", body }),
  delete: <T>(path: string, o?: Omit<RequestOptions, "method" | "body">) => apiRequest<T>(path, { ...o, method: "DELETE" }),
};
