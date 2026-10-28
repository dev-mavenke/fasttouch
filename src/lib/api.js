import { authClient } from './auth';

export const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
export function apiUrl(path) {
  return `${API_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

function authErrorDetails(error) {
  if (!error) return null;
  return {
    message: error.message || String(error),
    code: error.code,
    status: error.status,
  };
}

export async function authenticatedFetch(url, options = {}) {
  let token;
  let tokenError;
  let sessionResult;
  let sessionError;

  try {
    const result = await authClient.token();
    token = result.data?.token;
    tokenError = result.error;
  } catch (error) {
    tokenError = error;
  }

  if (!token) {
    try {
      sessionResult = await authClient.getSession();
      sessionError = sessionResult.error;
      token = sessionResult.data?.session?.token;
    } catch (error) {
      sessionError = error;
    }
  }

  if (typeof token !== 'string' || !token.trim()) {
    console.error('Unable to get a Neon Auth token for an authenticated API request.', {
      tokenError: authErrorDetails(tokenError),
      sessionError: authErrorDetails(sessionError),
      hasSession: Boolean(sessionResult?.data?.session),
      authUrlConfigured: Boolean(import.meta.env.VITE_NEON_AUTH_URL),
    });
    throw new Error('Please sign in again and retry.');
  }

  const headers = new Headers(options.headers);
  headers.set('Authorization', `Bearer ${token.trim()}`);
  if (options.body && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(apiUrl(url), {
    ...options,
    headers,
    body: options.body && typeof options.body !== 'string'
      ? JSON.stringify(options.body)
      : options.body,
  });

  if (!response.ok) {
    const result = await response.json().catch(() => ({}));
    throw new Error(result.error || 'The request could not be completed.');
  }
  return response;
}
