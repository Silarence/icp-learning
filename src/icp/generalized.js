// src/icp/generalized.js
import { IcpBase } from './base.js';
import {
  mat3Multiply, vec3Subtract, vec3Add, mat3Vec3Multiply,
  applyTransform, computeCentroid
} from '../math/matrix.js';
import { computeOptimalRotation } from '../math/quaternion.js';

export class IcpGeneralized extends IcpBase {
  constructor() {
    super();
    this.name = 'Generalized';
  }

  step() {
    if (this.converged) return { converged: true, error: this.getCurrentError() };

    this.correspondences = [];
    for (const p of this.transformedPoints) {
      const result = this.kdtree.findNearest(p);
      this.correspondences.push({
        source: p,
        target: this.targetPoints[result.index],
        distance: result.distance
      });
    }

    const meanError = this.correspondences.reduce((s, c) => s + c.distance, 0) / this.correspondences.length;

    const P = this.transformedPoints;
    const Q = this.correspondences.map(c => c.target);
    const R_new = computeOptimalRotation(P, Q);
    const centroidP = computeCentroid(P);
    const centroidQ = computeCentroid(Q);
    const t_new = vec3Subtract(centroidQ, mat3Vec3Multiply(R_new, centroidP));

    this.R = mat3Multiply(R_new, this.R);
    this.t = vec3Add(mat3Vec3Multiply(R_new, this.t), t_new);
    this.transformedPoints = applyTransform(this.transformedPoints, R_new, t_new);

    this.history.push({
      iteration: this.iteration, error: meanError,
      R: this.R.map(row => [...row]), t: [...this.t]
    });

    this.iteration++;
    if (this.history.length >= 2) {
      if (Math.abs(this.history[this.history.length-2].error - this.history[this.history.length-1].error) < 1e-6) {
        this.converged = true;
      }
    }

    return { iteration: this.iteration, error: meanError, converged: this.converged, name: this.name };
  }
}
