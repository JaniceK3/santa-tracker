import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Strictly allowlisted NASA GIBS equirectangular WMS endpoints (zero arbitrary URL forwarding)
const ALLOWLISTED_NASA_LAYERS: Record<string, { url: string; fallbackType: string }> = {
  day: {
    url: 'https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi?SERVICE=WMS&REQUEST=GetMap&VERSION=1.1.1&LAYERS=BlueMarble_ShadedRelief_Bathymetry&STYLES=default&SRS=EPSG:4326&BBOX=-180,-90,180,90&WIDTH=2048&HEIGHT=1024&FORMAT=image/jpeg',
    fallbackType: 'image/jpeg',
  },
  lights: {
    url: 'https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi?SERVICE=WMS&REQUEST=GetMap&VERSION=1.1.1&LAYERS=VIIRS_CityLights_2012&STYLES=default&SRS=EPSG:4326&BBOX=-180,-90,180,90&WIDTH=2048&HEIGHT=1024&FORMAT=image/png',
    fallbackType: 'image/png',
  },
};

interface CachedTexture {
  buffer: Buffer;
  contentType: string;
  cachedAt: number;
}

const textureCache = new Map<string, CachedTexture>();
const CACHE_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours
const MAX_PAYLOAD_BYTES = 15 * 1024 * 1024; // 15 MB cap

async function startServer() {
  const app = express();

  // Cached, strictly allowlisted NASA GIBS satellite imagery proxy
  app.get('/api/earth-texture', async (req, res) => {
    const layerParam = typeof req.query.layer === 'string' ? req.query.layer : '';
    const target = ALLOWLISTED_NASA_LAYERS[layerParam];

    if (!target) {
      res.status(400).json({ error: 'Invalid texture layer. Allowed: day, lights.' });
      return;
    }

    const cached = textureCache.get(layerParam);
    if (cached && Date.now() - cached.cachedAt < CACHE_TTL_MS) {
      res.setHeader('Content-Type', cached.contentType);
      res.setHeader('Cache-Control', 'public, max-age=43200');
      res.send(cached.buffer);
      return;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6500);

    try {
      const upstream = await fetch(target.url, {
        signal: controller.signal,
        headers: {
          'User-Agent': 'NorthStarSantaTracker/1.0',
        },
      });
      clearTimeout(timeoutId);

      if (!upstream.ok) {
        res.status(502).json({ error: 'Satellite imagery upstream unavailable.' });
        return;
      }

      const contentType = upstream.headers.get('content-type') || target.fallbackType;
      if (!contentType.startsWith('image/')) {
        res.status(502).json({ error: 'Unexpected upstream content type.' });
        return;
      }

      const arrayBuf = await upstream.arrayBuffer();
      if (arrayBuf.byteLength === 0 || arrayBuf.byteLength > MAX_PAYLOAD_BYTES) {
        res.status(502).json({ error: 'Satellite imagery payload out of bounds.' });
        return;
      }

      const buffer = Buffer.from(arrayBuf);
      textureCache.set(layerParam, {
        buffer,
        contentType,
        cachedAt: Date.now(),
      });

      res.setHeader('Content-Type', contentType);
      res.setHeader('Cache-Control', 'public, max-age=43200');
      res.send(buffer);
    } catch {
      clearTimeout(timeoutId);
      res.status(502).json({ error: 'Satellite imagery fetch timed out or failed.' });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`North Star server listening on port ${PORT}`);
  });
}

void startServer();
