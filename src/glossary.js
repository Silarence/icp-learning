// src/glossary.js — ICP 术语表
// Each term: { term, en, zh }
// Used by chapter pages to render definitions and by the references page

export const glossary = [
  {
    term: '点云',
    en: 'Point Cloud',
    zh: '一组三维空间中的数据点集合，通常由 3D 扫描仪或 LiDAR 传感器采集，表示物体外表面或环境的三维形状。'
  },
  {
    term: '配准',
    en: 'Registration',
    zh: '将两个或多个三维点云对齐到同一坐标系下的过程，使它们可以融合为一个完整的模型。'
  },
  {
    term: '刚体变换',
    en: 'Rigid Transformation',
    zh: '保持点之间距离不变的变换，由旋转（Rotation）和平移（Translation）组成。'
  },
  {
    term: '旋转矩阵',
    en: 'Rotation Matrix',
    zh: '一个 3×3 的正交矩阵（R^T R = I，det(R) = 1），用于表示三维空间中的旋转。'
  },
  {
    term: '四元数',
    en: 'Quaternion',
    zh: '一个四维向量 q = (w, x, y, z) 且 ||q|| = 1，用于表示旋转，无万向锁问题。'
  },
  {
    term: 'SVD',
    en: 'Singular Value Decomposition',
    zh: '奇异值分解：将一个矩阵分解为 A = U Σ V^T，其中 U 和 V 是正交矩阵，Σ 是对角矩阵。在 ICP 中用于求解最优旋转。'
  },
  {
    term: 'KD-Tree',
    en: 'KD-Tree',
    zh: '一种空间划分数据结构，用于加速高维空间中的最近邻搜索。在 ICP 中将匹配步骤从 O(n²) 加速到 O(n log n)。'
  },
  {
    term: '最近邻',
    en: 'Nearest Neighbor',
    zh: '在目标点云中与某个源点距离最近的点。ICP 的匹配步骤即为寻找最近邻对应关系。'
  },
  {
    term: '对应关系',
    en: 'Correspondence',
    zh: '源点云中的点与目标点云中匹配点之间的配对关系。'
  },
  {
    term: '收敛',
    en: 'Convergence',
    zh: '算法达到稳定状态，进一步迭代不再显著改变结果。ICP 保证单调收敛到局部最小值。'
  },
  {
    term: '局部最小值',
    en: 'Local Minimum',
    zh: '目标函数在其邻域内的最小值，但不一定是全局最优。ICP 保证收敛到局部最小值。'
  },
  {
    term: '全局最优',
    en: 'Global Optimum',
    zh: '目标函数在整个定义域内的最小值。ICP 不保证找到全局最优，通常需要良好的初始位姿。'
  },
  {
    term: '协方差矩阵',
    en: 'Covariance Matrix',
    zh: '描述多维数据分布和变量间关系的矩阵。在 ICP 中用于 SVD 分解和法线估计。'
  },
  {
    term: '法线',
    en: 'Normal',
    zh: '垂直于曲面的单位向量。用于 Point-to-Plane ICP 和表面重建。'
  },
  {
    term: '欧拉角',
    en: 'Euler Angles',
    zh: '用三个角度（绕 X、Y、Z 轴）表示旋转的方法。直观但存在万向锁问题。'
  },
  {
    term: '万向锁',
    en: 'Gimbal Lock',
    zh: '当使用欧拉角时，两个旋转轴对齐导致自由度丢失的现象。四元数可以避免此问题。'
  },
  {
    term: '奇异值',
    en: 'Singular Value',
    zh: 'SVD 分解中 Σ 的对角线元素，表示矩阵在对应奇异向量方向上的缩放因子。'
  },
  {
    term: '特征向量',
    en: 'Eigenvector',
    zh: '在线性变换下方向保持不变的向量。在 ICP 中用于四元数法的幂迭代求解。'
  },
  {
    term: '幂迭代',
    en: 'Power Iteration',
    zh: '一种迭代算法，用于求矩阵的最大特征值对应的特征向量。在 ICP 中用于求解最优四元数。'
  },
  {
    term: '去中心化',
    en: 'Centering',
    zh: '将点云平移使其质心位于原点。在 ICP 中用于解耦旋转和平移的求解。'
  },
  {
    term: '质心',
    en: 'Centroid',
    zh: '点云中所有点的平均位置。在 ICP 中，最优平移可以通过质心计算。'
  },
  {
    term: '外点/异常值',
    en: 'Outlier',
    zh: '因测量误差或遮挡产生的异常点，会严重影响 ICP 的配准精度。'
  },
  {
    term: '鲁棒性',
    en: 'Robustness',
    zh: '算法在面对异常值、噪声和不完整数据时仍能保持良好性能的能力。'
  },
  {
    term: '迭代次数',
    en: 'Iteration',
    zh: 'ICP 算法重复匹配-优化循环的次数。通常 20-50 次迭代即可收敛。'
  },
  {
    term: '均方误差',
    en: 'Mean Squared Error (MSE)',
    zh: '所有对应点对之间欧氏距离的平方的平均值，是 ICP 最小化的目标函数。'
  },
  {
    term: 'LiDAR',
    en: 'LiDAR',
    zh: '激光雷达（Light Detection and Ranging），通过发射激光束测量距离来采集三维点云。'
  },
  {
    term: '降采样',
    en: 'Downsampling',
    zh: '减少点云中点的数量以提高计算效率。常用方法包括体素滤波和随机采样。'
  },
  {
    term: 'Rodrigues 公式',
    en: 'Rodrigues\' Formula',
    zh: '将轴-角表示（旋转向量）转换为旋转矩阵的公式。用于 Point-to-Plane ICP 的线性化求解。'
  }
];

export function getGlossary() {
  return glossary;
}

export function findTerm(term) {
  return glossary.find(t => t.term === term || t.en === term);
}
