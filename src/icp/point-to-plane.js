// src/icp/point-to-plane.js
// Point-to-Plane ICP minimizes the squared distance from each source point
// to the tangent plane of its corresponding target point.
//
// Uses the linearized approach:
//   For small rotations, R ~= I + [omega]x (skew-symmetric matrix)
//   Each correspondence (p, q) with normal n contributes:
//     residual = (p + omega x p + t - q) . n
//   This gives a linear system A x = b where x = [omega, t]
import { IcpBase } from './base.js';
import {
  mat3Multiply, vec3Subtract, vec3Add, mat3Vec3Multiply,
  applyTransform, computeCentroid, vec3Normalize, vec3Length, vec3Dot, vec3Cross,
  solveLinearSystem6x6, rodrigues
} from '../math/matrix.js';

// Solve 3x3 linear system Ax = b using Cramer's rule
function solve3x3(A, b) {
  const det = A[0][0] * (A[1][1] * A[2][2] - A[1][2] * A[2][1])
            - A[0][1] * (A[1][0] * A[2][2] - A[1][2] * A[2][0])
            + A[0][2] * (A[1][0] * A[2][1] - A[1][1] * A[2][0]);

  if (Math.abs(det) < 1e-15) return [...b];

  return [
    (b[0] * (A[1][1] * A[2][2] - A[1][2] * A[2][1])
     - A[0][1] * (b[1] * A[2][2] - A[1][2] * b[2])
     + A[0][2] * (b[1] * A[2][1] - A[1][1] * b[2])) / det,
    (A[0][0] * (b[1] * A[2][2] - A[1][2] * b[2])
     - b[0] * (A[1][0] * A[2][2] - A[1][2] * A[2][0])
     + A[0][2] * (A[1][0] * b[2] - b[1] * A[2][0])) / det,
    (A[0][0] * (A[1][1] * b[2] - b[1] * A[2][1])
     - A[0][1] * (A[1][0] * b[2] - b[1] * A[2][0])
     + b[0] * (A[1][0] * A[2][1] - A[1][1] * A[2][0])) / det
  ];
}

// Estimate normals using PCA on k-nearest neighbors
// The normal is the eigenvector of the smallest eigenvalue of the covariance matrix
function estimateNormals(points, k = 15) {
  const n = points.length;
  const normals = new Array(n);
  const globalCentroid = computeCentroid(points);

  for (let i = 0; i < n; i++) {
    const p = points[i];

    // Find k nearest neighbors by brute force (excluding self)
    const dists = points.map((q, j) => ({
      dist: (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2,
      idx: j
    }));
    dists.sort((a, b) => a.dist - b.dist);

    // Take k nearest neighbors, skip self at index 0
    const kCount = Math.min(k, n - 1);
    const kNeighbors = dists.slice(1, kCount + 1).map(d => points[d.idx]);

    if (kNeighbors.length < 3) {
      normals[i] = [0, 0, 1];
      continue;
    }

    // Centroid of neighborhood
    const centroid = computeCentroid(kNeighbors);

    // Build 3x3 covariance matrix
    const C = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
    for (const nb of kNeighbors) {
      const d = vec3Subtract(nb, centroid);
      C[0][0] += d[0] * d[0]; C[0][1] += d[0] * d[1]; C[0][2] += d[0] * d[2];
      C[1][0] += d[1] * d[0]; C[1][1] += d[1] * d[1]; C[1][2] += d[1] * d[2];
      C[2][0] += d[2] * d[0]; C[2][1] += d[2] * d[1]; C[2][2] += d[2] * d[2];
    }

    // Regularize for numerical stability
    const reg = 1e-6;
    C[0][0] += reg; C[1][1] += reg; C[2][2] += reg;

    // Inverse iteration to find smallest eigenvector (normal)
    // Solves C w = v repeatedly, converging to the smallest eigenvector
    let v = [1, 0, 0];
    for (let iter = 0; iter < 15; iter++) {
      const w = solve3x3(C, v);
      const len = vec3Length(w);
      if (len < 1e-12) break;
      v = [w[0] / len, w[1] / len, w[2] / len];
    }

    // Orient normals away from the global centroid for consistency
    const toViewer = vec3Subtract(p, globalCentroid);
    if (vec3Dot(v, toViewer) < 0) {
      v = [-v[0], -v[1], -v[2]];
    }

    normals[i] = v;
  }

  return normals;
}

export class IcpPointToPlane extends IcpBase {
  constructor() {
    super();
    this.name = 'Point-to-Plane';
    this.normals = [];
  }

  setData(source, target) {
    super.setData(source, target);
    // Compute target normals for point-to-plane error metric
    this.normals = estimateNormals(target);
    return this;
  }

  step() {
    if (this.converged) return { converged: true, error: this.getCurrentError(), name: this.name };

    // Find correspondences and compute point-to-plane residuals
    this.correspondences = [];
    for (const p of this.transformedPoints) {
      const result = this.kdtree.findNearest(p);
      this.correspondences.push({
        source: p,
        target: this.targetPoints[result.index],
        distance: result.distance,
        normal: this.normals[result.index] || [0, 0, 1]
      });
    }

    const meanError = this.correspondences.reduce((s, c) => s + c.distance, 0) / this.correspondences.length;

    // Build linear system A x = b for point-to-plane minimization
    // x = [omega_x, omega_y, omega_z, t_x, t_y, t_z]
    // Each correspondence contributes:
    //   a_i = [(p x n)^T, n^T]    (1x6 row)
    //   b_i = -(p - q) . n        (scalar)
    const A = [];
    const b = [];

    for (const c of this.correspondences) {
      const p = c.source;
      const q = c.target;
      const n = c.normal;

      // p x n (cross product)
      const pxn = vec3Cross(p, n);

      // Row a_i = [(p x n)^T, n^T]
      A.push([pxn[0], pxn[1], pxn[2], n[0], n[1], n[2]]);
      // b_i = -(p - q) . n
      b.push(-vec3Dot(vec3Subtract(p, q), n));
    }

    // Build normal equations: A^T A x = A^T b  (6x6 system)
    const ATA = Array(6).fill().map(() => Array(6).fill(0));
    const ATb = Array(6).fill(0);

    for (let i = 0; i < A.length; i++) {
      for (let r = 0; r < 6; r++) {
        ATb[r] += A[i][r] * b[i];
        for (let c = 0; c < 6; c++) {
          ATA[r][c] += A[i][r] * A[i][c];
        }
      }
    }

    // Solve for the optimal rigid transform parameters
    const x = solveLinearSystem6x6(ATA, ATb);

    // x = [omega_x, omega_y, omega_z, t_x, t_y, t_z]
    const omega = [x[0], x[1], x[2]];
    const t_new = [x[3], x[4], x[5]];
    const R_new = rodrigues(omega);

    // Apply the incremental transformation
    // For small angles, R_new ~ I, so t_new is approximately in the world frame
    this.R = mat3Multiply(R_new, this.R);
    this.t = vec3Add(mat3Vec3Multiply(R_new, this.t), t_new);

    this.transformedPoints = applyTransform(this.sourcePoints, this.R, this.t);

    this.history.push({
      iteration: this.iteration, error: meanError,
      R: this.R.map(row => [...row]), t: [...this.t]
    });

    this.iteration++;
    if (this.history.length >= 2) {
      const prev = this.history[this.history.length - 2].error;
      const curr = this.history[this.history.length - 1].error;
      if (Math.abs(prev - curr) < 1e-6) this.converged = true;
    }

    return { iteration: this.iteration, error: meanError, converged: this.converged, name: this.name };
  }
}
