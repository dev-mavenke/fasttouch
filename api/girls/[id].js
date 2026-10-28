import { sql } from '../../lib/server/database.js';
import { photoUrl } from '../../lib/server/storage.js';

export default async function handler(request, response) {
  if (request.method !== 'GET') {
    response.setHeader('Allow', 'GET');
    return response.status(405).json({ error: 'Method not allowed' });
  }

  const [girl] = await sql`
    SELECT id, name, age, location, services, message, photos
    FROM girls WHERE id = ${request.params?.id ?? request.query.id} AND approved = TRUE
  `;
  if (!girl) return response.status(404).json({ error: 'Profile not found' });

  return response.status(200).json({
    profile: { ...girl, photos: await Promise.all(girl.photos.map(photoUrl)) },
  });
}
