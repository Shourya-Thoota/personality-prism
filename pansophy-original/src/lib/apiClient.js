// One fetch wrapper for every app endpoint under /api. Sessions are cookie
// based, so every request sends credentials. Errors always become ApiError so
// callers can branch on `status` and `code` without reading provider text.

const API_ROOT = '/api';

export class ApiError extends Error {
  constructor(status, message, code, details) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function isApiError(error) {
  return error instanceof ApiError;
}

export function isAuthError(error) {
  return isApiError(error) && error.status === 401;
}

function buildUrl(path) {
  const suffix = String(path || '');
  return suffix.startsWith('/') ? `${API_ROOT}${suffix}` : `${API_ROOT}/${suffix}`;
}

export async function apiRequest(path, { method = 'GET', body, headers, signal, raw = false } = {}) {
  const payload = body === undefined ? undefined : JSON.stringify(body);
  let response;
  try {
    response = await fetch(buildUrl(path), {
      method,
      credentials: 'include',
      signal,
      headers: {
        accept: 'application/json',
        ...(payload !== undefined ? { 'content-type': 'application/json' } : {}),
        ...headers,
      },
      body: payload,
    });
  } catch (error) {
    if (error?.name === 'AbortError') throw error;
    throw new ApiError(0, 'You appear to be offline. Check your connection and try again.', 'network_error');
  }

  if (raw) {
    if (!response.ok) throw new ApiError(response.status, 'The request could not be completed.', 'request_failed');
    return response;
  }

  const text = await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    const message = typeof data?.error === 'string' && data.error
      ? data.error
      : 'Something went wrong. Please try again.';
    throw new ApiError(response.status, message, data?.code, data?.details);
  }
  return data;
}

export const api = {
  get: (path, options) => apiRequest(path, { ...options, method: 'GET' }),
  post: (path, body, options) => apiRequest(path, { ...options, method: 'POST', body }),
  put: (path, body, options) => apiRequest(path, { ...options, method: 'PUT', body }),
  patch: (path, body, options) => apiRequest(path, { ...options, method: 'PATCH', body }),
  delete: (path, body, options) => apiRequest(path, { ...options, method: 'DELETE', body }),
};

// Human-readable text for a failed call, without leaking server internals.
export function apiErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (isApiError(error) && error.message) return error.message;
  return fallback;
}
