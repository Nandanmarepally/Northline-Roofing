/**
 * Base API client for all frontend → Express requests.
 *
 * Centralizes:
 * - Base URL (from environment variable — never hardcoded)
 * - credentials: 'include' so HTTP-only cookies are sent on every request
 * - JSON content-type header
 * - Consistent error handling
 */

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api';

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

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE}${endpoint}`;

  const response = await fetch(url, {
    ...options,
    credentials: 'include', // Required to send/receive HTTP-only auth cookie
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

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
