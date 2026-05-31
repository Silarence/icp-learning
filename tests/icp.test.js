// tests/icp.test.js
import { describe, it, expect } from 'vitest';
import { IcpBase } from '../src/icp/base.js';
import { IcpPointToPlane } from '../src/icp/point-to-plane.js';
import { IcpGeneralized } from '../src/icp/generalized.js';
import { generateSphere, transformPoints } from '../src/data/models.js';
import { eulerToMatrix } from '../src/math/matrix.js';

describe('IcpBase (Point-to-Point)', () => {
  it('error decreases monotonically', () => {
    const src = generateSphere(200, 1.0);
    const R_gt = eulerToMatrix([20, 15, 10]);
    const t_gt = [0.5, 0.3, 0.2];
    const tgt = transformPoints(src, R_gt, t_gt, 0.01);

    const icp = new IcpBase();
    icp.setData(src, tgt);
    icp.iterate(30);

    const errors = icp.getErrorHistory();
    expect(errors.length).toBeGreaterThan(1);
    for (let i = 1; i < errors.length; i++) {
      expect(errors[i].error).toBeLessThanOrEqual(errors[i-1].error + 0.001);
    }
  });

  it('converges within 30 iterations', () => {
    const src = generateSphere(100, 1.0);
    const R_gt = eulerToMatrix([30, 20, 15]);
    const tgt = transformPoints(src, R_gt, [0.5, 0.3, 0.2], 0.01);

    const icp = new IcpBase();
    icp.setData(src, tgt);
    const steps = icp.iterate(30);

    expect(icp.converged).toBe(true);
    expect(steps.length).toBeLessThanOrEqual(30);
  });

  it('reset restores initial state', () => {
    const src = generateSphere(100, 1.0);
    const tgt = transformPoints(src, eulerToMatrix([20,15,10]), [0.5,0.3,0.2], 0.01);

    const icp = new IcpBase();
    icp.setData(src, tgt);
    icp.iterate(5);
    icp.reset();

    expect(icp.iteration).toBe(0);
    expect(icp.converged).toBe(false);
    expect(icp.history.length).toBe(0);
  });
});

describe('Icp Variants', () => {
  it('Point-to-Plane executes without error', () => {
    const src = generateSphere(100, 1.0);
    const tgt = transformPoints(src, eulerToMatrix([25,15,10]), [0.5,0.3,0.2], 0.01);

    const icp = new IcpPointToPlane();
    icp.setData(src, tgt);
    const steps = icp.iterate(20);

    expect(steps.length).toBeGreaterThan(0);
    expect(steps[steps.length-1].error).toBeLessThan(steps[0].error);
  });

  it('Generalized ICP executes without error', () => {
    const src = generateSphere(100, 1.0);
    const tgt = transformPoints(src, eulerToMatrix([25,15,10]), [0.5,0.3,0.2], 0.01);

    const icp = new IcpGeneralized();
    icp.setData(src, tgt);
    const steps = icp.iterate(20);

    expect(steps.length).toBeGreaterThan(0);
    expect(steps[steps.length-1].error).toBeLessThan(steps[0].error);
  });
});
