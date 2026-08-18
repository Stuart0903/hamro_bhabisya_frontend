export class ApiError extends Error {
  code: string;
  details?: unknown;
  constructor(code: string, message: string, details?: unknown) {
    super(message);
    this.code = code;
    this.details = details;
  }
}

export async function apiClient<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const res = await fetch(`/api${endpoint}`, {
    ...options,
    credentials: 'include', // CRITICAL: Send httpOnly cookies
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok || !data.success) {
    throw new ApiError(data.error?.code || 'UNKNOWN', data.error?.message || 'Something went wrong', data.error?.details);
  }

  return data.data as T;
}