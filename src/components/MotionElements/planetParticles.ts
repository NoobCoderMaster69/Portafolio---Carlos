import * as THREE from 'three';

export type PlanetTheme = 'light' | 'dark';

const LIGHT_PALETTE = [0x1d4ed8, 0x2563eb, 0xea580c, 0x1e40af];
const DARK_PALETTE = [0xffe0cc, 0xffb380, 0x93c5fd, 0xffe0cc];

/** Generates a soft circular sprite texture so Three.js points render as round glowing dots. */
export function createParticleSpriteTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const half = size / 2;
  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.45, 'rgba(255, 255, 255, 0.95)');
  grad.addColorStop(0.78, 'rgba(255, 255, 255, 0.35)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

/** Creates a spherical particle field with theme-aware vertex colors and circular sprite material. */
export function createPlanetParticles(
  count: number,
  minRadius: number,
  radiusSpan: number,
  theme: PlanetTheme,
  sizes: { light: number; dark: number }
) {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const r = minRadius + Math.random() * radiusSpan;
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = r * Math.cos(phi);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const spriteTexture = createParticleSpriteTexture();
  const material = new THREE.PointsMaterial({
    color: 0xffffff,
    size: theme === 'light' ? sizes.light : sizes.dark,
    map: spriteTexture ?? undefined,
    vertexColors: true,
    transparent: true,
    opacity: theme === 'light' ? 0.95 : 0.68,
    alphaTest: 0.02,
    depthWrite: false,
  });

  applyParticleTheme(geometry, material, theme, sizes);

  return {
    points: new THREE.Points(geometry, material),
    geometry,
    material,
    spriteTexture,
  };
}

/** Updates particle vertex colors, size, and opacity for the active theme. */
export function applyParticleTheme(
  geometry: THREE.BufferGeometry,
  material: THREE.PointsMaterial,
  theme: PlanetTheme,
  sizes: { light: number; dark: number }
) {
  const colorAttr = geometry.getAttribute('color') as THREE.BufferAttribute | undefined;
  if (colorAttr) {
    const palette = theme === 'light' ? LIGHT_PALETTE : DARK_PALETTE;
    const c = new THREE.Color();
    for (let i = 0; i < colorAttr.count; i++) {
      c.setHex(palette[i % palette.length]);
      colorAttr.setXYZ(i, c.r, c.g, c.b);
    }
    colorAttr.needsUpdate = true;
  }

  material.size = theme === 'light' ? sizes.light : sizes.dark;
  material.opacity = theme === 'light' ? 0.95 : 0.68;
  material.needsUpdate = true;
}
