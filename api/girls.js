import { requireUser } from '../lib/server/auth.js';
import { sql } from '../lib/server/database.js';
import { photoUrl } from '../lib/server/storage.js';

export default async function handler(request, response) {
  if (request.method === 'GET') {
    const { mine, service } = request.query;

    if (mine === '1') {
      const user = await requireUser(request);
      if (!user?.email) return response.status(401).json({ error: 'Sign in required' });
      const [profile] = await sql`SELECT id, name, age, location, phone, services, message, photos FROM girls WHERE email = ${user.email} LIMIT 1`;
      if (!profile) return response.status(200).json({ exists: false });
      return response.status(200).json({
        exists: true,
        profile: { ...profile, photos: await Promise.all(profile.photos.map(async (key) => ({ key, url: await photoUrl(key) }))) },
      });
    }

    const rows = service
      ? await sql`SELECT id, name, age, location, services, message, photos FROM girls WHERE approved = TRUE AND ${service} = ANY(services) ORDER BY created_at DESC`
      : await sql`SELECT id, name, age, location, services, message, photos FROM girls WHERE approved = TRUE ORDER BY created_at DESC`;
    const profiles = await Promise.all(rows.map(async (girl) => ({
      ...girl,
      photos: await Promise.all(girl.photos.map(photoUrl)),
    })));
    return response.status(200).json({ profiles });
  }

  if (request.method === 'POST') {
    const user = await requireUser(request);
    if (!user?.email) return response.status(401).json({ error: 'Sign in required' });

    const { name, age, location, phone, services, message, photos } = request.body ?? {};
    if (!name || Number(age) < 18 || !location || !phone || !Array.isArray(services) || !services.length || !Array.isArray(photos) || !photos.length || photos.length > 10 || photos.some((key) => typeof key !== 'string' || !key.startsWith(`${user.id}/`))) {
      return response.status(400).json({ error: 'Complete all required profile fields' });
    }

    const [profile] = await sql`
      INSERT INTO girls (name, age, location, phone, services, message, photos, email)
      VALUES (${name}, ${Number(age)}, ${location}, ${phone}, ${services}, ${message || ''}, ${photos}, ${user.email})
      RETURNING id
    `;
    return response.status(201).json({ id: profile.id });
  }

  response.setHeader('Allow', 'GET, POST');
  return response.status(405).json({ error: 'Method not allowed' });
}
