import { requireUser } from '../../lib/server/auth.js';
import { sql } from '../../lib/server/database.js';
import { deletePhoto, photoUrl } from '../../lib/server/storage.js';

export default async function handler(request, response) {
  if (request.method === 'PATCH') {
    const user = await requireUser(request);
    if (!user?.email) return response.status(401).json({ error: 'Sign in required' });
    const id = request.params?.id ?? request.query.id;
    const [owned] = await sql`SELECT photos FROM girls WHERE id = ${id} AND email = ${user.email}`;
    if (!owned) return response.status(404).json({ error: 'Profile not found' });

    const { photos, details } = request.body ?? {};
    if (photos === undefined && details === undefined) {
      return response.status(400).json({ error: 'No profile changes provided' });
    }

    let updatedDetails;
    if (details !== undefined) {
      const { name, age, location, phone, services, message } = details ?? {};
      if (typeof name !== 'string' || !name.trim() || !Number.isInteger(Number(age)) || Number(age) < 18 || Number(age) > 100 ||
        typeof location !== 'string' || !location.trim() || typeof phone !== 'string' || !phone.trim() ||
        !Array.isArray(services) || services.length === 0 || services.some((service) => typeof service !== 'string') ||
        typeof message !== 'string') {
        return response.status(400).json({ error: 'Check the profile details and try again' });
      }
      updatedDetails = { name: name.trim(), age: Number(age), location: location.trim(), phone: phone.trim(), services, message: message.trim() };
    }

    if (photos !== undefined) {
      if (!Array.isArray(photos) || photos.length > 10 || new Set(photos).size !== photos.length || photos.some((key) =>
        typeof key !== 'string' || !(key.startsWith(`${user.id}/`) || owned.photos.includes(key))
      )) return response.status(400).json({ error: 'Invalid photo list' });
      await sql`UPDATE girls SET photos = ${photos} WHERE id = ${id} AND email = ${user.email}`;
      const removed = owned.photos.filter((key) => !photos.includes(key));
      await Promise.allSettled(removed.map(deletePhoto));
    }

    if (updatedDetails) {
      const { name, age, location, phone, services, message } = updatedDetails;
      await sql`UPDATE girls SET name = ${name}, age = ${age}, location = ${location}, phone = ${phone}, services = ${services}, message = ${message} WHERE id = ${id} AND email = ${user.email}`;
    }
    return response.status(200).json({ ok: true });
  }

  if (request.method !== 'GET') {
    response.setHeader('Allow', 'GET, PATCH');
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
