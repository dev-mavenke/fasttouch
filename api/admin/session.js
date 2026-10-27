export default function handler(request, response) {
  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST');
    return response.status(405).json({ error: 'Method not allowed' });
  }

  const password = process.env.ADMIN_PASSWORD;
  if (!password || request.body?.password !== password) {
    return response.status(401).json({ error: 'Incorrect password' });
  }
  return response.status(200).json({ ok: true });
}
