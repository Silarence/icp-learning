// src/viz/scene.js
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export class IcpVisualizer {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    if (!this.container) return;

    this.scene = new THREE.Scene();
    const w = this.container.clientWidth || 600;
    const h = this.container.clientHeight || 480;
    this.camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 100);
    this.camera.position.set(8, 6, 10);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setClearColor(0x0a0a1a, 1);
    this.container.appendChild(this.renderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.1;

    // Lighting
    const ambient = new THREE.AmbientLight(0x404060, 0.8);
    this.scene.add(ambient);
    const dirLight = new THREE.DirectionalLight(0xffffff, 1.0);
    dirLight.position.set(5, 10, 7);
    this.scene.add(dirLight);

    // Grid
    const gridHelper = new THREE.GridHelper(10, 20, 0x6C5CE7, 0x2a2a4a);
    gridHelper.material.transparent = true;
    gridHelper.material.opacity = 0.3;
    this.scene.add(gridHelper);

    const axesHelper = new THREE.AxesHelper(4);
    this.scene.add(axesHelper);

    // Groups
    this.sourceGroup = new THREE.Group();
    this.targetGroup = new THREE.Group();
    this.matchLinesGroup = new THREE.Group();
    this.arrowsGroup = new THREE.Group();
    this.labelsGroup = new THREE.Group();
    this.trajectoryGroup = new THREE.Group();
    this.linesGroup = new THREE.Group();
    this.scene.add(this.sourceGroup);
    this.scene.add(this.targetGroup);
    this.scene.add(this.matchLinesGroup);
    this.scene.add(this.arrowsGroup);
    this.scene.add(this.labelsGroup);
    this.scene.add(this.trajectoryGroup);
    this.scene.add(this.linesGroup);

    this._animId = null;
    this._onResize = () => this.onResize();
    window.addEventListener('resize', this._onResize);
    this.animate();
  }

  animate() {
    this._animId = requestAnimationFrame(() => this.animate());
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }

  onResize() {
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  _clearGroup(group) {
    while (group.children.length > 0) {
      const child = group.children[0];
      if (child.geometry) child.geometry.dispose();
      if (child.material) child.material.dispose();
      group.remove(child);
    }
  }

  clearSource() { this._clearGroup(this.sourceGroup); }
  clearTarget() { this._clearGroup(this.targetGroup); }
  clearMatchLines() { this._clearGroup(this.matchLinesGroup); }
  clearArrows() { this._clearGroup(this.arrowsGroup); }
  clearLabels() { this._clearGroup(this.labelsGroup); }
  clearTrajectory() { this._clearGroup(this.trajectoryGroup); }
  clearLines() { this._clearGroup(this.linesGroup); }

  clearAll() {
    this.clearSource(); this.clearTarget(); this.clearMatchLines();
    this.clearArrows(); this.clearLabels(); this.clearTrajectory(); this.clearLines();
  }

  // === Point clouds ===
  addSourcePoints(points, color = 0xFF6B6B, size = 0.08) {
    this._clearGroup(this.sourceGroup);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(points.flat(), 3));
    const mat = new THREE.PointsMaterial({
      color, size, sizeAttenuation: true,
      transparent: true, opacity: 0.9,
      blending: THREE.AdditiveBlending
    });
    this.sourceGroup.add(new THREE.Points(geo, mat));
  }

  addTargetPoints(points, color = 0x4488ff, size = 0.08) {
    this._clearGroup(this.targetGroup);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(points.flat(), 3));
    const mat = new THREE.PointsMaterial({
      color, size, sizeAttenuation: true,
      transparent: true, opacity: 0.9,
      blending: THREE.AdditiveBlending
    });
    this.targetGroup.add(new THREE.Points(geo, mat));
  }

  // === Heatmap points (color by value) ===
  addHeatmapPoints(points, values, colorLow = 0x00ff88, colorHigh = 0xff4444) {
    this._clearGroup(this.sourceGroup);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(points.flat(), 3));

    const colors = new Float32Array(points.length * 3);
    const maxVal = Math.max(...values, 0.001);
    const cLow = new THREE.Color(colorLow);
    const cHigh = new THREE.Color(colorHigh);
    for (let i = 0; i < points.length; i++) {
      const t = Math.min(values[i] / maxVal, 1);
      const c = cLow.clone().lerp(cHigh, t);
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({
      size: 0.08, sizeAttenuation: true, vertexColors: true,
      transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending
    });
    this.sourceGroup.add(new THREE.Points(geo, mat));
  }

  // === Match lines with per-pair colors ===
  addMatchLines(pairs, color = 0x88ff88, opacity = 0.3) {
    this._clearGroup(this.matchLinesGroup);
    if (!pairs || pairs.length === 0) return;
    const positions = [];
    for (const [p1, p2] of pairs) {
      positions.push(p1[0], p1[1], p1[2], p2[0], p2[1], p2[2]);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    const mat = new THREE.LineBasicMaterial({
      color, transparent: true, opacity
    });
    this.matchLinesGroup.add(new THREE.LineSegments(geo, mat));
  }

  // === Colored match lines (per-pair color based on distance) ===
  addColoredMatchLines(pairs, distances, maxDist = 1) {
    this._clearGroup(this.matchLinesGroup);
    if (!pairs || pairs.length === 0) return;
    const positions = [];
    const colors = [];
    const cNear = new THREE.Color(0x00ff88);
    const cFar = new THREE.Color(0xff4444);
    for (let i = 0; i < pairs.length; i++) {
      const [p1, p2] = pairs[i];
      positions.push(p1[0], p1[1], p1[2], p2[0], p2[1], p2[2]);
      const t = Math.min((distances[i] || 0) / maxDist, 1);
      const c = cNear.clone().lerp(cFar, t);
      for (let k = 0; k < 2; k++) {
        colors.push(c.r, c.g, c.b);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    const mat = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.5 });
    this.matchLinesGroup.add(new THREE.LineSegments(geo, mat));
  }

  // === Arrows ===
  addArrows(origins, directions, color = 0xffaa00, length = 0.5, headLength = 0.15) {
    this.arrowsGroup.add(
      ...origins.map((origin, i) => {
        const dir = new THREE.Vector3(directions[i][0], directions[i][1], directions[i][2]).normalize();
        return new THREE.ArrowHelper(dir, new THREE.Vector3(origin[0], origin[1], origin[2]), length, color, headLength);
      })
    );
  }

  addArrow(from, to, color = 0xffaa00, headLength = 0.15) {
    const origin = new THREE.Vector3(from[0], from[1], from[2]);
    const target = new THREE.Vector3(to[0], to[1], to[2]);
    const dir = target.clone().sub(origin);
    const len = dir.length();
    if (len < 0.001) return;
    dir.normalize();
    this.arrowsGroup.add(new THREE.ArrowHelper(dir, origin, len, color, Math.min(headLength, len * 0.3)));
  }

  // === Lines ===
  addLine(from, to, color = 0xffffff, dashed = false) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute([from[0], from[1], from[2], to[0], to[1], to[2]], 3));
    const mat = dashed
      ? new THREE.LineDashedMaterial({ color, dashSize: 0.05, gapSize: 0.05, transparent: true, opacity: 0.6 })
      : new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.6 });
    const line = new THREE.Line(geo, mat);
    if (dashed) line.computeLineDistances();
    this.linesGroup.add(line);
  }

  addPlane(center, normal, size = 2, color = 0x6C5CE7, opacity = 0.15) {
    const geo = new THREE.PlaneGeometry(size, size);
    const mat = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, transparent: true, opacity });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(center[0], center[1], center[2]);
    const up = new THREE.Vector3(0, 1, 0);
    const n = new THREE.Vector3(normal[0], normal[1], normal[2]).normalize();
    const quat = new THREE.Quaternion().setFromUnitVectors(up, n);
    mesh.quaternion.copy(quat);
    this.linesGroup.add(mesh);
  }

  // === Trajectory (ICP convergence path) ===
  addTrajectory(points, color = 0xffaa00) {
    this._clearGroup(this.trajectoryGroup);
    if (!points || points.length < 2) return;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(points.flat(), 3));
    const mat = new THREE.LineBasicMaterial({ color, linewidth: 2, transparent: true, opacity: 0.8 });
    this.trajectoryGroup.add(new THREE.Line(geo, mat));
    // Add small spheres at each point
    const sphereGeo = new THREE.SphereGeometry(0.04, 8, 8);
    const sphereMat = new THREE.MeshBasicMaterial({ color });
    for (const p of points) {
      const sphere = new THREE.Mesh(sphereGeo, sphereMat);
      sphere.position.set(p[0], p[1], p[2]);
      this.trajectoryGroup.add(sphere);
    }
  }

  // === Text labels ===
  addLabel(text, position, color = '#ffffff', fontSize = 14) {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = 256;
    canvas.height = 64;
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.roundRect ? ctx.roundRect(4, 4, canvas.width - 8, canvas.height - 8, 8) : null;
    ctx.fill();
    ctx.font = `bold ${fontSize}px Inter, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = color;
    ctx.fillText(text, canvas.width / 2, canvas.height / 2);

    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    const spriteMat = new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false });
    const sprite = new THREE.Sprite(spriteMat);
    sprite.position.set(position[0], position[1], position[2]);
    sprite.scale.set(1.5, 0.4, 1);
    this.labelsGroup.add(sprite);
  }

  // === Bounding box ===
  addBoundingBox(center, size, color = 0x6C5CE7) {
    const geo = new THREE.BoxGeometry(size[0], size[1], size[2]);
    const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.3 });
    const wireframe = new THREE.LineSegments(new THREE.EdgesGeometry(geo), mat);
    wireframe.position.set(center[0], center[1], center[2]);
    this.linesGroup.add(wireframe);
  }

  setSourceTransform(R, t) {
    this.sourceGroup.position.set(t[0], t[1], t[2]);
    const euler = new THREE.Euler();
    const m = new THREE.Matrix4();
    m.set(
      R[0][0], R[0][1], R[0][2], 0,
      R[1][0], R[1][1], R[1][2], 0,
      R[2][0], R[2][1], R[2][2], 0,
      0, 0, 0, 1
    );
    euler.setFromRotationMatrix(m);
    this.sourceGroup.rotation.copy(euler);
  }

  resetView() {
    this.camera.position.set(8, 6, 10);
    this.controls.target.set(0, 0, 0);
    this.controls.update();
  }

  dispose() {
    if (this._animId) cancelAnimationFrame(this._animId);
    window.removeEventListener('resize', this._onResize);
    [this.sourceGroup, this.targetGroup, this.matchLinesGroup,
     this.arrowsGroup, this.labelsGroup, this.trajectoryGroup, this.linesGroup]
      .forEach(g => this._clearGroup(g));
    this.renderer.dispose();
    if (this.container && this.renderer.domElement.parentNode) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
