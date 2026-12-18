import { Assets, Texture } from 'pixi.js';

/**
 * Pipeline Art-Swappable:
 * Tenta carregar uma textura PNG/WebP customizada desenhada pelo criador.
 * Se não existir, retorna null e o renderer usa o visual procedural cinematográfico.
 */
const textureCache = new Map<string, Texture | null>();

export async function tryLoadCustomTexture(url?: string): Promise<Texture | null> {
  if (!url) return null;
  if (textureCache.has(url)) {
    return textureCache.get(url) ?? null;
  }
  try {
    const tex = await Assets.load<Texture>(url);
    textureCache.set(url, tex);
    return tex;
  } catch {
    textureCache.set(url, null);
    return null;
  }
}

/**
 * Gera uma textura radial suave (glow/bokeh/light) uma única vez em canvas offscreen
 * para máxima performance WebGL2 no mobile (batching de sprites).
 */
export function createRadialGlowTexture(
  size: number,
  stops: Array<[number, string]>,
): Texture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const half = size / 2;
  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  for (const [offset, color] of stops) {
    grad.addColorStop(offset, color);
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return Texture.from(canvas);
}

/**
 * Gera gradiente vertical para o céu / horizonte em textura única leve.
 */
export function createVerticalGradientTexture(
  width: number,
  height: number,
  stops: Array<[number, string]>,
): Texture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  for (const [offset, color] of stops) {
    grad.addColorStop(offset, color);
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);
  return Texture.from(canvas);
}

