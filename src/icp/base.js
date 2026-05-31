// src/icp/base.js
import { computeOptimalRotation, computeOptimalTranslation } from '../math/quaternion.js';
import {
  mat3Multiply, vec3Add, mat3Vec3Multiply, applyTransform,
  computeCentroid
} from '../math/matrix.js';
import { KDTree } from '../math/kdtree.js';

export class IcpBase {
  constructor() {
    this.sourcePoints = [];
    this.targetPoints = [];
    this.transformedPoints = [];
    this.R = [[1,0,0],[0,1,0],[0,0,1]];
    this.t = [0, 0, 0];
    this.history = [];
    this.iteration = 0;
    this.converged = false;
    this.correspondences = [];
    this.kdtree = null;
    this.name = 'Point-to-Point';
  }

  setData(source, target) {
    this.sourcePoints = source.map(p => [...p]);
    this.targetPoints = target.map(p => [...p]);
    this.transformedPoints = source.map(p => [...p]);
    this.kdtree = new KDTree(target);
    this.reset();
  }

  reset() {
    this.R = [[1,0,0],[0,1,0],[0,0,1]];
    this.t = [0, 0, 0];
    this.transformedPoints = this.sourcePoints.map(p => [...p]);
    this.history = [];
    this.iteration = 0;
    this.converged = false;
    this.correspondences = [];
    this.kdtree = new KDTree(this.targetPoints);
  }

  setInitialTransform(R, t) {
    this.R = R;
    this.t = t;
    this.transformedPoints = applyTransform(this.sourcePoints, R, t);
    this.history = [];
    this.iteration = 0;
    this.converged = false;
  }

  step() {
    if (this.converged) return { converged: true, error: this.getCurrentError() };

    // Match using KD-Tree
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

    // Minimize
    const P = this.transformedPoints;
    const Q = this.correspondences.map(c => c.target);
    const R_new = computeOptimalRotation(P, Q);
    const centroidP = computeCentroid(P);
    const centroidQ = computeCentroid(Q);
    const t_new = computeOptimalTranslation(centroidP, centroidQ, R_new);

    // Apply
    this.R = mat3Multiply(R_new, this.R);
    this.t = vec3Add(mat3Vec3Multiply(R_new, this.t), t_new);
    this.transformedPoints = applyTransform(this.transformedPoints, R_new, t_new);

    this.history.push({
      iteration: this.iteration,
      error: meanError,
      R: this.R.map(row => [...row]),
      t: [...this.t],
      correspondences: this.correspondences.map(c => ({
        source: [...c.source], target: [...c.target], distance: c.distance
      }))
    });

    this.iteration++;
    if (this.history.length >= 2) {
      const prev = this.history[this.history.length - 2].error;
      const curr = this.history[this.history.length - 1].error;
      if (Math.abs(prev - curr) < 1e-6) this.converged = true;
    }

    return { iteration: this.iteration, error: meanError, converged: this.converged, name: this.name };
  }

  iterate(maxSteps = 50) {
    const steps = [];
    for (let i = 0; i < maxSteps; i++) {
      steps.push(this.step());
      if (this.converged) break;
    }
    return steps;
  }

  getCurrentError() {
    let total = 0;
    for (const p of this.transformedPoints) {
      total += this.kdtree.findNearest(p).distance;
    }
    return total / this.transformedPoints.length;
  }

  getErrorHistory() {
    return this.history.map(h => ({ iteration: h.iteration, error: h.error }));
  }
}
