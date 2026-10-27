import { sql } from '../../lib/server/database.js';
import { deletePhoto, photoUrl } from '../../lib/server/storage.js';
import { requireAdmin } from '../../lib/server/auth.js';

export default async function handler(request, response) {
  if (!requireAdmin(request)) return response.status(401).json({ error: 'Admin sign-in required' });

  if (request.method === 'GET') {
    const rows = await sql`SELECT * FROM girls ORDER BY created_at DESC`;
    const applications = await Promise.all(rows.map(async (girl) => ({
      ...girl,
      photos: await Promise.all(girl.photos.map(photoUrl)),
    })));
    return response.status(200).json({ applications });
  }

  const { id } = request.body ?? {};
  if (!id) return response.status(400).json({ error: 'Profile id is required' });

  if (request.method === 'PATCH') {
    await sql`UPDATE girls SET approved = ${Boolean(request.body.approved)} WHERE id = ${id}`;
    return response.status(200).json({ ok: true });
  }

  if (request.method === 'DELETE') {
    const [girl] = await sql`SELECT photos FROM girls WHERE id = ${id}`;
    if (!girl) return response.status(404).json({ error: 'Profile not found' });
    await Promise.all(girl.photos.map(deletePhoto));
    await sql`DELETE FROM girls WHERE id = ${id}`;
    return response.status(200).json({ ok: true });
  }

  response.setHeader('Allow', 'GET, PATCH, DELETE');
  return response.status(405).json({ error: 'Method not allowed' });
}
