export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8080';

export interface ApiErrorResponse {
  message: string;
  status: number;
  code?: string;
  errors?: Record<string, string>;
}

export class ApiError extends Error {
  status: number;
  code?: string;
  errors?: Record<string, string>;

  constructor(message: string, status: number, code?: string, errors?: Record<string, string>) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.errors = errors;
  }
}

// Token helper methods
export const getAuthToken = (): string | null => {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('ps012_token');
};

export const setAuthToken = (token: string): void => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('ps012_token', token);
  }
};

export const removeAuthToken = (): void => {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('ps012_token');
    localStorage.removeItem('ps012_user');
  }
};

// Generic fetch wrapper communicating with Spring Boot API Gateway
export async function apiFetch<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getAuthToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const url = `${API_BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;

  try {
    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (!response.ok) {
      let errorData: any = {};
      try {
        errorData = await response.json();
      } catch {
        errorData = { message: response.statusText };
      }

      let message = errorData.message || 'An unexpected error occurred';
      if (response.status === 401) {
        message = 'Unauthorized access. Please log in again.';
      } else if (response.status === 403) {
        message = 'Forbidden. You do not have permission to perform this action.';
      } else if (response.status === 404) {
        message = 'Requested resource not found.';
      } else if (response.status === 409) {
        message = 'Conflict. Submission or record already exists.';
      } else if (response.status === 422) {
        message = 'Validation error. Please check your inputs.';
      } else if (response.status >= 500) {
        message = 'Server error. The API Gateway or Microservice is unavailable.';
      }

      throw new ApiError(message, response.status, errorData.code, errorData.errors);
    }

    // Handle 204 No Content
    if (response.status === 204) {
      return {} as T;
    }

    return await response.json();
  } catch (err: any) {
    if (err instanceof ApiError) {
      throw err;
    }
    // Network Error / Gateway offline
    throw new ApiError(
      err.message || 'Network error. Unable to connect to Spring Boot API Gateway at ' + API_BASE_URL,
      0
    );
  }
}
