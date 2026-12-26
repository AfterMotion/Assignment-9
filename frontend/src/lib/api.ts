const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const TOKEN_KEY = 'backtrack_auth_token';

export const getStoredToken = (): string | null => {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(TOKEN_KEY);
};

export const setStoredToken = (token: string | null): void => {
  if (typeof window === 'undefined') return;
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
};

export class ApiError extends Error {
  status: number;
  errors?: Array<{ field: string; message: string }>;

  constructor(
    message: string,
    status: number,
    errors?: Array<{ field: string; message: string }>
  ) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

interface RequestOptions extends RequestInit {
  auth?: boolean;
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {}
): Promise<T> {
  const { auth = false, headers, ...rest } = options;

  const requestHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(headers as Record<string, string>),
  };

  if (auth) {
    const token = getStoredToken();
    if (token) {
      requestHeaders.Authorization = `Bearer ${token}`;
    }
  } else {
    const token = getStoredToken();
    if (token) {
      requestHeaders.Authorization = `Bearer ${token}`;
    }
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...rest,
    headers: requestHeaders,
  });

  const payload = await response.json().catch(() => ({
    success: false,
    message: 'Unexpected response from server.',
  }));

  if (!response.ok) {
    throw new ApiError(
      payload.message || 'Request failed.',
      response.status,
      payload.errors
    );
  }

  return payload.data as T;
}

/**
 * Uploads an image file either directly to ImgBB (if NEXT_PUBLIC_IMGBB_API_KEY is set)
 * or via the backend /api/upload/imgbb helper (which handles server key or local data URL fallback).
 */
export async function uploadItemImage(file: File): Promise<string> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Could not read selected image file.'));
    reader.readAsDataURL(file);
  });

  const clientKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY?.trim();
  if (clientKey) {
    const base64 = dataUrl.includes(',') ? dataUrl.split(',')[1] : dataUrl;
    const form = new FormData();
    form.append('image', base64);
    const res = await fetch(`https://api.imgbb.com/1/upload?key=${encodeURIComponent(clientKey)}`, {
      method: 'POST',
      body: form,
    });
    const json = await res.json();
    if (res.ok && json.success && (json.data?.display_url || json.data?.url)) {
      return json.data.display_url || json.data.url;
    }
  }

  const result = await apiRequest<{ url: string }>('/upload/imgbb', {
    method: 'POST',
    auth: true,
    body: JSON.stringify({ imageBase64: dataUrl }),
  });

  return result.url;
}

export const formatDate = (value?: string | null): string => {
  if (!value) return 'Date not specified';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Date not specified';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};
