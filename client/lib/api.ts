/**
 * Base API client for all frontend → Express requests.
 *
 * Centralizes:
 * - Base URL resolution and normalization (from NEXT_PUBLIC_API_URL or localhost fallback)
 * - credentials: 'include' so HTTP-only cookies are sent on every request
 * - JSON content-type header
 * - Robust error handling and informative network failure messages
 */

export function getApiBaseUrl(): string {
  const envUrl = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (!envUrl) {
    return 'http://localhost:4000/api';
  }

  // Remove trailing slashes
  const cleanUrl = envUrl.replace(/\/+$/, '');

  // If the user provided a domain without /api (e.g. https://my-app.onrender.com),
  // ensure /api is attached for standard backend routing.
  if (!cleanUrl.endsWith('/api')) {
    return `${cleanUrl}/api`;
  }

  return cleanUrl;
}

export class ApiClientError extends Error {
  public readonly status: number;
  public readonly fields?: Array<{ field: string; message: string }>;

  constructor(
    message: string,
    status: number,
    fields?: Array<{ field: string; message: string }>
  ) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

/**
 * Cleanly joins the base URL with the endpoint, avoiding double slashes.
 */
function buildFullUrl(endpoint: string): string {
  const base = getApiBaseUrl();
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  return `${base}${cleanEndpoint}`;
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = buildFullUrl(endpoint);

  let response: Response;
  try {
    response = await fetch(url, {
      ...options,
      credentials: 'include', // Required to send/receive HTTP-only auth cookie
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : 'Unknown network error';
    console.error(`[API Client Error] Failed to fetch from "${url}":`, err);
    throw new ApiClientError(
      `Failed to connect to backend at ${url} (${errorMsg}). Please verify the backend is running and CORS is configured.`,
      0
    );
  }

  const data = await response.json().catch(() => ({ message: 'Invalid server response' }));

  if (!response.ok) {
    throw new ApiClientError(
      data.message ?? `Request failed with status ${response.status}`,
      response.status,
      data.fields
    );
  }

  return data as T;
}

export const api = {
  get: <T>(endpoint: string) => request<T>(endpoint),
  post: <T>(endpoint: string, body: unknown) =>
    request<T>(endpoint, { method: 'POST', body: JSON.stringify(body) }),
  put: <T>(endpoint: string, body: unknown) =>
    request<T>(endpoint, { method: 'PUT', body: JSON.stringify(body) }),
};
