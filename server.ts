import express from 'express';
import type { Request, Response } from 'express';
import http from 'http';
import path from 'path';
import { createMusicRouter } from './src/server/musicApi.ts';

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json());
  app.use('/api/music', createMusicRouter());

  app.get('/favicon.ico', (_req: Request, res: Response) => {
    res.redirect(302, '/favicon.svg');
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        ws: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(import.meta.dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`TuneMatch server running on http://localhost:${PORT}`);
  });
}

void startServer();
