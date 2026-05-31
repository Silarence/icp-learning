// src/math/matrix.js
export function mat3Multiply(A, B) {
  const result = [];
  for (let i = 0; i < 3; i++) {
    result[i] = [];
    for (let j = 0; j < 3; j++) {
      let sum = 0;
      for (let k = 0; k < 3; k++) sum += A[i][k] * B[k][j];
      result[i][j] = sum;
    }
  }
  return result;
}

export function mat3Transpose(A) {
  return [[A[0][0], A[1][0], A[2][0]],
          [A[0][1], A[1][1], A[2][1]],
          [A[0][2], A[1][2], A[2][2]]];
}

export function mat3Vec3Multiply(A, v) {
  return [A[0][0]*v[0]+A[0][1]*v[1]+A[0][2]*v[2],
          A[1][0]*v[0]+A[1][1]*v[1]+A[1][2]*v[2],
          A[2][0]*v[0]+A[2][1]*v[1]+A[2][2]*v[2]];
}

export function vec3Subtract(a, b) { return [a[0]-b[0], a[1]-b[1], a[2]-b[2]]; }
export function vec3Add(a, b) { return [a[0]+b[0], a[1]+b[1], a[2]+b[2]]; }
export function vec3Dot(a, b) { return a[0]*b[0] + a[1]*b[1] + a[2]*b[2]; }

export function vec3Cross(a, b) {
  return [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
}

export function vec3Length(v) { return Math.sqrt(v[0]*v[0] + v[1]*v[1] + v[2]*v[2]); }

export function vec3Normalize(v) {
  const len = vec3Length(v);
  if (len < 1e-10) return [0, 0, 0];
  return [v[0]/len, v[1]/len, v[2]/len];
}

export function computeCentroid(points) {
  const n = points.length;
  if (n === 0) return [0, 0, 0];
  let cx = 0, cy = 0, cz = 0;
  for (const p of points) { cx += p[0]; cy += p[1]; cz += p[2]; }
  return [cx/n, cy/n, cz/n];
}

export function centerPoints(points, centroid) {
  return points.map(p => vec3Subtract(p, centroid));
}

export function computeCovariance(P, Q) {
  const H = [[0,0,0],[0,0,0],[0,0,0]];
  for (let i = 0; i < P.length; i++) {
    for (let r = 0; r < 3; r++)
      for (let c = 0; c < 3; c++)
        H[r][c] += P[i][r] * Q[i][c];
  }
  return H;
}

export function applyTransform(points, R, t) {
  return points.map(p => vec3Add(mat3Vec3Multiply(R, p), t));
}

export function euclideanDistance(a, b) {
  return vec3Length(vec3Subtract(a, b));
}

export function eulerToMatrix(euler) {
  const [rx, ry, rz] = euler.map(a => a * Math.PI / 180);
  const cx = Math.cos(rx), sx = Math.sin(rx);
  const cy = Math.cos(ry), sy = Math.sin(ry);
  const cz = Math.cos(rz), sz = Math.sin(rz);
  return [
    [cy*cz, cy*sz, -sy],
    [sx*sy*cz - cx*sz, sx*sy*sz + cx*cz, sx*cy],
    [cx*sy*cz + sx*sz, cx*sy*sz - sx*cz, cx*cy]
  ];
}

export function randomRotation() {
  return eulerToMatrix([
    Math.random() * 360, Math.random() * 360, Math.random() * 360
  ]);
}

export function randomTranslation(maxDist = 1) {
  return [(Math.random()-0.5)*2*maxDist, (Math.random()-0.5)*2*maxDist, (Math.random()-0.5)*2*maxDist];
}

export function solveLinearSystem6x6(A, b) {
  // A is 6x6 array, b is length-6 array
  // Returns x as length-6 array
  // Gaussian elimination with partial pivoting
  const n = 6;
  // Augmented matrix
  const aug = A.map((row, i) => [...row, b[i]]);

  for (let col = 0; col < n; col++) {
    // Partial pivoting
    let maxRow = col;
    let maxVal = Math.abs(aug[col][col]);
    for (let row = col + 1; row < n; row++) {
      if (Math.abs(aug[row][col]) > maxVal) {
        maxVal = Math.abs(aug[row][col]);
        maxRow = row;
      }
    }
    // Swap rows
    [aug[col], aug[maxRow]] = [aug[maxRow], aug[col]];

    if (Math.abs(aug[col][col]) < 1e-12) continue; // Singular

    // Eliminate below
    for (let row = col + 1; row < n; row++) {
      const factor = aug[row][col] / aug[col][col];
      for (let j = col; j <= n; j++) {
        aug[row][j] -= factor * aug[col][j];
      }
    }
  }

  // Back substitution
  const x = new Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let sum = 0;
    for (let j = i + 1; j < n; j++) {
      sum += aug[i][j] * x[j];
    }
    x[i] = (aug[i][n] - sum) / aug[i][i];
  }
  return x;
}

export function rodrigues(omega) {
  // omega is [omega_x, omega_y, omega_z] (small angle approximation works for any angle)
  const theta = Math.sqrt(omega[0] * omega[0] + omega[1] * omega[1] + omega[2] * omega[2]);
  if (theta < 1e-12) return [[1, 0, 0], [0, 1, 0], [0, 0, 1]];

  const k = omega.map(o => o / theta);
  const kx = k[0], ky = k[1], kz = k[2];
  const ct = Math.cos(theta), st = Math.sin(theta), vt = 1 - ct;

  return [
    [ct + kx * kx * vt, kx * ky * vt - kz * st, kx * kz * vt + ky * st],
    [kx * ky * vt + kz * st, ct + ky * ky * vt, ky * kz * vt - kx * st],
    [kx * kz * vt - ky * st, ky * kz * vt + kx * st, ct + kz * kz * vt]
  ];
}

export function crossProductMatrix(v) {
  return [
    [0, -v[2], v[1]],
    [v[2], 0, -v[0]],
    [-v[1], v[0], 0]
  ];
}
