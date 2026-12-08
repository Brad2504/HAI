import { resolve } from 'node:path';
import searchHandler from './api/search.js';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

function localSearchApi() {
  return {
    name: 'local-search-api',
    configureServer(server) {
      server.middlewares.use('/api/search', (request, response, next) => {
        if (request.method !== 'POST') {
          response.setHeader('Allow', 'POST');
          response.statusCode = 405;
          response.setHeader('Content-Type', 'application/json');
          response.end(JSON.stringify({ error: 'Method not allowed' }));
          return;
        }

        const chunks = [];
        let bodySize = 0;
        let bodyTooLarge = false;

        request.on('data', (chunk) => {
          bodySize += chunk.length;
          if (bodySize > 32 * 1024) {
            bodyTooLarge = true;
            chunks.length = 0;
          } else if (!bodyTooLarge) {
            chunks.push(chunk);
          }
        });

        request.on('end', async () => {
          if (bodyTooLarge) {
            response.statusCode = 413;
            response.setHeader('Content-Type', 'application/json');
            response.end(JSON.stringify({ error: 'Request body is too large.' }));
            return;
          }

          try {
            const body = Buffer.concat(chunks).toString('utf8');
            request.body = body ? JSON.parse(body) : {};
          } catch {
            response.statusCode = 400;
            response.setHeader('Content-Type', 'application/json');
            response.end(JSON.stringify({ error: 'Request body must be valid JSON.' }));
            return;
          }

          const apiResponse = {
            status(statusCode) {
              response.statusCode = statusCode;
              return this;
            },
            setHeader(name, value) {
              response.setHeader(name, value);
              return this;
            },
            json(payload) {
              response.setHeader('Content-Type', 'application/json');
              response.end(JSON.stringify(payload));
            },
          };

          try {
            await searchHandler(request, apiResponse);
          } catch (error) {
            next(error);
          }
        });
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), localSearchApi()],
  server: {
    open: '/website-copy/chaplaincy_innovation_lab_website.html',
  },
  build: {
    rollupOptions: {
      input: resolve(
        process.cwd(),
        'website-copy/chaplaincy_innovation_lab_website.html'
      ),
    },
  },
});
