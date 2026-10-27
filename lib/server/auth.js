import { createRemoteJWKSet, jwtVerify } from 'jose';

const jwks = createRemoteJWKSet(new URL(process.env.NEON_AUTH_JWKS_URL));

export async function requireUser(request) {
  const token = request.headers.authorization?.replace(/^Bearer\s+/i, '');
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, jwks);
    return {
      id: payload.sub,
      email: typeof payload.email === 'string' ? payload.email : null,
    };
  } catch {
    return null;
  }
}

export function requireAdmin(request) {
  const password = process.env.ADMIN_PASSWORD;
  return Boolean(password && request.headers['x-admin-password'] === password);
}
