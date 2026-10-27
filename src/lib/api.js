import { authClient } from './auth';

export async function authenticatedFetch(url, options = {}) {
  const { data, error } = await authClient.token();
  if (error || !data?.token) throw new Error('Please sign in again and retry.');

  const headers = new Headers(options.headers);
  headers.set('Authorization', `Bearer ${data.token}`);
  if (options.body && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(url, {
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
