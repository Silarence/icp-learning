// tests/math.test.js
import { describe, it, expect } from 'vitest';
import {
  vec3Subtract, vec3Add, vec3Dot, vec3Cross, vec3Length, vec3Normalize,
  mat3Multiply, mat3Transpose, mat3Vec3Multiply,
  eulerToMatrix, computeCentroid, euclideanDistance
} from '../src/math/matrix.js';
import { quaternionToMatrix, matrixToQuaternion, computeOptimalRotation } from '../src/math/quaternion.js';
import { KDTree } from '../src/math/kdtree.js';

describe('Vector operations', () => {
  it('vec3Subtract', () => {
    expect(vec3Subtract([5,4,3], [1,2,3])).toEqual([4,2,0]);
  });

  it('vec3Add', () => {
    expect(vec3Add([1,2,3], [4,5,6])).toEqual([5,7,9]);
  });

  it('vec3Dot', () => {
    expect(vec3Dot([1,0,0], [0,1,0])).toBe(0);
    expect(vec3Dot([1,2,3], [4,5,6])).toBe(32);
  });

  it('vec3Cross', () => {
    const result = vec3Cross([1,0,0], [0,1,0]);
    expect(result[0]).toBeCloseTo(0);
    expect(result[1]).toBeCloseTo(0);
    expect(result[2]).toBeCloseTo(1);
  });

  it('vec3Length', () => {
    expect(vec3Length([3,4,0])).toBe(5);
  });

  it('vec3Normalize', () => {
    const n = vec3Normalize([3,4,0]);
    expect(n[0]).toBeCloseTo(0.6);
    expect(n[1]).toBeCloseTo(0.8);
    expect(n[2]).toBeCloseTo(0);
  });

  it('vec3Normalize zero vector', () => {
    expect(vec3Normalize([0,0,0])).toEqual([0,0,0]);
  });
});

describe('Matrix operations', () => {
  it('mat3Multiply by identity', () => {
    const A = [[1,2,3],[4,5,6],[7,8,9]];
    const I = [[1,0,0],[0,1,0],[0,0,1]];
    expect(mat3Multiply(A, I)).toEqual(A);
  });

  it('mat3Transpose', () => {
    const A = [[1,2,3],[4,5,6],[7,8,9]];
    expect(mat3Transpose(A)).toEqual([[1,4,7],[2,5,8],[3,6,9]]);
  });

  it('mat3Vec3Multiply identity', () => {
    const I = [[1,0,0],[0,1,0],[0,0,1]];
    expect(mat3Vec3Multiply(I, [2,3,4])).toEqual([2,3,4]);
  });
});

describe('KD-Tree', () => {
  it('findNearest returns closest point', () => {
    const points = [[0,0,0], [1,1,1], [2,2,2], [10,10,10]];
    const tree = new KDTree(points);
    const result = tree.findNearest([0.1, 0.1, 0.1]);
    expect(result.index).toBe(0);
    expect(result.distance).toBeLessThan(0.2);
  });

  it('findNearest handles single point', () => {
    const tree = new KDTree([[5,5,5]]);
    const result = tree.findNearest([0,0,0]);
    expect(result.index).toBe(0);
  });

  it('findNearest exact match', () => {
    const points = [[1,2,3], [4,5,6], [7,8,9]];
    const tree = new KDTree(points);
    const result = tree.findNearest([4,5,6]);
    expect(result.index).toBe(1);
    expect(result.distance).toBe(0);
  });
});

describe('Centroid', () => {
  it('computeCentroid of three points', () => {
    const c = computeCentroid([[1,0,0], [0,1,0], [0,0,1]]);
    expect(c[0]).toBeCloseTo(1/3);
    expect(c[1]).toBeCloseTo(1/3);
    expect(c[2]).toBeCloseTo(1/3);
  });

  it('computeCentroid empty returns zeros', () => {
    expect(computeCentroid([])).toEqual([0,0,0]);
  });
});

describe('Euler to Matrix', () => {
  it('zero angles gives identity', () => {
    const R = eulerToMatrix([0,0,0]);
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 3; j++)
        expect(R[i][j]).toBeCloseTo(i === j ? 1 : 0);
  });

  it('90 degrees around Z', () => {
    const R = eulerToMatrix([0,0,90]);
    expect(R[0][0]).toBeCloseTo(0);
    expect(R[0][1]).toBeCloseTo(1);
    expect(R[1][0]).toBeCloseTo(-1);
    expect(R[1][1]).toBeCloseTo(0);
  });
});

describe('Quaternion operations', () => {
  it('quaternion roundtrip identity', () => {
    const R = [[1,0,0],[0,1,0],[0,0,1]];
    const q = matrixToQuaternion(R);
    const R2 = quaternionToMatrix(q);
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 3; j++)
        expect(R2[i][j]).toBeCloseTo(R[i][j]);
  });
});

describe('Optimal Rotation', () => {
  it('recovers identity for identical point sets', () => {
    const points = [[1,0,0],[0,1,0],[0,0,1],[-1,0,0],[0,-1,0],[0,0,-1]];
    const R = computeOptimalRotation(points, points);
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 3; j++)
        expect(R[i][j]).toBeCloseTo(i === j ? 1 : 0);
  });

  it('produces valid rotation matrix (det=1)', () => {
    const P = [[1,0,0],[0,1,0],[0,0,1],[-1,0,0]];
    const Q = [[0,1,0],[-1,0,0],[0,0,1],[0,-1,0]];
    const R = computeOptimalRotation(P, Q);
    const det = R[0][0]*(R[1][1]*R[2][2]-R[1][2]*R[2][1])
              - R[0][1]*(R[1][0]*R[2][2]-R[1][2]*R[2][0])
              + R[0][2]*(R[1][0]*R[2][1]-R[1][1]*R[2][0]);
    expect(Math.abs(det)).toBeCloseTo(1, 3);
  });
});
