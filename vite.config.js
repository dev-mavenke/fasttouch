import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

function localApiPlugin() {
  const routes = {
    '/api/admin/girls': () => import('./api/admin/girls.js'),
    '/api/admin/session': () => import('./api/admin/session.js'),
    '/api/bookings': () => import('./api/bookings.js'),
    '/api/girls': () => import('./api/girls.js'),
    '/api/uploads': () => import('./api/uploads.js'),
  };

  return {
    name: 'local-api',
    configureServer(server) {
      server.middlewares.use(async (request, response, next) => {
        const url = new URL(request.url || '/', 'http://localhost');
        let loadRoute = routes[url.pathname];
        if (!loadRoute && url.pathname.startsWith('/api/girls/')) {
          request.query = { ...Object.fromEntries(url.searchParams), id: decodeURIComponent(url.pathname.slice('/api/girls/'.length)) };
          loadRoute = () => import('./api/girls/[id].js');
        } else {
          request.query = Object.fromEntries(url.searchParams);
        }
        if (!loadRoute) return next();

        try {
          if (!['GET', 'HEAD'].includes(request.method || 'GET')) {
            const chunks = [];
            let size = 0;
            for await (const chunk of request) {
              size += chunk.length;
              if (size > 1_048_576) {
                response.statusCode = 413;
                response.end('Request body too large');
                return;
              }
              chunks.push(chunk);
            }
            const rawBody = Buffer.concat(chunks).toString('utf8');
            request.body = rawBody ? JSON.parse(rawBody) : {};
          }

          response.status = (code) => {
            response.statusCode = code;
            return response;
          };
          response.json = (body) => {
            response.setHeader('Content-Type', 'application/json');
            response.end(JSON.stringify(body));
            return response;
          };

          const { default: handler } = await loadRoute();
          await handler(request, response);
        } catch (error) {
          console.error('Local API error:', error);
          if (!response.headersSent) response.status(500).json({ error: 'Request failed' });
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  Object.assign(process.env, env);
  return {
    plugins: [react(), ...(mode === 'development' ? [localApiPlugin()] : [])],
    define: {
      'import.meta.env.VITE_NEON_AUTH_URL': JSON.stringify(
        env.VITE_NEON_AUTH_URL || env.NEON_AUTH_BASE_URL,
      ),
    },
  };
});
