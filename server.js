import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const BLOCKED_ROOT_FILES = new Set([
  '/server.js',
  '/package.json',
  '/package-lock.json',
  '/metadata.json',
  '/record_video.py',
]);

export function createApp(rootDir = __dirname) {
  const app = express();

  app.use((req, res, next) => {
    let decodedPath = '/';
    try {
      decodedPath = decodeURIComponent(req.path || '/');
    } catch {
      return res.status(400).send('Bad request');
    }
    const normalized = path.posix.normalize(decodedPath);
    if (
      normalized.startsWith('/node_modules') ||
      normalized.includes('/.') ||
      BLOCKED_ROOT_FILES.has(normalized)
    ) {
      return res.status(404).send('Not found');
    }
    next();
  });

  app.use(
    express.static(rootDir, {
      index: 'index.html',
      dotfiles: 'ignore',
      setHeaders(res, filePath) {
        if (filePath.endsWith('.glb')) {
          res.setHeader('Content-Type', 'model/gltf-binary');
        }
      },
    })
  );

  app.get('/', (_req, res) => {
    res.sendFile(path.join(rootDir, 'index.html'));
  });

  return app;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === __filename;

if (isMain) {
  const port = Number(process.env.PORT) || 3000;
  const host = '0.0.0.0';
  const app = createApp();
  app.listen(port, host, () => {
    console.log(`SuperBook Tin Hoc 3D server running at http://${host}:${port}`);
  });
}
