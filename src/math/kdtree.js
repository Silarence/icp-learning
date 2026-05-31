// src/math/kdtree.js
class KDTreeNode {
  constructor(point, index, left, right, axis) {
    this.point = point;
    this.index = index;
    this.left = left;
    this.right = right;
    this.axis = axis;
  }
}

export class KDTree {
  constructor(points) {
    this.points = points;
    this.root = this._build(points.map((p, i) => ({ point: p, index: i })), 0);
  }

  _build(items, depth) {
    if (items.length === 0) return null;
    const axis = depth % 3;
    items.sort((a, b) => a.point[axis] - b.point[axis]);
    const mid = Math.floor(items.length / 2);
    return new KDTreeNode(
      items[mid].point, items[mid].index,
      this._build(items.slice(0, mid), depth + 1),
      this._build(items.slice(mid + 1), depth + 1),
      axis
    );
  }

  findNearest(target) {
    const state = { best: null, bestDist: Infinity };
    this._search(this.root, target, 0, state);
    return {
      point: state.best ? state.best.point : null,
      index: state.best ? state.best.index : -1,
      distance: state.bestDist
    };
  }

  _search(node, target, depth, state) {
    if (node === null) return;
    const axis = depth % 3;
    const dist = this._dist(target, node.point);

    if (dist < state.bestDist) {
      state.best = node;
      state.bestDist = dist;
    }

    const diff = target[axis] - node.point[axis];
    const first = diff <= 0 ? node.left : node.right;
    const second = diff <= 0 ? node.right : node.left;

    this._search(first, target, depth + 1, state);
    if (diff * diff < state.bestDist) {
      this._search(second, target, depth + 1, state);
    }
  }

  _dist(a, b) {
    const dx = a[0]-b[0], dy = a[1]-b[1], dz = a[2]-b[2];
    return Math.sqrt(dx*dx + dy*dy + dz*dz);
  }
}
