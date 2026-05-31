import { buildContent } from '../renderer.js';

const zhBlocks = [
  { type: 'chapter-header', number: '第八章', enNumber: 'Chapter 8', title: '代码走读', enTitle: 'Code Walkthrough', subtitle: '逐行解读完整的 ICP 实现', enSubtitle: 'A line-by-line walkthrough of the complete ICP implementation' },

  // =========================================================================
  // 1. Architecture Overview
  // =========================================================================

  { type: 'heading', level: 2, id: 'sec-架构概览', zh: '架构概览', en: 'Architecture Overview' },

  { type: 'toc', items: [
    { id: 'sec-kd-tree-加速最近邻搜索', zh: 'KD-Tree：加速最近邻搜索', en: 'KD-Tree: Accelerating Nearest Neighbor Search' },
    { id: 'sec-四元数求解器-最优旋转计算', zh: '四元数求解器：最优旋转计算', en: 'Quaternion Solver: Computing the Optimal Rotation' },
    { id: 'sec-icp-引擎-step-方法详解', zh: 'ICP 引擎：step() 方法详解', en: 'ICP Engine: The step() Method in Detail' },
    { id: 'sec-point-to-plane-法线引导的配准', zh: 'Point-to-Plane：法线引导的配准', en: 'Point-to-Plane: Normal-Guided Registration' },
    { id: 'sec-如何添加新的-icp-变体', zh: '如何添加新的 ICP 变体', en: 'How to Add a New ICP Variant' },
    { id: 'sec-练习', zh: '练习', en: 'Exercises' },
  ] },

  { type: 'paragraph', zh: '在经历了前面七章的理论学习和交互实验之后，现在是时候深入代码层面了。本章将逐行分析本网站所使用的 ICP 实现代码，帮助你理解理论知识如何转化为可运行的算法。代码组织为三个核心模块，形成清晰的"数学→ICP引擎→可视化"分层架构。', en: 'After seven chapters of theory and interactive experiments, it is time to dive into the actual code. This chapter provides a line-by-line analysis of the ICP implementation powering this website, helping you understand how theoretical knowledge translates into working algorithms. The code is organized into three core modules that form a clean "math - ICP engine - visualization" layered architecture.' },

  { type: 'heading', level: 3, zh: '目录结构', en: 'Directory Structure' },

  { type: 'paragraph', zh: '整个 ICP 引擎的源代码位于 src/ 目录下，分为三个子目录：', en: 'The entire ICP engine source code lives under the src/ directory, divided into three subdirectories:' },

  { type: 'list', items: [
    { zh: 'src/math/ — 数学工具库。包含 KD-Tree 空间索引、四元数求解器、矩阵运算（乘法、SVD、质心计算）和 Rodrigues 公式等基础数学功能。这些模块不依赖任何外部库，全部从头实现。', en: 'src/math/ — Math utilities. Contains the KD-Tree spatial index, quaternion solver, matrix operations (multiplication, SVD, centroid computation), and Rodrigues formula. These modules are implemented from scratch with no external dependencies.' },
    { zh: 'src/icp/ — ICP 算法引擎。包含基类 IcpBase（实现了经典 Point-to-Point ICP）、派生类 IcpPointToPlane（实现了 Point-to-Plane 变体）和 IcpGeneralized（Generalized ICP 的框架）。每个类都封装了完整的"匹配-优化-应用-检查"循环。', en: 'src/icp/ — ICP algorithm engine. Contains the base class IcpBase (classic Point-to-Point ICP), derived class IcpPointToPlane (Point-to-Plane variant), and IcpGeneralized (Generalized ICP framework). Each class encapsulates the complete "match-optimize-apply-check" loop.' },
    { zh: 'src/viz/ — 3D 可视化层。包含 IcpVisualizer（基于 Three.js 的三维场景渲染）、粒子系统和误差图表。提供点云渲染、匹配线绘制和误差曲线等可视化功能。', en: 'src/viz/ — 3D visualization layer. Contains IcpVisualizer (Three.js-based 3D scene rendering), particle system, and error chart. Provides point cloud rendering, match line drawing, and error curve visualization.' },
  ] },

  { type: 'callout', style: 'info', title: '数据流', enTitle: 'Data Flow', zh: '数据流方向是单向的：math 模块提供数学原语，icp 模块使用 math 模块进行变换求解和最近邻搜索，viz 模块使用 icp 模块的输出来渲染配准过程。这种分层设计使得每个模块可以独立测试和复用。', en: 'The data flow is unidirectional: the math module provides primitives, the icp module uses the math module for transformation solving and nearest neighbor search, and the viz module uses the icp module\'s output to render the registration process. This layered design enables independent testing and reuse of each module.' },

  { type: 'space' },

  // =========================================================================
  // 2. KD-Tree
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-kd-tree-加速最近邻搜索', zh: 'KD-Tree：加速最近邻搜索', en: 'KD-Tree: Accelerating Nearest Neighbor Search' },

  { type: 'paragraph', zh: 'KD-Tree（k-dimensional tree）是 ICP 算法中最重要的加速数据结构。它将在目标点云中搜索最近邻的复杂度从 O(n) 降低到 O(log n)，使 ICP 能够处理大规模点云。完整的实现位于 src/math/kdtree.js 中。', en: 'The KD-Tree (k-dimensional tree) is the most important acceleration data structure in the ICP algorithm. It reduces the complexity of nearest neighbor search in the target point cloud from O(n) to O(log n), enabling ICP to handle large point clouds. The complete implementation is in src/math/kdtree.js.' },

  { type: 'heading', level: 3, zh: '建树：递归中位数分割', en: 'Building: Recursive Median Splitting' },

  { type: 'paragraph', zh: '建树过程采用递归策略：在每一层选择一个维度，沿该维度对点集排序，取中位数作为分割点，然后递归处理左右子集。维度按 0→1→2→0→1→2... 的顺序循环选择（即 x→y→z→x→y→z...）。', en: 'The tree building process uses a recursive strategy: at each level, select a dimension, sort the points along that dimension, pick the median as the split point, and recursively process the left and right subsets. Dimensions cycle through 0-1-2-0-1-2... (i.e., x-y-z-x-y-z...).' },

  { type: 'code-block', language: 'javascript', code: '_build(items, depth) {\n  if (items.length === 0) return null;\n  const axis = depth % 3;          // cycle through x, y, z\n  items.sort((a, b) => a.point[axis] - b.point[axis]);\n  const mid = Math.floor(items.length / 2);\n  return new KDTreeNode(\n    items[mid].point, items[mid].index,\n    this._build(items.slice(0, mid), depth + 1),\n    this._build(items.slice(mid + 1), depth + 1),\n    axis\n  );\n}' },

{ type: 'paragraph', zh: '这段代码虽然简短，但包含了 KD-Tree 建树的核心思想。注意 sort 操作需要 O(n log n) 时间，建树的整体复杂度为 O(n log n)。在 ICP 的 setData() 方法中，KD-Tree 只构建一次，后续所有迭代复用同一棵树。', en: 'This short piece of code captures the core idea of KD-Tree construction. Note that the sort operation takes O(n log n) time, making the overall build complexity O(n log n). In the ICP setData() method, the KD-Tree is built only once and reused across all subsequent iterations.' },

  { type: 'heading', level: 3, zh: '搜索：轴对齐剪枝', en: 'Search: Axis-Aligned Pruning' },

  { type: 'paragraph', zh: '搜索过程从根节点开始，递归向下。关键优化在于"轴对齐剪枝"：如果目标点与当前分割平面之间的距离已经大于当前最佳距离，那么另一侧子树中的所有点都不可能更近，可以直接跳过。', en: 'The search starts at the root and recurses downward. The key optimization is "axis-aligned pruning": if the distance between the target point and the current splitting plane is already larger than the current best distance, then all points in the other subtree cannot be closer and can be skipped entirely.' },

  { type: 'code-block', language: 'javascript', code: '_search(node, target, depth, state) {\n  if (node === null) return;\n  const axis = depth % 3;\n  const dist = this._dist(target, node.point);\n\n  if (dist < state.bestDist) {      // found a closer point\n    state.best = node;\n    state.bestDist = dist;\n  }\n\n  const diff = target[axis] - node.point[axis];\n  const first = diff <= 0 ? node.left : node.right;\n  const second = diff <= 0 ? node.right : node.left;\n\n  this._search(first, target, depth + 1, state);\n  if (diff * diff < state.bestDist) {   // axis-aligned pruning!\n    this._search(second, target, depth + 1, state);\n  }\n}' },

{ type: 'paragraph', zh: '剪枝条件 diff² < bestDist 是 KD-Tree 高效的关键。这里比较的是沿当前分割轴方向的投影距离的平方与最佳欧氏距离的平方。如果投影距离已经大于最佳距离，那么另一侧的所有点必然更远（因为它们在当前轴上的差只会更大）。这个简单的几何观察将平均搜索复杂度从 O(n) 降到了 O(log n)。', en: 'The pruning condition diff² < bestDist is the key to KD-Tree efficiency. It compares the squared projected distance along the current split axis against the squared best Euclidean distance. If the projected distance already exceeds the best distance, then all points on the other side must be farther (since their difference along the current axis would only be larger). This simple geometric observation reduces average search complexity from O(n) to O(log n).' },

  { type: 'formula', latex: '\\text{Pruning condition: } (p_{\\text{axis}} - q_{\\text{axis}})^2 \\geq d_{\\text{best}}^2 \\implies \\text{skip subtree}' },

  { type: 'heading', level: 3, zh: '复杂度分析', en: 'Complexity Analysis' },

  { type: 'table',
    headers: ['操作', '暴力搜索', 'KD-Tree', '加速比（n=100k）'],
    enHeaders: ['Operation', 'Brute Force', 'KD-Tree', 'Speedup (n=100k)'],
    rows: [
      [{ zh: '建树', en: 'Building' }, { zh: 'O(1)', en: 'O(1)' }, { zh: 'O(n log n)', en: 'O(n log n)' }, { zh: '—', en: '—' }],
      [{ zh: '单次搜索', en: 'Single search' }, { zh: 'O(n)', en: 'O(n)' }, { zh: 'O(log n)', en: 'O(log n)' }, { zh: '~5000x', en: '~5000x' }],
      [{ zh: 'k 次搜索', en: 'k searches' }, { zh: 'O(kn)', en: 'O(kn)' }, { zh: 'O(k log n)', en: 'O(k log n)' }, { zh: '~5000x', en: '~5000x' }],
    ]
  },

  { type: 'paragraph', zh: '虽然建树需要 O(n log n) 的前期成本，但 ICP 的核心循环中每次迭代都要执行大量最近邻搜索（每个源点一次），KD-Tree 的 O(log n) 搜索时间带来的累积加速极为可观。对于 10 万个点的目标点云，建树只需一次，而每次搜索从 10 万次距离计算减少到约 17 次。', en: 'Although building the tree incurs an O(n log n) upfront cost, the core ICP loop performs many nearest neighbor searches per iteration (one per source point). The O(log n) search time of KD-Tree provides enormous cumulative speedup. For a 100k-point target cloud, the tree is built once, and each search is reduced from 100k distance computations to about 17.' },

  { type: 'space' },

  // =========================================================================
  // 3. Quaternion Solver
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-四元数求解器-最优旋转计算', zh: '四元数求解器：最优旋转计算', en: 'Quaternion Solver: Computing the Optimal Rotation' },

  { type: 'paragraph', zh: '四元数求解器位于 src/math/quaternion.js，它实现了通过四元数特征值分解求解最优旋转的完整流程。核心思路是将最优旋转问题转化为一个 4x4 对称矩阵的最大特征向量问题。', en: 'The quaternion solver resides in src/math/quaternion.js and implements the complete pipeline for solving the optimal rotation via quaternion eigenvalue decomposition. The core idea is to transform the optimal rotation problem into a 4x4 symmetric matrix largest-eigenvector problem.' },

  { type: 'heading', level: 3, zh: '构建对称矩阵', en: 'Building the Symmetric Matrix' },

  { type: 'paragraph', zh: '给定去中心化后的源点集 P_dev 和目标点集 Q_dev，首先计算协方差矩阵 H = P_dev^T Q_dev（一个 3x3 矩阵）。然后将 H 的元素填入一个 4x4 对称矩阵 A。这个矩阵 A 的最大特征值对应的特征向量就是最优旋转四元数。', en: 'Given the centered source points P_dev and target points Q_dev, we first compute the covariance matrix H = P_dev^T Q_dev (a 3x3 matrix). The elements of H are then arranged into a 4x4 symmetric matrix A. The eigenvector corresponding to the largest eigenvalue of A is the optimal rotation quaternion.' },

  { type: 'code-block', language: 'javascript', code: 'export function buildSymmetricMatrix(H) {\n  // H is the 3x3 cross-covariance matrix\n  return [\n    [H[0][0]+H[1][1]+H[2][2], H[1][2]-H[2][1], H[2][0]-H[0][2], H[0][1]-H[1][0]],\n    [H[1][2]-H[2][1], H[0][0]-H[1][1]-H[2][2], H[0][1]+H[1][0], H[0][2]+H[2][0]],\n    [H[2][0]-H[0][2], H[0][1]+H[1][0], H[1][1]-H[0][0]-H[2][2], H[1][2]+H[2][1]],\n    [H[0][1]-H[1][0], H[0][2]+H[2][0], H[1][2]+H[2][1], H[2][2]-H[0][0]-H[1][1]]\n  ];\n}' },

{ type: 'paragraph', zh: '这个矩阵的构造来自 Horn 1987 年的四元数配准方法。矩阵的每个元素都是 H 元素的线性组合，且矩阵是对称的（A[i][j] = A[j][i]），这使得后续的幂迭代可以稳定收敛。', en: 'The construction of this matrix follows Horn\'s 1987 quaternion-based registration method. Each element is a linear combination of H elements, and the matrix is symmetric (A[i][j] = A[j][i]), which ensures stable convergence during the subsequent power iteration.' },

  { type: 'heading', level: 3, zh: '幂迭代：高效求解最大特征向量', en: 'Power Iteration: Efficiently Finding the Largest Eigenvector' },

  { type: 'paragraph', zh: '幂迭代是一种简单而优雅的算法：从一个初始向量开始，反复左乘矩阵 A，每次迭代后归一化。经过足够多的迭代后，向量会收敛到 A 的最大特征值对应的特征向量。', en: 'Power iteration is a simple yet elegant algorithm: start with an initial vector, repeatedly left-multiply by matrix A, and normalize after each iteration. After enough iterations, the vector converges to the eigenvector corresponding to the largest eigenvalue of A.' },

  { type: 'code-block', language: 'javascript', code: 'export function computeOptimalRotation(P, Q) {\n  const centroidP = computeCentroid(P);      // Step 1: centroids\n  const centroidQ = computeCentroid(Q);\n  const centeredP = centerPoints(P, centroidP);  // Step 2: de-center\n  const centeredQ = centerPoints(Q, centroidQ);\n  const H = computeCovariance(centeredP, centeredQ);  // Step 3: covariance\n  const A = buildSymmetricMatrix(H);                // Step 4: 4x4 matrix\n\n  let q = [1, 0, 0, 0];           // Step 5: power iteration\n  for (let iter = 0; iter < 50; iter++) {\n    let qNext = [0, 0, 0, 0];\n    for (let i = 0; i < 4; i++)\n      for (let j = 0; j < 4; j++)\n        qNext[i] += A[i][j] * q[j];\n    const norm = Math.sqrt(qNext.reduce((s, v) => s + v*v, 0));\n    if (norm < 1e-10) break;\n    qNext = qNext.map(v => v / norm);           // normalize\n    const diff = q.reduce((s, v, i) => s + Math.abs(v - qNext[i]), 0);\n    q = qNext;\n    if (diff < 1e-10) break;                   // converged\n  }\n  return quaternionToMatrix(q);                 // Step 6: quaternion to matrix\n}' },

{ type: 'paragraph', zh: '这大约 20 行代码是整个 ICP 引擎的核心。注意以下几点：(1) 质心技巧将旋转和平移解耦；(2) 协方差矩阵 H 是一个 3x3 交叉协方差矩阵；(3) 幂迭代最多 50 次，但通常 5-10 次就能收敛；(4) 收敛判据检查四元数分量变化的总和。', en: 'These ~20 lines of code are the heart of the entire ICP engine. Note the following: (1) the centroid trick decouples rotation and translation; (2) the covariance matrix H is a 3x3 cross-covariance matrix; (3) power iteration runs at most 50 iterations but typically converges in 5-10; (4) the convergence criterion checks the sum of quaternion component changes.' },

  { type: 'heading', level: 3, zh: '四元数到旋转矩阵', en: 'Quaternion to Rotation Matrix' },

  { type: 'paragraph', zh: '求解出的最优四元数需要转换为 3x3 旋转矩阵才能应用。转换公式是标准化的四元数到旋转矩阵映射：', en: 'The optimal quaternion must be converted to a 3x3 rotation matrix for application. The conversion follows the standard quaternion-to-rotation-matrix mapping:' },

  { type: 'code-block', language: 'javascript', code: 'export function quaternionToMatrix(q) {\n  const [qw, qx, qy, qz] = q;\n  return [\n    [1-2*(qy*qy+qz*qz), 2*(qx*qy-qw*qz), 2*(qx*qz+qw*qy)],\n    [2*(qx*qy+qw*qz), 1-2*(qx*qx+qz*qz), 2*(qy*qz-qw*qx)],\n    [2*(qx*qz-qw*qy), 2*(qy*qz+qw*qx), 1-2*(qx*qx+qy*qy)]\n  ];\n}' },

{ type: 'paragraph', zh: '这个公式源于四元数的旋转性质。给定单位四元数 q = (w, x, y, z)，它对应的旋转矩阵就是上述形式。注意矩阵的每一列都是单位向量，且列之间互相正交，满足 R^T R = I 的旋转矩阵性质。', en: 'This formula derives from the rotational properties of quaternions. Given a unit quaternion q = (w, x, y, z), the corresponding rotation matrix takes the form above. Note that each column is a unit vector and columns are mutually orthogonal, satisfying the R^T R = I property of rotation matrices.' },

  { type: 'space' },

  // =========================================================================
  // 4. ICP Engine
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-icp-引擎-step-方法详解', zh: 'ICP 引擎：step() 方法详解', en: 'ICP Engine: The step() Method in Detail' },

  { type: 'paragraph', zh: 'src/icp/base.js 中的 IcpBase 类实现了经典的 Point-to-Point ICP。核心方法是 step()，它封装了一次完整的"匹配→优化→应用→检查"迭代。让我们逐行分析。', en: 'The IcpBase class in src/icp/base.js implements the classic Point-to-Point ICP. The core method is step(), which encapsulates one complete "match - optimize - apply - check" iteration. Let us analyze it line by line.' },

  { type: 'heading', level: 3, zh: '完整流程', en: 'Complete Flow' },

  { type: 'code-block', language: 'javascript', code: 'step() {\n  if (this.converged) return { converged: true, error: this.getCurrentError() };\n\n  // ---- Phase 1: Matching via KD-Tree ----\n  this.correspondences = [];\n  for (const p of this.transformedPoints) {\n    const result = this.kdtree.findNearest(p);\n    this.correspondences.push({\n      source: p,\n      target: this.targetPoints[result.index],\n      distance: result.distance\n    });\n  }\n\n  const meanError = this.correspondences.reduce(\n    (s, c) => s + c.distance, 0\n  ) / this.correspondences.length;\n\n  // ---- Phase 2: Minimization via Quaternion Solver ----\n  const P = this.transformedPoints;\n  const Q = this.correspondences.map(c => c.target);\n  const R_new = computeOptimalRotation(P, Q);\n  const centroidP = computeCentroid(P);\n  const centroidQ = computeCentroid(Q);\n  const t_new = computeOptimalTranslation(centroidP, centroidQ, R_new);\n\n  // ---- Phase 3: Apply Transformation ----\n  this.R = mat3Multiply(R_new, this.R);\n  this.t = vec3Add(mat3Vec3Multiply(R_new, this.t), t_new);\n  this.transformedPoints = applyTransform(\n    this.transformedPoints, R_new, t_new\n  );\n\n  // ---- Phase 4: Convergence Check ----\n  this.history.push({ iteration: this.iteration, error: meanError, ... });\n  this.iteration++;\n  if (this.history.length >= 2) {\n    const prev = this.history[this.history.length - 2].error;\n    const curr = this.history[this.history.length - 1].error;\n    if (Math.abs(prev - curr) < 1e-6) this.converged = true;\n  }\n  return { iteration: this.iteration, error: meanError, converged: ... };\n}' },

{ type: 'paragraph', zh: '让我们深入每个阶段：', en: 'Let us dive into each phase:' },

  { type: 'heading', level: 3, zh: '阶段一：匹配', en: 'Phase 1: Matching' },

  { type: 'paragraph', zh: '匹配阶段遍历所有已变换的源点，对每个点调用 this.kdtree.findNearest(p) 在目标点云中搜索最近邻。findNearest 方法返回最近点的坐标、索引和距离。我们将这个对应关系（源点、目标点、距离）存入 this.correspondences 数组，供后续优化使用。平均误差 meanError 被计算并记录到历史中。', en: 'The matching phase iterates over all transformed source points, calling this.kdtree.findNearest(p) for each to search for the nearest neighbor in the target cloud. The findNearest method returns the closest point\'s coordinates, index, and distance. Each correspondence (source, target, distance) is stored in this.correspondences array for subsequent optimization. The mean error is computed and recorded in history.' },

  { type: 'heading', level: 3, zh: '阶段二：优化', en: 'Phase 2: Minimization' },

  { type: 'paragraph', zh: '优化阶段将找到的对应关系传递给四元数求解器。注意这里使用的是 this.transformedPoints（当前变换后的源点位置），而不是原始源点。这是因为我们要在当前坐标系下计算增量变换，然后通过组合的方式更新全局变换。', en: 'The minimization phase passes the correspondences to the quaternion solver. Note that it uses this.transformedPoints (the current positions after the latest transformation) rather than the original source points. This is because we want to compute the incremental transformation in the current coordinate frame, then compose it into the global transformation.' },

  { type: 'paragraph', zh: 'computeOptimalTranslation 的实现非常简洁，它直接计算平移向量：t* = centroidQ - R * centroidP。这就是质心技巧的直接体现——平移完全由旋转决定。', en: 'The computeOptimalTranslation implementation is very concise: it directly computes the translation vector t* = centroidQ - R * centroidP. This is the direct manifestation of the centroid trick — the translation is entirely determined by the rotation.' },

  { type: 'heading', level: 3, zh: '阶段三：应用', en: 'Phase 3: Apply' },

  { type: 'paragraph', zh: '应用阶段将新计算出的变换组合到全局变换中。这里的关键是组合方式：R = R_new * R（左乘，因为 R_new 是在当前坐标系下的增量），t = R_new * t + t_new（先旋转旧平移再加新平移）。然后 applyTransform 将新变换应用到所有源点。', en: 'The apply phase composes the newly computed transformation into the global transformation. The key is the composition order: R = R_new * R (left-multiply, since R_new is an increment in the current frame), t = R_new * t + t_new (rotate the old translation, then add the new one). Then applyTransform applies the new transformation to all source points.' },

  { type: 'heading', level: 3, zh: '阶段四：收敛检查', en: 'Phase 4: Convergence Check' },

  { type: 'paragraph', zh: '收敛检查比较最近两次迭代的平均误差。如果变化小于 1e-6，则标记为已收敛。这是一个简单的绝对阈值方法。在实际应用中，有时会使用相对阈值（如 |prev - curr| / prev < 1e-4）来适应不同尺度的点云。', en: 'The convergence check compares the mean error of the last two iterations. If the change is below 1e-6, the algorithm is marked as converged. This is a simple absolute threshold approach. In practice, relative thresholds (e.g., |prev - curr| / prev < 1e-4) are sometimes used to handle point clouds at different scales.' },

  { type: 'space' },

  // =========================================================================
  // 5. Point-to-Plane
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-point-to-plane-法线引导的配准', zh: 'Point-to-Plane：法线引导的配准', en: 'Point-to-Plane: Normal-Guided Registration' },

  { type: 'paragraph', zh: 'Point-to-Plane ICP 在 src/icp/point-to-plane.js 中实现，它继承自 IcpBase 并覆盖了 step() 方法。与 Point-to-Point 最小化点到点距离不同，Point-to-Plane 最小化源点到目标点切平面的距离。这个误差度量在平滑表面上收敛更快。', en: 'Point-to-Plane ICP is implemented in src/icp/point-to-plane.js, extending IcpBase and overriding the step() method. Unlike Point-to-Point which minimizes point-to-point distance, Point-to-Plane minimizes the distance from each source point to the tangent plane of its corresponding target point. This error metric converges faster on smooth surfaces.' },

  { type: 'formula', latex: 'E(R, t) = \\sum_i ((R p_i + t - q_i) \\cdot n_{q_i})^2' },

  { type: 'heading', level: 3, zh: '法线估计', en: 'Normal Estimation' },

  { type: 'paragraph', zh: 'Point-to-Plane 需要知道目标点云中每个点的法线方向。estimateNormals 函数通过主成分分析（PCA）来估算法线：对每个点找到 k 个最近邻，计算它们的 3x3 协方差矩阵，然后通过逆幂迭代求解最小特征向量（即法线方向）。', en: 'Point-to-Plane requires the normal direction for each point in the target cloud. The estimateNormals function uses Principal Component Analysis (PCA) to estimate normals: for each point, find its k nearest neighbors, compute their 3x3 covariance matrix, then use inverse power iteration to find the smallest eigenvector (which corresponds to the normal direction).' },

  { type: 'code-block', language: 'javascript', code: 'function estimateNormals(points, k = 15) {\n  const globalCentroid = computeCentroid(points);\n\n  for (let i = 0; i < points.length; i++) {\n    const p = points[i];\n    const kNeighbors = findKNearest(points, p, k);   // get k nearest\n\n    const centroid = computeCentroid(kNeighbors);\n    const C = [[0,0,0],[0,0,0],[0,0,0]];             // covariance matrix\n    for (const nb of kNeighbors) {\n      const d = vec3Subtract(nb, centroid);\n      C[0][0] += d[0]*d[0]; C[0][1] += d[0]*d[1]; C[0][2] += d[0]*d[2];\n      C[1][0] += d[1]*d[0]; C[1][1] += d[1]*d[1]; C[1][2] += d[1]*d[2];\n      C[2][0] += d[2]*d[0]; C[2][1] += d[2]*d[1]; C[2][2] += d[2]*d[2];\n    }\n\n    let v = [1, 0, 0];                               // inverse power iteration\n    for (let iter = 0; iter < 15; iter++) {\n      const w = solve3x3(C, v);\n      const len = vec3Length(w);\n      if (len < 1e-12) break;\n      v = [w[0]/len, w[1]/len, w[2]/len];\n    }\n    // Orient normals away from global centroid\n    const toViewer = vec3Subtract(p, globalCentroid);\n    if (vec3Dot(v, toViewer) < 0) v = [-v[0], -v[1], -v[2]];\n    normals[i] = v;\n  }\n  return normals;\n}' },

{ type: 'paragraph', zh: '法线方向的一致性是一个重要细节。我们通过将法线朝向全局质心的方向来确保所有法线的朝向一致——这被称为"法线重定向"。如果法线随机朝向内外，配准结果将毫无意义。', en: 'Normal direction consistency is an important detail. We ensure all normals point in a consistent direction by orienting them away from the global centroid — this is called "normal reorientation." If normals pointed randomly inward and outward, the registration result would be meaningless.' },

  { type: 'heading', level: 3, zh: '线性化旋转优化', en: 'Linearized Rotation Optimization' },

  { type: 'paragraph', zh: '与 Point-to-Point 使用封闭解不同，Point-to-Plane 将旋转参数线性化。对于小角度，旋转矩阵可以近似为 R = I + [ω]×，其中 [ω]× 是角速度的斜对称矩阵。这使问题转化为求解一个 6x6 线性系统。', en: 'Unlike Point-to-Point which uses a closed-form solution, Point-to-Plane linearizes the rotation parameters. For small angles, the rotation matrix can be approximated as R = I + [omega]_x, where [omega]_x is the skew-symmetric matrix of angular velocity. This transforms the problem into solving a 6x6 linear system.' },

  { type: 'code-block', language: 'javascript', code: '// Build linear system A x = b\n// x = [omega_x, omega_y, omega_z, t_x, t_y, t_z]\nfor (const c of this.correspondences) {\n  const p = c.source;\n  const q = c.target;\n  const n = c.normal;\n\n  const pxn = vec3Cross(p, n);            // p x n\n\n  // Row a_i = [(p x n)^T, n^T]   (1x6)\n  A.push([pxn[0], pxn[1], pxn[2], n[0], n[1], n[2]]);\n  b.push(-vec3Dot(vec3Subtract(p, q), n));\n}\n\n// Build normal equations: A^T A x = A^T b\nconst ATA = Array(6).fill().map(() => Array(6).fill(0));\nconst ATb = Array(6).fill(0);\n\nfor (let i = 0; i < A.length; i++) {\n  for (let r = 0; r < 6; r++) {\n    ATb[r] += A[i][r] * b[i];\n    for (let c = 0; c < 6; c++) {\n      ATA[r][c] += A[i][r] * A[i][c];\n    }\n  }\n}\n\nconst x = solveLinearSystem6x6(ATA, ATb);  // Gaussian elimination\nconst omega = [x[0], x[1], x[2]];\nconst t_new = [x[3], x[4], x[5]];\nconst R_new = rodrigues(omega);            // convert to rotation matrix' },

{ type: 'paragraph', zh: '每个对应关系贡献一个残差方程：residual = ((R p + t - q) . n)。将这个残差对旋转参数 ω 求导，得到 1x6 的行向量 [(p × n)^T, n^T]。将所有对应关系的方程堆叠起来，就得到了一个超定线性系统，通过正规方程法（A^T A x = A^T b）求解。', en: 'Each correspondence contributes one residual equation: residual = ((R p + t - q) . n). Differentiating this residual with respect to the rotation parameters omega yields a 1x6 row vector [(p x n)^T, n^T]. Stacking all correspondence equations gives an overdetermined linear system, solved via the normal equations (A^T A x = A^T b).' },

  { type: 'paragraph', zh: '最后，使用 Rodrigues 公式将角速度向量 ω 转换为旋转矩阵 R_new。Rodrigues 公式的实现在 src/math/matrix.js 中，它将轴-角表示转换为 3x3 旋转矩阵。', en: 'Finally, Rodrigues formula converts the angular velocity vector omega into a rotation matrix R_new. The Rodrigues formula is implemented in src/math/matrix.js and converts an axis-angle representation into a 3x3 rotation matrix.' },

  { type: 'space' },

  // =========================================================================
  // 6. Adding a New Variant
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-如何添加新的-icp-变体', zh: '如何添加新的 ICP 变体', en: 'How to Add a New ICP Variant' },

  { type: 'paragraph', zh: '得益于面向对象的分层设计，添加新的 ICP 变体非常简单。只需继承 IcpBase 类并覆盖 step() 方法即可。下面是一个模板，展示了添加新变体所需的全部代码：', en: 'Thanks to the object-oriented layered design, adding a new ICP variant is straightforward. Simply extend the IcpBase class and override the step() method. Below is a template showing the complete code needed for adding a new variant:' },

  { type: 'code-block', language: 'javascript', code: 'import { IcpBase } from "./base.js";\nimport { computeOptimalRotation } from "../math/quaternion.js";\nimport { mat3Multiply, vec3Add, mat3Vec3Multiply,\n         applyTransform, computeCentroid } from "../math/matrix.js";\n\nexport class IcpMyVariant extends IcpBase {\n  constructor() {\n    super();\n    this.name = "My Variant";\n  }\n\n  step() {\n    if (this.converged) {\n      return { converged: true, error: this.getCurrentError() };\n    }\n\n    // ---- Phase 1: Matching ----\n    this.correspondences = [];\n    for (const p of this.transformedPoints) {\n      const result = this.kdtree.findNearest(p);\n      this.correspondences.push({\n        source: p,\n        target: this.targetPoints[result.index],\n        distance: result.distance\n      });\n    }\n\n    // ---- Phase 2: Your custom minimization here ----\n    const P = this.transformedPoints;\n    const Q = this.correspondences.map(c => c.target);\n    const R_new = computeOptimalRotation(P, Q);\n    const centroidP = computeCentroid(P);\n    const centroidQ = computeCentroid(Q);\n    const t_new = vec3Subtract(centroidQ, mat3Vec3Multiply(R_new, centroidP));\n\n    // ---- Phase 3: Apply ----\n    this.R = mat3Multiply(R_new, this.R);\n    this.t = vec3Add(mat3Vec3Multiply(R_new, this.t), t_new);\n    this.transformedPoints = applyTransform(this.transformedPoints, R_new, t_new);\n\n    // ---- Phase 4: Convergence ----\n    this.iteration++;\n    if (this.history.length >= 2) {\n      const prev = this.history[this.history.length - 2].error;\n      const curr = this.history[this.history.length - 1].error;\n      if (Math.abs(prev - curr) < 1e-6) this.converged = true;\n    }\n    return { iteration: this.iteration, error: meanError, converged: this.converged };\n  }\n}' },

{ type: 'paragraph', zh: '如果你想实现一个使用不同匹配策略或不同最小化方法的变体，只需修改对应的阶段即可。例如：', en: 'If you want to implement a variant with a different matching strategy or a different minimization method, simply modify the corresponding phase. For example:' },

  { type: 'bullet-list', items: [
    { zh: '替换匹配阶段：使用距离阈值过滤、法线一致性检测或互惠对应检查来剔除错误匹配。', en: 'Replace the matching phase: use distance thresholding, normal consistency checks, or reciprocal correspondence tests to filter bad matches.' },
    { zh: '替换最小化阶段：使用 SVD 分解代替四元数法，或者实现自己的鲁棒优化目标函数。', en: 'Replace the minimization phase: use SVD decomposition instead of the quaternion method, or implement your own robust optimization objective.' },
    { zh: '添加加权阶段：在匹配和最小化之间插入一个加权步骤，根据匹配质量动态调整每个对应关系的权重。', en: 'Add a weighting phase: insert a weighting step between matching and minimization to dynamically adjust each correspondence\'s weight based on match quality.' },
  ] },

  { type: 'space' },

  // =========================================================================
  // 7. Exercises
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-练习', zh: '练习', en: 'Exercises' },

  { type: 'exercise', id: 'ch8-ex1',
    question: '跟踪 step() 函数的一次迭代。假设源点云有两个点 P = {p₁=(0,0,0), p₂=(1,1,0)}，目标点云有两点 Q = {q₁=(1,0,0), q₂=(2,1,0)}。当前变换为 R=I, t=0。手动模拟 IcpBase.step() 的执行过程：(a) 匹配阶段：每个源点的最近邻是什么？(b) 计算出目标点集 Q_corr（对应点）；(c) 计算质心 centroidP 和 centroidQ；(d) （可选，跳过协方差和幂迭代的详细计算）描述 computeOptimalRotation 的输入和输出是什么？',
    enQuestion: 'Trace through one iteration of step(). Suppose the source cloud has two points P = {p₁=(0,0,0), p₂=(1,1,0)} and the target cloud has two points Q = {q₁=(1,0,0), q₂=(2,1,0)}. The current transformation is R=I, t=0. Manually simulate the execution of IcpBase.step(): (a) Matching phase: what is the nearest neighbor for each source point? (b) Determine the target correspondence set Q_corr; (c) Compute centroids centroidP and centroidQ; (d) (Optional, skip the detailed covariance and power iteration) Describe what are the input and output of computeOptimalRotation?',
    hint: '欧氏距离公式为 d(p,q) = sqrt((p_x-q_x)² + (p_y-q_y)² + (p_z-q_z)²)。p=(0,0,0) 到 q=(1,0,0) 的距离是 1，到 q=(2,1,0) 的距离是 sqrt(5)≈2.24。',
    enHint: 'Euclidean distance formula: d(p,q) = sqrt((p_x-q_x)² + (p_y-q_y)² + (p_z-q_z)²). Distance from p=(0,0,0) to q=(1,0,0) is 1, to q=(2,1,0) is sqrt(5)≈2.24.',
    answer: '(a) p₁=(0,0,0) 的最近邻是 q₁=(1,0,0)（距离 1），p₂=(1,1,0) 的最近邻是 q₂=(2,1,0)（距离 1）。(b) Q_corr = {q₁, q₂}。(c) centroidP = ((0+1)/2, (0+1)/2, (0+0)/2) = (0.5, 0.5, 0)；centroidQ = ((1+2)/2, (0+1)/2, 0) = (1.5, 0.5, 0)。(d) computeOptimalRotation(P, Q_corr) 的输入是去中心化后的源点集和目标点集（相对各自质心的偏移量），输出是一个 3x3 旋转矩阵，表示使 P 和 Q_corr 对齐的最优旋转。',
    enAnswer: '(a) p₁=(0,0,0) nearest neighbor is q₁=(1,0,0) (distance 1), p₂=(1,1,0) nearest neighbor is q₂=(2,1,0) (distance 1). (b) Q_corr = {q₁, q₂}. (c) centroidP = (0.5, 0.5, 0); centroidQ = (1.5, 0.5, 0). (d) computeOptimalRotation(P, Q_corr) takes the centered source and target point sets (offsets from their respective centroids) and returns a 3x3 rotation matrix representing the optimal rotation aligning P with Q_corr.' },

  { type: 'exercise', id: 'ch8-ex2',
    question: '在 IcpBase.step() 的匹配阶段之后，添加一个距离阈值过滤步骤。具体要求：(a) 在 correspondences 数组中，剔除距离超过 d_max = 2.0 的匹配对；(b) 修改 IcpBase 类，增加一个 this.maxDistance 属性，默认值为 Infinity（表示不过滤）；(c) 在 setData() 或构造函数中初始化这个属性。请写出需要修改或添加的代码片段。提示：可以创建一个新的类 IcpBaseWithThreshold extends IcpBase，或者在 step() 方法中添加过滤逻辑。',
    enQuestion: 'After the matching phase in IcpBase.step(), add a distance threshold filter. Requirements: (a) In the correspondences array, remove matches with distance exceeding d_max = 2.0; (b) Modify IcpBase to add a this.maxDistance property with default value Infinity (no filtering); (c) Initialize this property in setData() or the constructor. Write the code snippets that need to be modified or added. Hint: either create a new class IcpBaseWithThreshold extends IcpBase, or add the filtering logic directly in step().',
    hint: '在 Phase 1 完成后的 correspondences 数组上使用 .filter() 方法：this.correspondences = this.correspondences.filter(c => c.distance < d_max)。注意过滤后还需要更新 P 和 Q 数组。如果过滤掉了所有对应关系，应该返回错误或保持当前变换不变。',
    enHint: 'Use .filter() on the correspondences array after Phase 1: this.correspondences = this.correspondences.filter(c => c.distance < d_max). Note that after filtering, you need to update the P and Q arrays. If all correspondences are filtered out, you should return an error or keep the current transformation unchanged.',
    answer: '修改方案：class IcpBaseWithThreshold extends IcpBase { constructor() { super(); this.maxDistance = Infinity; } setData(source, target) { super.setData(source, target); this.maxDistance = Infinity; } step() { if (this.converged) return { converged: true, error: this.getCurrentError() }; this.correspondences = []; for (const p of this.transformedPoints) { const result = this.kdtree.findNearest(p); if (result.distance <= this.maxDistance) { this.correspondences.push({ source: p, target: this.targetPoints[result.index], distance: result.distance }); } } if (this.correspondences.length < 3) { this.converged = true; return { converged: true, error: this.getCurrentError(), warning: "Too few correspondences" }; } // rest of step() follows IcpBase ... } }',
    enAnswer: 'Solution: class IcpBaseWithThreshold extends IcpBase { constructor() { super(); this.maxDistance = Infinity; } setData(source, target) { super.setData(source, target); this.maxDistance = Infinity; } step() { if (this.converged) return { converged: true, error: this.getCurrentError() }; this.correspondences = []; for (const p of this.transformedPoints) { const result = this.kdtree.findNearest(p); if (result.distance <= this.maxDistance) { this.correspondences.push({ source: p, target: this.targetPoints[result.index], distance: result.distance }); } } if (this.correspondences.length < 3) { this.converged = true; return { converged: true, error: this.getCurrentError(), warning: "Too few correspondences" }; } // rest follows IcpBase ... } }' },
];

const enBlocks = [
  { type: 'chapter-header', number: 'Chapter 8', enNumber: 'Chapter 8', title: 'Code Walkthrough', enTitle: 'Code Walkthrough', subtitle: 'A line-by-line walkthrough of the complete ICP implementation', enSubtitle: 'A line-by-line walkthrough of the complete ICP implementation' },

  // =========================================================================
  // 1. Architecture Overview
  // =========================================================================

  { type: 'heading', level: 2, id: 'sec-架构概览', zh: '架构概览', en: 'Architecture Overview' },

  { type: 'toc', items: [
    { id: 'sec-kd-tree-加速最近邻搜索', zh: 'KD-Tree：加速最近邻搜索', en: 'KD-Tree: Accelerating Nearest Neighbor Search' },
    { id: 'sec-四元数求解器-最优旋转计算', zh: '四元数求解器：最优旋转计算', en: 'Quaternion Solver: Computing the Optimal Rotation' },
    { id: 'sec-icp-引擎-step-方法', zh: 'ICP 引擎：step() 方法', en: 'ICP Engine: The step() Method' },
    { id: 'sec-point-to-plane-法线引导的配准', zh: 'Point-to-Plane：法线引导的配准', en: 'Point-to-Plane: Normal-Guided Registration' },
    { id: 'sec-如何添加新的-icp-变体', zh: '如何添加新的 ICP 变体', en: 'How to Add a New ICP Variant' },
    { id: 'sec-练习', zh: '练习', en: 'Exercises' },
  ] },

  { type: 'paragraph', zh: '在经历了前面七章的理论学习和交互实验之后，现在是时候深入代码层面了。', en: 'After seven chapters of theory and interactive experiments, it is time to dive into the actual code. This chapter provides a line-by-line analysis of the ICP implementation powering this website, helping you understand how theoretical knowledge translates into working algorithms. The code is organized into three core modules that form a clean "math - ICP engine - visualization" layered architecture.' },

  { type: 'heading', level: 3, zh: '目录结构', en: 'Directory Structure' },

  { type: 'paragraph', zh: '整个 ICP 引擎的源代码位于 src/ 目录下。', en: 'The entire ICP engine source code lives under the src/ directory, divided into three subdirectories:' },

  { type: 'list', items: [
    { zh: 'src/math/ — 数学工具库：KD-Tree、四元数求解器、矩阵运算和 Rodrigues 公式。', en: 'src/math/ — Math utilities: KD-Tree, quaternion solver, matrix operations, and Rodrigues formula. All implemented from scratch.' },
    { zh: 'src/icp/ — ICP 引擎：IcpBase（Point-to-Point）、IcpPointToPlane、IcpGeneralized。', en: 'src/icp/ — ICP engine: IcpBase (Point-to-Point), IcpPointToPlane, IcpGeneralized. Each encapsulates the full match-optimize-apply-check loop.' },
    { zh: 'src/viz/ — 可视化层：Three.js 场景渲染、粒子系统、误差图表。', en: 'src/viz/ — Visualization layer: Three.js scene rendering, particle system, error chart.' },
  ] },

  { type: 'callout', style: 'info', title: '数据流', enTitle: 'Data Flow', zh: '数据流方向是单向的：math → icp → viz。', en: 'The data flow is unidirectional: math - icp - viz. The math module provides primitives, the icp module solves transformations, and the viz module renders results.' },

  { type: 'space' },

  // =========================================================================
  // 2. KD-Tree
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-kd-tree-加速最近邻搜索', zh: 'KD-Tree：加速最近邻搜索', en: 'KD-Tree: Accelerating Nearest Neighbor Search' },

  { type: 'paragraph', zh: 'KD-Tree 将最近邻搜索的复杂度从 O(n) 降到 O(log n)。完整实现在 src/math/kdtree.js 中。', en: 'The KD-Tree reduces nearest neighbor search complexity from O(n) to O(log n). The full implementation is in src/math/kdtree.js.' },

  { type: 'heading', level: 3, zh: '建树：递归中位数分割', en: 'Building: Recursive Median Splitting' },

  { type: 'paragraph', zh: '建树在每一层选择一个维度，排序取中位，递归左右子树。维度按 x→y→z→x→y→z... 循环。', en: 'Building selects a dimension at each level, sorts, picks the median, and recurses. Dimensions cycle x-y-z-x-y-z...' },

  { type: 'code-block', language: 'javascript', code: '_build(items, depth) {\n  if (items.length === 0) return null;\n  const axis = depth % 3;\n  items.sort((a, b) => a.point[axis] - b.point[axis]);\n  const mid = Math.floor(items.length / 2);\n  return new KDTreeNode(\n    items[mid].point, items[mid].index,\n    this._build(items.slice(0, mid), depth + 1),\n    this._build(items.slice(mid + 1), depth + 1),\n    axis\n  );\n}' },

{ type: 'paragraph', zh: '建树复杂度 O(n log n)，只在 setData() 中执行一次，后续迭代复用。', en: 'Build complexity is O(n log n), executed once in setData() and reused across all iterations.' },

  { type: 'heading', level: 3, zh: '搜索：轴对齐剪枝', en: 'Search: Axis-Aligned Pruning' },

  { type: 'paragraph', zh: '搜索的关键是轴对齐剪枝：如果目标点与分割平面的距离已大于当前最佳距离，则跳过另一侧子树。', en: 'The key to search is axis-aligned pruning: if the distance from the target to the splitting plane exceeds the current best distance, skip the other subtree entirely.' },

  { type: 'code-block', language: 'javascript', code: '_search(node, target, depth, state) {\n  if (node === null) return;\n  const axis = depth % 3;\n  const dist = this._dist(target, node.point);\n  if (dist < state.bestDist) {\n    state.best = node;\n    state.bestDist = dist;\n  }\n  const diff = target[axis] - node.point[axis];\n  const first = diff <= 0 ? node.left : node.right;\n  const second = diff <= 0 ? node.right : node.left;\n  this._search(first, target, depth + 1, state);\n  if (diff * diff < state.bestDist) {     // pruning!\n    this._search(second, target, depth + 1, state);\n  }\n}' },

{ type: 'paragraph', zh: '剪枝条件 diff² < bestDist 将一个 3D 距离比较简化为沿单个轴的比较——如果沿分割轴的投影距离已经超过最佳距离，另一侧的所有点必然更远。', en: 'The pruning condition diff² < bestDist reduces a 3D distance comparison to a single-axis comparison — if the projected distance along the split axis already exceeds the best distance, all points on the other side must be farther.' },

  { type: 'table',
    headers: ['操作', '暴力搜索', 'KD-Tree'],
    enHeaders: ['Operation', 'Brute Force', 'KD-Tree'],
    rows: [
      [{ zh: '建树', en: 'Building' }, { zh: 'O(1)', en: 'O(1)' }, { zh: 'O(n log n)', en: 'O(n log n)' }],
      [{ zh: '单次搜索', en: 'Single search' }, { zh: 'O(n)', en: 'O(n)' }, { zh: 'O(log n)', en: 'O(log n)' }],
      [{ zh: '加速比 (n=100k)', en: 'Speedup (n=100k)' }, { zh: '1x', en: '1x' }, { zh: '~5000x', en: '~5000x' }],
    ]
  },

  { type: 'space' },

  // =========================================================================
  // 3. Quaternion Solver
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-四元数求解器-最优旋转计算', zh: '四元数求解器：最优旋转计算', en: 'Quaternion Solver: Computing the Optimal Rotation' },

  { type: 'paragraph', zh: '四元数求解器位于 src/math/quaternion.js，将最优旋转问题转化为 4x4 矩阵的最大特征向量问题。', en: 'The quaternion solver in src/math/quaternion.js transforms the optimal rotation problem into a 4x4 matrix eigenvector problem.' },

  { type: 'heading', level: 3, zh: '构建对称矩阵', en: 'Building the Symmetric Matrix' },

  { type: 'paragraph', zh: '协方差矩阵 H（3x3）的元素被排列成一个 4x4 对称矩阵 A。A 的最大特征向量就是最优旋转四元数。', en: 'The elements of the 3x3 covariance matrix H are arranged into a 4x4 symmetric matrix A. The largest eigenvector of A is the optimal rotation quaternion.' },

  { type: 'code-block', language: 'javascript', code: 'export function buildSymmetricMatrix(H) {\n  return [\n    [H[0][0]+H[1][1]+H[2][2], H[1][2]-H[2][1], H[2][0]-H[0][2], H[0][1]-H[1][0]],\n    [H[1][2]-H[2][1], H[0][0]-H[1][1]-H[2][2], H[0][1]+H[1][0], H[0][2]+H[2][0]],\n    [H[2][0]-H[0][2], H[0][1]+H[1][0], H[1][1]-H[0][0]-H[2][2], H[1][2]+H[2][1]],\n    [H[0][1]-H[1][0], H[0][2]+H[2][0], H[1][2]+H[2][1], H[2][2]-H[0][0]-H[1][1]]\n  ];\n}' },

{ type: 'heading', level: 3, zh: '幂迭代核心', en: 'Power Iteration Core' },

  { type: 'paragraph', zh: '幂迭代是求解最优旋转的核心算法：从 [1,0,0,0] 开始，反复左乘矩阵 A 并归一化，收敛到最大特征向量。', en: 'Power iteration is the core algorithm for finding the optimal rotation: start from [1,0,0,0], repeatedly left-multiply by A and normalize, converging to the largest eigenvector.' },

  { type: 'code-block', language: 'javascript', code: 'export function computeOptimalRotation(P, Q) {\n  const centroidP = computeCentroid(P);\n  const centroidQ = computeCentroid(Q);\n  const centeredP = centerPoints(P, centroidP);     // de-center\n  const centeredQ = centerPoints(Q, centroidQ);\n  const H = computeCovariance(centeredP, centeredQ);\n  const A = buildSymmetricMatrix(H);\n\n  let q = [1, 0, 0, 0];                             // initial quaternion\n  for (let iter = 0; iter < 50; iter++) {\n    let qNext = [0, 0, 0, 0];\n    for (let i = 0; i < 4; i++)\n      for (let j = 0; j < 4; j++)\n        qNext[i] += A[i][j] * q[j];\n    const norm = Math.sqrt(qNext.reduce((s, v) => s + v*v, 0));\n    if (norm < 1e-10) break;\n    qNext = qNext.map(v => v / norm);               // normalize\n    const diff = q.reduce((s, v, i) => s + Math.abs(v - qNext[i]), 0);\n    q = qNext;\n    if (diff < 1e-10) break;                        // converged\n  }\n  return quaternionToMatrix(q);\n}' },

{ type: 'paragraph', zh: '这段代码是整个 ICP 引擎的核心。注意它结合了质心技巧（解耦旋转和平移）、协方差矩阵构建和幂迭代。50 次最大迭代通常绰绰有余——实际收敛只需 5-10 次。', en: 'This code is the heart of the entire ICP engine. Note how it combines the centroid trick (decoupling rotation and translation), covariance matrix construction, and power iteration. The 50-iteration max is generous — actual convergence takes 5-10 iterations.' },

  { type: 'heading', level: 3, zh: '四元数到矩阵转换', en: 'Quaternion to Matrix Conversion' },

  { type: 'paragraph', zh: 'quaternionToMatrix 将单位四元数转换为 3x3 旋转矩阵，满足 R^T R = I。', en: 'quaternionToMatrix converts a unit quaternion to a 3x3 rotation matrix satisfying R^T R = I.' },

  { type: 'code-block', language: 'javascript', code: 'export function quaternionToMatrix(q) {\n  const [qw, qx, qy, qz] = q;\n  return [\n    [1-2*(qy*qy+qz*qz), 2*(qx*qy-qw*qz), 2*(qx*qz+qw*qy)],\n    [2*(qx*qy+qw*qz), 1-2*(qx*qx+qz*qz), 2*(qy*qz-qw*qx)],\n    [2*(qx*qz-qw*qy), 2*(qy*qz+qw*qx), 1-2*(qx*qx+qy*qy)]\n  ];\n}' },

{ type: 'space' },

  // =========================================================================
  // 4. ICP Engine
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-icp-引擎-step-方法', zh: 'ICP 引擎：step() 方法', en: 'ICP Engine: The step() Method' },

  { type: 'paragraph', zh: 'src/icp/base.js 中的 IcpBase.step() 封装了一次"匹配→优化→应用→检查"的完整迭代。', en: 'IcpBase.step() in src/icp/base.js encapsulates one complete "match - optimize - apply - check" iteration.' },

  { type: 'code-block', language: 'javascript', code: 'step() {\n  // Phase 1: KD-Tree matching\n  for (const p of this.transformedPoints) {\n    const result = this.kdtree.findNearest(p);\n    this.correspondences.push({ source: p, target: ..., distance: ... });\n  }\n\n  // Phase 2: Solver\n  const P = this.transformedPoints;\n  const Q = this.correspondences.map(c => c.target);\n  const R_new = computeOptimalRotation(P, Q);\n  const t_new = computeOptimalTranslation(centroidP, centroidQ, R_new);\n\n  // Phase 3: Apply\n  this.R = mat3Multiply(R_new, this.R);\n  this.t = vec3Add(mat3Vec3Multiply(R_new, this.t), t_new);\n  this.transformedPoints = applyTransform(this.transformedPoints, R_new, t_new);\n\n  // Phase 4: Convergence check\n  if (Math.abs(prevError - currError) < 1e-6) this.converged = true;\n}' },

{ type: 'paragraph', zh: '四个阶段的职责清晰分离。匹配阶段使用 KD-Tree 建立对应关系；优化阶段使用四元数求解器计算最优变换；应用阶段将增量变换组合到全局变换中；收敛检查阶段监测误差变化。', en: 'The four phases have clearly separated responsibilities. The matching phase uses KD-Tree to establish correspondences; the minimization phase uses the quaternion solver to find the optimal transformation; the apply phase composes the incremental transform into the global one; the convergence check monitors error change.' },

  { type: 'space' },

  // =========================================================================
  // 5. Point-to-Plane
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-point-to-plane-法线引导的配准', zh: 'Point-to-Plane：法线引导的配准', en: 'Point-to-Plane: Normal-Guided Registration' },

  { type: 'paragraph', zh: 'Point-to-Plane ICP 在 src/icp/point-to-plane.js 中实现，继承 IcpBase 并覆盖 step()。它最小化点到切平面的距离，在平滑表面上收敛更快。', en: 'Point-to-Plane ICP is implemented in src/icp/point-to-plane.js, extending IcpBase and overriding step(). It minimizes point-to-tangent-plane distance, converging faster on smooth surfaces.' },

  { type: 'formula', latex: 'E(R, t) = \\sum_i ((R p_i + t - q_i) \\cdot n_{q_i})^2' },

  { type: 'heading', level: 3, zh: '法线估计', en: 'Normal Estimation' },

  { type: 'paragraph', zh: '法线通过 PCA 估算：对每个点找 k 个最近邻，计算协方差矩阵，用逆幂迭代求最小特征向量（法线）。', en: 'Normals are estimated via PCA: for each point, find k nearest neighbors, compute the covariance matrix, and use inverse power iteration to find the smallest eigenvector (the normal).' },

  { type: 'code-block', language: 'javascript', code: '// Inverse power iteration for smallest eigenvector\nlet v = [1, 0, 0];\nfor (let iter = 0; iter < 15; iter++) {\n  const w = solve3x3(C, v);\n  const len = vec3Length(w);\n  if (len < 1e-12) break;\n  v = [w[0]/len, w[1]/len, w[2]/len];\n}\n// Orient away from global centroid\nif (vec3Dot(v, vec3Subtract(p, globalCentroid)) < 0) {\n  v = [-v[0], -v[1], -v[2]];\n}' },

{ type: 'heading', level: 3, zh: '线性系统构建', en: 'Linear System Construction' },

  { type: 'paragraph', zh: '每个对应关系贡献一个行向量 [(p × n)^T, n^T] 到 6x6 线性系统。通过正规方程法 A^T A x = A^T b 求解，最后用 Rodrigues 公式将角速度转换为旋转矩阵。', en: 'Each correspondence contributes a row vector [(p x n)^T, n^T] to the 6x6 linear system. It is solved via the normal equations A^T A x = A^T b, and Rodrigues formula converts the angular velocity to a rotation matrix.' },

  { type: 'code-block', language: 'javascript', code: '// Each correspondence\nconst pxn = vec3Cross(p, n);\nA.push([pxn[0], pxn[1], pxn[2], n[0], n[1], n[2]]);\nb.push(-vec3Dot(vec3Subtract(p, q), n));\n\n// Normal equations: A^T A x = A^T b\nconst x = solveLinearSystem6x6(ATA, ATb);\nconst omega = [x[0], x[1], x[2]];\nconst t_new = [x[3], x[4], x[5]];\nconst R_new = rodrigues(omega);' },

{ type: 'space' },

  // =========================================================================
  // 6. Adding a New Variant
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-如何添加新的-icp-变体', zh: '如何添加新的 ICP 变体', en: 'How to Add a New ICP Variant' },

  { type: 'paragraph', zh: '得益于面向对象设计，添加新变体只需继承 IcpBase 并覆盖 step()。以下是模板：', en: 'Thanks to the OO design, adding a new variant only requires extending IcpBase and overriding step(). Here is the template:' },

  { type: 'code-block', language: 'javascript', code: 'import { IcpBase } from "./base.js";\nimport { computeOptimalRotation } from "../math/quaternion.js";\n// ... your imports ...\n\nexport class IcpMyVariant extends IcpBase {\n  constructor() { super(); this.name = "My Variant"; }\n\n  step() {\n    // 1. Match (use this.kdtree)\n    // 2. Minimize (custom logic here)\n    // 3. Apply (compose transform)\n    // 4. Check convergence\n    return { iteration, error, converged };\n  }\n}' },

{ type: 'paragraph', zh: '三种常见的变体定制方向：替换匹配策略（如距离阈值过滤）、替换最小化方法（如使用 SVD 代替四元数）、或在匹配和最小化之间插入加权步骤。', en: 'Three common customization directions: replace matching (e.g., distance thresholding), replace minimization (e.g., SVD instead of quaternions), or insert a weighting step between matching and minimization.' },

  { type: 'space' },

  // =========================================================================
  // 7. Exercises
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-练习', zh: '练习', en: 'Exercises' },

  { type: 'exercise', id: 'ch8-ex1',
    question: '跟踪 step() 的一次迭代。源点云 P = {(0,0,0), (1,1,0)}，目标点云 Q = {(1,0,0), (2,1,0)}，当前变换 R=I, t=0。手动模拟：(a) 匹配阶段；(b) 确定 Q_corr；(c) 计算质心。',
    enQuestion: 'Trace through one iteration of step(). Source cloud P = {(0,0,0), (1,1,0)}, target cloud Q = {(1,0,0), (2,1,0)}, current transform R=I, t=0. Simulate: (a) matching phase; (b) determine Q_corr; (c) compute centroids.',
    hint: '计算欧氏距离。p₁(0,0,0) 到 q₁(1,0,0) 距离=1，到 q₂(2,1,0) 距离=√5≈2.24。',
    enHint: 'Compute Euclidean distances. p₁(0,0,0) to q₁(1,0,0) = 1, to q₂(2,1,0) = √5≈2.24.',
    answer: '(a) p₁→q₁, p₂→q₂。(b) Q_corr = {q₁, q₂}。(c) centroidP=(0.5,0.5,0), centroidQ=(1.5,0.5,0)。',
    enAnswer: '(a) p₁→q₁, p₂→q₂. (b) Q_corr = {q₁, q₂}. (c) centroidP=(0.5,0.5,0), centroidQ=(1.5,0.5,0).' },

  { type: 'exercise', id: 'ch8-ex2',
    question: '在 IcpBase.step() 中添加最大距离阈值过滤 d_max=2.0。创建一个新的子类或修改 step()。确保过滤掉距离过大的匹配后在对应关系不足时处理。',
    enQuestion: 'Add a max distance threshold d_max=2.0 filter to IcpBase.step(). Create a subclass or modify step(). Handle the case of insufficient correspondences after filtering.',
    hint: '在匹配循环中使用 if (result.distance <= this.maxDistance) 来过滤。过滤后检查 correspondences.length >= 3。',
    enHint: 'Use if (result.distance <= this.maxDistance) in the matching loop. Check correspondences.length >= 3 after filtering.',
    answer: '方案：class IcpBaseWithThreshold extends IcpBase { constructor() { super(); this.maxDistance = Infinity; } step() { this.correspondences = []; for (const p of this.transformedPoints) { const r = this.kdtree.findNearest(p); if (r.distance <= this.maxDistance) { this.correspondences.push({ source: p, target: this.targetPoints[r.index], distance: r.distance }); } } if (this.correspondences.length < 3) { this.converged = true; return { converged: true, error: Infinity, warning: "Too few correspondences" }; } ... } }',
    enAnswer: 'Solution: class IcpBaseWithThreshold extends IcpBase { constructor() { super(); this.maxDistance = Infinity; } step() { this.correspondences = []; for (const p of this.transformedPoints) { const r = this.kdtree.findNearest(p); if (r.distance <= this.maxDistance) { this.correspondences.push({ source: p, target: this.targetPoints[r.index], distance: r.distance }); } } if (this.correspondences.length < 3) { this.converged = true; return { converged: true, error: Infinity, warning: "Too few correspondences" }; } ... } }' },
];

export const html = `
<div lang="zh" class="lang-content">${buildContent(zhBlocks, 'zh')}</div>
<div lang="en" class="lang-content" style="display:none">${buildContent(enBlocks, 'en')}</div>
`;

export function init() {
  // No 3D visualizations needed for code walkthrough chapter
}
