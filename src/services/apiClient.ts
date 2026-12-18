const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '/api/v1';
const TOKEN_KEY = 'luxury_gb_auth_token_v1';

export class ApiError extends Error {
  status: number;
  code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export class ApiNetworkError extends Error {
  constructor(message = 'تعذر الاتصال بخادم المعرض.') {
    super(message);
  }
}

export function getStoredAuthToken(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setStoredAuthToken(token: string | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (!token) {
      window.localStorage.removeItem(TOKEN_KEY);
    } else {
      window.localStorage.setItem(TOKEN_KEY, token);
    }
  } catch {
    // Ignore storage access restrictions
  }
}

interface ApiResponseEnvelope<T> {
  ok: boolean;
  data?: T;
  error?: {
    code?: string;
    message?: string;
  };
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getStoredAuthToken();
  const headers = new Headers(options.headers);
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
      credentials: 'include',
    });
  } catch {
    throw new ApiNetworkError();
  }

  const contentType = res.headers.get('content-type') ?? '';
  const isJsonResponse = contentType.includes('application/json');

  // Non-JSON replies (e.g. Vercel static 404 HTML, proxy error pages) mean no live API is reachable
  if (!isJsonResponse) {
    throw new ApiNetworkError();
  }

  let body: ApiResponseEnvelope<T> | null = null;
  try {
    body = (await res.json()) as ApiResponseEnvelope<T>;
  } catch {
    throw new ApiNetworkError();
  }

  if (!res.ok || !body?.ok) {
    if (res.status >= 502) {
      throw new ApiNetworkError();
    }
    throw new ApiError(
      res.status,
      body?.error?.code ?? 'API_ERROR',
      body?.error?.message ?? 'حدث خطأ أثناء معالجة الطلب.'
    );
  }

  return body.data as T;
}
