import * as THREE from 'three';
import { CITY_LIGHT_HUBS, CONTINENT_POLYGONS } from '../data/continents';
import { FLIGHT_STOPS } from '../data/flightRoute';

export interface ProceduralGlobeTextures {
  albedoMap: THREE.CanvasTexture;
  emissiveMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  cloudMap: THREE.CanvasTexture;
  glowTexture: THREE.CanvasTexture;
  dispose: () => void;
}

function lngToX(lng: number, width: number): number {
  return ((lng + 180) / 360) * width;
}

function latToY(lat: number, height: number): number {
  return ((90 - lat) / 180) * height;
}

function drawPolygonPath(
  ctx: CanvasRenderingContext2D,
  polygon: Array<[number, number]>,
  width: number,
  height: number
) {
  if (polygon.length === 0) return;
  ctx.beginPath();
  polygon.forEach(([lng, lat], idx) => {
    const x = lngToX(lng, width);
    const y = latToY(lat, height);
    if (idx === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.closePath();
}

export function createGlobeTextures(maxAnisotropy: number): ProceduralGlobeTextures {
  const width = 2048;
  const height = 1024;

  // 1. Shaded Relief Fallback Albedo Map (Natural satellite-inspired oceans, biome land & polar snow)
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = width;
  albedoCanvas.height = height;
  const aCtx = albedoCanvas.getContext('2d')!;

  const oceanGrad = aCtx.createLinearGradient(0, 0, 0, height);
  oceanGrad.addColorStop(0, '#102442');
  oceanGrad.addColorStop(0.18, '#0c2348');
  oceanGrad.addColorStop(0.5, '#0c2954');
  oceanGrad.addColorStop(0.82, '#0c2348');
  oceanGrad.addColorStop(1, '#102442');
  aCtx.fillStyle = oceanGrad;
  aCtx.fillRect(0, 0, width, height);

  // Subtle continental shelf glow behind landmasses
  aCtx.save();
  aCtx.filter = 'blur(8px)';
  CONTINENT_POLYGONS.forEach((poly) => {
    drawPolygonPath(aCtx, poly, width, height);
    aCtx.fillStyle = 'rgba(30, 86, 128, 0.55)';
    aCtx.fill();
  });
  aCtx.restore();

  // Subtle graticule lines
  aCtx.strokeStyle = 'rgba(130, 175, 240, 0.05)';
  aCtx.lineWidth = 1;
  for (let lat = -60; lat <= 60; lat += 30) {
    const y = latToY(lat, height);
    aCtx.beginPath();
    aCtx.moveTo(0, y);
    aCtx.lineTo(width, y);
    aCtx.stroke();
  }
  for (let lng = -150; lng <= 150; lng += 30) {
    const x = lngToX(lng, width);
    aCtx.beginPath();
    aCtx.moveTo(x, 0);
    aCtx.lineTo(x, height);
    aCtx.stroke();
  }

  // Biome-tinted landmasses
  const landGrad = aCtx.createLinearGradient(0, 0, 0, height);
  landGrad.addColorStop(0, '#cad7e8'); // Arctic snow
  landGrad.addColorStop(0.14, '#364d3e'); // Boreal forest
  landGrad.addColorStop(0.32, '#4f6246'); // Temperate
  landGrad.addColorStop(0.45, '#6b654c'); // Arid subtropical belt
  landGrad.addColorStop(0.54, '#32593a'); // Equatorial tropics
  landGrad.addColorStop(0.68, '#556147'); // Southern plains
  landGrad.addColorStop(0.86, '#cfdbe8'); // Antarctic ice sheet
  landGrad.addColorStop(1, '#dce6f2');

  CONTINENT_POLYGONS.forEach((poly, index) => {
    drawPolygonPath(aCtx, poly, width, height);
    const isAntarctica = index === CONTINENT_POLYGONS.length - 1;
    const isGreenland = index === 1;
    aCtx.fillStyle = isAntarctica || isGreenland ? '#cfdae8' : landGrad;
    aCtx.fill();

    aCtx.strokeStyle = 'rgba(195, 220, 255, 0.16)';
    aCtx.lineWidth = 1.5;
    aCtx.stroke();
  });

  // 2. Topographic Relief Bump Map
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = 1024;
  bumpCanvas.height = 512;
  const bCtx = bumpCanvas.getContext('2d')!;
  bCtx.fillStyle = '#141414';
  bCtx.fillRect(0, 0, 1024, 512);

  CONTINENT_POLYGONS.forEach((poly) => {
    drawPolygonPath(bCtx, poly, 1024, 512);
    bCtx.fillStyle = '#808080';
    bCtx.fill();
  });

  let bSeed = 4096;
  const bRand = () => {
    bSeed = (bSeed * 16807) % 2147483647;
    return (bSeed - 1) / 2147483646;
  };
  bCtx.globalCompositeOperation = 'source-atop';
  for (let i = 0; i < 1800; i++) {
    const x = bRand() * 1024;
    const y = bRand() * 512;
    const r = 3 + bRand() * 14;
    const shade = Math.round(95 + bRand() * 130);
    bCtx.fillStyle = `rgba(${shade},${shade},${shade},0.16)`;
    bCtx.beginPath();
    bCtx.arc(x, y, r, 0, Math.PI * 2);
    bCtx.fill();
  }
  bCtx.globalCompositeOperation = 'source-over';

  // 3. Roughness Map (Oceans specular 0.28, Continents matte 0.85)
  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = 1024;
  roughCanvas.height = 512;
  const rCtx = roughCanvas.getContext('2d')!;
  rCtx.fillStyle = '#484848';
  rCtx.fillRect(0, 0, 1024, 512);
  rCtx.fillStyle = '#dadada';
  CONTINENT_POLYGONS.forEach((poly) => {
    drawPolygonPath(rCtx, poly, 1024, 512);
    rCtx.fill();
  });

  // 4. Emissive City Lights Fallback Map
  const emissiveCanvas = document.createElement('canvas');
  emissiveCanvas.width = width;
  emissiveCanvas.height = height;
  const eCtx = emissiveCanvas.getContext('2d')!;
  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, width, height);

  let seed = 1224;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  const paintCityCluster = (lng: number, lat: number, intensity: number) => {
    const cx = lngToX(lng, width);
    const cy = latToY(lat, height);
    const outerRadius = 14 + intensity * 16;

    const halo = eCtx.createRadialGradient(cx, cy, 0, cx, cy, outerRadius);
    halo.addColorStop(0, `rgba(255, 224, 138, ${0.95 * intensity})`);
    halo.addColorStop(0.35, `rgba(245, 185, 66, ${0.48 * intensity})`);
    halo.addColorStop(1, 'rgba(245, 185, 66, 0)');
    eCtx.fillStyle = halo;
    eCtx.beginPath();
    eCtx.arc(cx, cy, outerRadius, 0, Math.PI * 2);
    eCtx.fill();

    const microCount = Math.round(6 + intensity * 10);
    for (let i = 0; i < microCount; i++) {
      const angle = rand() * Math.PI * 2;
      const dist = (0.2 + rand() * 1.15) * outerRadius;
      const mx = cx + Math.cos(angle) * dist;
      const my = cy + Math.sin(angle) * dist * 0.72;
      const r = 1.0 + rand() * 1.7;
      eCtx.fillStyle = `rgba(255, 212, 120, ${0.38 + rand() * 0.5})`;
      eCtx.beginPath();
      eCtx.arc(mx, my, r, 0, Math.PI * 2);
      eCtx.fill();
    }
  };

  CITY_LIGHT_HUBS.forEach(([lng, lat, intensity]) => {
    paintCityCluster(lng, lat, intensity);
  });
  FLIGHT_STOPS.forEach((stop) => {
    paintCityCluster(stop.lng, stop.lat, 0.92);
  });

  // 5. Procedural Atmospheric Cloud Layer (Soft wispy cloud belts)
  const cloudCanvas = document.createElement('canvas');
  cloudCanvas.width = 1024;
  cloudCanvas.height = 512;
  const cCtx = cloudCanvas.getContext('2d')!;
  cCtx.clearRect(0, 0, 1024, 512);

  let cSeed = 9182;
  const cRand = () => {
    cSeed = (cSeed * 16807) % 2147483647;
    return (cSeed - 1) / 2147483646;
  };
  for (let i = 0; i < 420; i++) {
    const cx = cRand() * 1024;
    const cy = 28 + cRand() * 456;
    const rx = 18 + cRand() * 64;
    const ry = 5 + cRand() * 16;
    const rot = (cRand() - 0.5) * 0.45;
    const alpha = 0.06 + cRand() * 0.14;

    cCtx.save();
    cCtx.translate(cx, cy);
    cCtx.rotate(rot);
    const cg = cCtx.createRadialGradient(0, 0, 0, 0, 0, rx);
    cg.addColorStop(0, `rgba(232, 240, 255, ${alpha})`);
    cg.addColorStop(0.6, `rgba(215, 228, 250, ${alpha * 0.45})`);
    cg.addColorStop(1, 'rgba(215, 228, 250, 0)');
    cCtx.fillStyle = cg;
    cCtx.scale(1, ry / rx);
    cCtx.beginPath();
    cCtx.arc(0, 0, rx, 0, Math.PI * 2);
    cCtx.fill();
    cCtx.restore();
  }

  // 6. Radial Glow Sprite Texture
  const glowCanvas = document.createElement('canvas');
  glowCanvas.width = 128;
  glowCanvas.height = 128;
  const gCtx = glowCanvas.getContext('2d')!;
  const glowGrad = gCtx.createRadialGradient(64, 64, 0, 64, 64, 64);
  glowGrad.addColorStop(0, 'rgba(255, 244, 210, 1)');
  glowGrad.addColorStop(0.28, 'rgba(245, 185, 66, 0.75)');
  glowGrad.addColorStop(0.65, 'rgba(245, 185, 66, 0.18)');
  glowGrad.addColorStop(1, 'rgba(245, 185, 66, 0)');
  gCtx.fillStyle = glowGrad;
  gCtx.fillRect(0, 0, 128, 128);

  const albedoMap = new THREE.CanvasTexture(albedoCanvas);
  albedoMap.colorSpace = THREE.SRGBColorSpace;
  albedoMap.anisotropy = maxAnisotropy;

  const emissiveMap = new THREE.CanvasTexture(emissiveCanvas);
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  emissiveMap.anisotropy = maxAnisotropy;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.anisotropy = maxAnisotropy;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.anisotropy = maxAnisotropy;

  const cloudMap = new THREE.CanvasTexture(cloudCanvas);
  cloudMap.colorSpace = THREE.SRGBColorSpace;
  cloudMap.wrapS = THREE.RepeatWrapping;
  cloudMap.anisotropy = maxAnisotropy;

  const glowTexture = new THREE.CanvasTexture(glowCanvas);
  glowTexture.colorSpace = THREE.SRGBColorSpace;

  return {
    albedoMap,
    emissiveMap,
    roughnessMap,
    bumpMap,
    cloudMap,
    glowTexture,
    dispose: () => {
      albedoMap.dispose();
      emissiveMap.dispose();
      roughnessMap.dispose();
      bumpMap.dispose();
      cloudMap.dispose();
      glowTexture.dispose();
    },
  };
}

/**
 * Fetches live NASA satellite equirectangular textures via the backend proxy (/api/earth-texture).
 * Resolves to null cleanly on network/proxy error so the procedural fallback remains intact.
 */
export async function fetchSatelliteLayerTexture(
  layer: 'day' | 'lights',
  maxAnisotropy: number,
  signal?: AbortSignal
): Promise<THREE.Texture | null> {
  try {
    const res = await fetch(`/api/earth-texture?layer=${layer}`, { signal });
    if (!res.ok) return null;
    const blob = await res.blob();
    if (!blob.type.startsWith('image/')) return null;

    const bitmap = await createImageBitmap(blob);
    const tex = new THREE.Texture(bitmap);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = maxAnisotropy;
    tex.needsUpdate = true;
    return tex;
  } catch {
    return null;
  }
}
