import { requireUser } from '../lib/server/auth.js';
import { createPhotoKey, uploadUrl } from '../lib/server/storage.js';

const imageTypes = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);

export default async function handler(request, response) {
  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST');
    return response.status(405).json({ error: 'Method not allowed' });
  }

  const user = await requireUser(request);
  if (!user) return response.status(401).json({ error: 'Sign in required' });

  const { contentType } = request.body ?? {};
  if (!imageTypes.has(contentType)) return response.status(400).json({ error: 'Unsupported image format' });

  const key = createPhotoKey(user.id, contentType);
  return response.status(200).json({ key, uploadUrl: await uploadUrl(key, contentType) });
}
