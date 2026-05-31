// src/math/quaternion.js
import {
  mat3Multiply, mat3Vec3Multiply, vec3Subtract, vec3Add,
  computeCentroid, centerPoints, computeCovariance
} from './matrix.js';

export function buildSymmetricMatrix(H) {
  return [
    [H[0][0]+H[1][1]+H[2][2], H[1][2]-H[2][1], H[2][0]-H[0][2], H[0][1]-H[1][0]],
    [H[1][2]-H[2][1], H[0][0]-H[1][1]-H[2][2], H[0][1]+H[1][0], H[0][2]+H[2][0]],
    [H[2][0]-H[0][2], H[0][1]+H[1][0], H[1][1]-H[0][0]-H[2][2], H[1][2]+H[2][1]],
    [H[0][1]-H[1][0], H[0][2]+H[2][0], H[1][2]+H[2][1], H[2][2]-H[0][0]-H[1][1]]
  ];
}

export function quaternionToMatrix(q) {
  const [qw, qx, qy, qz] = q;
  return [
    [1-2*(qy*qy+qz*qz), 2*(qx*qy-qw*qz), 2*(qx*qz+qw*qy)],
    [2*(qx*qy+qw*qz), 1-2*(qx*qx+qz*qz), 2*(qy*qz-qw*qx)],
    [2*(qx*qz-qw*qy), 2*(qy*qz+qw*qx), 1-2*(qx*qx+qy*qy)]
  ];
}

export function matrixToQuaternion(R) {
  const tr = R[0][0] + R[1][1] + R[2][2];
  if (tr > 0) {
    let S = Math.sqrt(tr + 1.0) * 2;
    return [0.25 * S, (R[2][1] - R[1][2]) / S, (R[0][2] - R[2][0]) / S, (R[1][0] - R[0][1]) / S];
  } else if (R[0][0] > R[1][1] && R[0][0] > R[2][2]) {
    let S = Math.sqrt(1.0 + R[0][0] - R[1][1] - R[2][2]) * 2;
    return [(R[2][1] - R[1][2]) / S, 0.25 * S, (R[0][1] + R[1][0]) / S, (R[0][2] + R[2][0]) / S];
  } else if (R[1][1] > R[2][2]) {
    let S = Math.sqrt(1.0 + R[1][1] - R[0][0] - R[2][2]) * 2;
    return [(R[0][2] - R[2][0]) / S, (R[0][1] + R[1][0]) / S, 0.25 * S, (R[1][2] + R[2][1]) / S];
  } else {
    let S = Math.sqrt(1.0 + R[2][2] - R[0][0] - R[1][1]) * 2;
    return [(R[1][0] - R[0][1]) / S, (R[0][2] + R[2][0]) / S, (R[1][2] + R[2][1]) / S, 0.25 * S];
  }
}

export function computeOptimalRotation(P, Q) {
  const centroidP = computeCentroid(P);
  const centroidQ = computeCentroid(Q);
  const centeredP = centerPoints(P, centroidP);
  const centeredQ = centerPoints(Q, centroidQ);
  const H = computeCovariance(centeredP, centeredQ);
  const A = buildSymmetricMatrix(H);

  let q = [1, 0, 0, 0];
  for (let iter = 0; iter < 50; iter++) {
    let qNext = [0, 0, 0, 0];
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++)
        qNext[i] += A[i][j] * q[j];
    const norm = Math.sqrt(qNext.reduce((s, v) => s + v*v, 0));
    if (norm < 1e-10) break;
    qNext = qNext.map(v => v / norm);
    const diff = q.reduce((s, v, i) => s + Math.abs(v - qNext[i]), 0);
    q = qNext;
    if (diff < 1e-10) break;
  }
  return quaternionToMatrix(q);
}

export function computeOptimalTranslation(centroidP, centroidQ, R) {
  return vec3Subtract(centroidQ, mat3Vec3Multiply(R, centroidP));
}
