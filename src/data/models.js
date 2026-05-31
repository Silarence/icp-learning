// src/data/models.js
export function generateBunny(count = 500) {
  const points = [];
  for (let i = 0; i < count; i++) {
    const t = Math.random() * 2 * Math.PI;
    const u = Math.random() * 2 - 1;
    const r = 1 + 0.3 * Math.sin(t * 3) * (1 - u * u);
    const x = r * Math.cos(t) * Math.sqrt(1 - u * u * 0.5);
    const y = r * Math.sin(t) * Math.sqrt(1 - u * u * 0.5) * 0.8;
    const z = u * 1.2 + 0.2 * Math.cos(t * 2);
    points.push([x, y, z]);
  }
  return points;
}

export function generateHelix(count = 500) {
  const points = [];
  for (let i = 0; i < count; i++) {
    const t = (i / count) * 4 * Math.PI;
    const r = 1 + 0.1 * Math.sin(t * 8);
    const x = r * Math.cos(t);
    const y = r * Math.sin(t);
    const z = (i / count) * 2 - 1;
    points.push([
      x + (Math.random()-0.5)*0.03,
      y + (Math.random()-0.5)*0.03,
      z + (Math.random()-0.5)*0.03
    ]);
  }
  return points;
}

export function generateSphere(count = 500, radius = 1.5) {
  const points = [];
  for (let i = 0; i < count; i++) {
    const theta = Math.random() * 2 * Math.PI;
    const phi = Math.acos(2 * Math.random() - 1);
    points.push([
      radius * Math.sin(phi) * Math.cos(theta),
      radius * Math.sin(phi) * Math.sin(theta),
      radius * Math.cos(phi)
    ]);
  }
  return points;
}

export function transformPoints(points, R, t, noiseLevel = 0.02) {
  const transformed = points.map(p => [
    R[0][0]*p[0] + R[0][1]*p[1] + R[0][2]*p[2] + t[0],
    R[1][0]*p[0] + R[1][1]*p[1] + R[1][2]*p[2] + t[1],
    R[2][0]*p[0] + R[2][1]*p[1] + R[2][2]*p[2] + t[2]
  ]);
  return transformed.map(p => [
    p[0] + (Math.random()-0.5)*noiseLevel,
    p[1] + (Math.random()-0.5)*noiseLevel,
    p[2] + (Math.random()-0.5)*noiseLevel
  ]);
}
