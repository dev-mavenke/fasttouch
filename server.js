import express from 'express';
import cors from 'cors';
import { resolve } from 'node:path';
import { neon } from '@neondatabase/serverless';

const app = express();
const sql = neon(process.env.DATABASE_URL);

app.use(cors({ origin: true }));
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', async (_request, response) => {
  try {
    await sql`SELECT 1`;
    response.json({ ok: true, database: 'connected' });
  } catch (error) {
    console.error('Health check failed:', error);
    response.status(503).json({ ok: false, database: 'unavailable' });
  }
});

const routes = [
  ['/api/admin/girls', () => import('./api/admin/girls.js')],
  ['/api/admin/session', () => import('./api/admin/session.js')],
  ['/api/bookings', () => import('./api/bookings.js')],
  ['/api/girls', () => import('./api/girls.js')],
  ['/api/uploads', () => import('./api/uploads.js')],
  ['/api/girls/:id', () => import('./api/girls/[id].js')],
];

for (const [path, loadHandler] of routes) {
  app.all(path, async (request, response) => {
    try {
      const { default: handler } = await loadHandler();
      await handler(request, response);
    } catch (error) {
      console.error(`API request failed (${request.method} ${request.path}):`, error);
      if (!response.headersSent) response.status(500).json({ error: 'Request failed' });
    }
  });
}

// Serve the Vite build from the same Render web service when dist/ exists.
app.use(express.static(resolve('dist')));
app.get(/.*/, (_request, response) => response.sendFile(resolve('dist/index.html')));

const port = Number(process.env.PORT) || 3000;
app.listen(port, '0.0.0.0', () => console.log(`API server listening on ${port}`));

