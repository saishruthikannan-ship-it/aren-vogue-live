import 'dotenv/config';
import cors from 'cors';
import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApiRouter } from './server/routes/index.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

async function createApp() {
  const app = express();
  app.set('trust proxy', 1);

  // Restrict cross-origin access to APP_URL when set; same-origin works automatically.
  const allowedOrigin = process.env.APP_URL?.trim().replace(/\/$/, '');
  if (allowedOrigin) {
    app.use(
      '/api',
      cors({
        origin: (origin, callback) => {
          if (!origin || origin.replace(/\/$/, '') === allowedOrigin) {
            callback(null, true);
          } else {
            callback(null, false);
          }
        },
        credentials: false,
      })
    );
  }

  app.use(express.json({ limit: '64kb' }));
  app.use('/api', createApiRouter());

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    const indexHtml = path.resolve(distDir, 'index.html');
    app.use(express.static(distDir));
    app.get(/^(?!\/api\/).*/, (_req: Request, res: Response) => {
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Aren Vogue server running on http://0.0.0.0:${PORT}`);
  });
}

void createApp();
