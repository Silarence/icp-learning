import { buildContent } from '../renderer.js';

const zhBlocks = [
  { type: 'chapter-header', number: '第六章', enNumber: 'Chapter 6', title: '变体与扩展', enTitle: 'Variants & Extensions', subtitle: '从 Point-to-Point 到 Generalized ICP——ICP 家族的进化', enSubtitle: 'From Point-to-Point to Generalized ICP — The Evolution of the ICP Family' },

  // =========================================================================
  // 1. Point-to-Point ICP (baseline)
  // =========================================================================

  { type: 'heading', level: 2, id: 'sec-point-to-point-icp-基线版本', zh: 'Point-to-Point ICP（基线版本）', en: 'Point-to-Point ICP (Baseline)' },

  { type: 'toc', items: [
    { id: 'sec-point-to-plane-icp-利用表面法向量', zh: 'Point-to-Plane ICP——利用表面法向量', en: 'Point-to-Plane ICP — Leveraging Surface Normals' },
    { id: 'sec-generalized-icp-统一的概率框架', zh: 'Generalized ICP——统一的概率框架', en: 'Generalized ICP — A Unified Probabilistic Framework' },
    { id: 'sec-其他重要变体', zh: '其他重要变体', en: 'Other Important Variants' },
    { id: 'sec-变体对比', zh: '变体对比', en: 'Variant Comparison' },
    { id: 'sec-交互式可视化-法向量的几何意义', zh: '交互式可视化：法向量的几何意义', en: 'Interactive Visualization: The Geometry of Normals' },
    { id: 'sec-练习', zh: '练习', en: 'Exercises' },
  ] },

  { type: 'paragraph', zh: 'Point-to-Point ICP 是最原始、最基础的 ICP 版本，也是 Besl 和 McKay 在 1992 年原始论文中提出的方法。它的核心思想非常直观：对于源点云中的每个点，在目标点云中寻找最近邻点作为对应，然后最小化所有对应点对之间的欧氏距离平方和。', en: 'Point-to-Point ICP is the most original and basic ICP variant, proposed by Besl and McKay in their landmark 1992 paper. Its core idea is highly intuitive: for each point in the source cloud, find its nearest neighbor in the target cloud as the correspondence, then minimize the sum of squared Euclidean distances between all corresponding point pairs.' },

  { type: 'heading', level: 3, zh: '误差度量', en: 'Error Metric' },

  { type: 'paragraph', zh: 'Point-to-Point ICP 的误差函数是点对点距离的平方和：', en: 'The error function of Point-to-Point ICP is the sum of squared point-to-point distances:' },

  { type: 'formula', latex: 'E(R, t) = \\sum_{i=1}^{n} \\lVert R p_i + t - q_i \\rVert^2' },

  { type: 'paragraph', zh: '其中 p_i 是源点云中的点，q_i 是在目标点云中找到的最近邻对应点。这个误差度量在数学上易于处理（可以用 SVD 或四元数方法高效求解），且具有清晰的几何含义——它度量的是两点之间的直线距离。', en: 'where p_i is a point in the source cloud, and q_i is its nearest neighbor correspondence found in the target cloud. This error metric is mathematically tractable (can be solved efficiently using SVD or quaternion methods) and has a clear geometric meaning — it measures the straight-line distance between two points.' },

  { type: 'heading', level: 3, zh: '适用场景', en: 'Applicable Scenarios' },

  { type: 'paragraph', zh: 'Point-to-Point ICP 最适合处理具有各向同性噪声的密集点云。所谓各向同性，指的是噪声在各个方向上的分布是均匀的——没有哪个方向特别"模糊"。当你的数据质量较好、噪声水平较低、且目标表面没有大量平面区域时，Point-to-Point ICP 是一个简单有效的选择。', en: 'Point-to-Point ICP is best suited for dense point clouds with isotropic noise. "Isotropic" means the noise is uniformly distributed in all directions — no particular direction is especially "blurry." When your data quality is good, noise levels are low, and the target surface does not have large planar regions, Point-to-Point ICP is a simple and effective choice.' },

  { type: 'paragraph', zh: '然而，Point-to-Point ICP 有一个众所周知的局限性：在平滑表面上收敛速度慢，且对初始对齐敏感。想象你在一个平坦的桌面上滑动一块木板——如果你只知道对应点之间的距离（即点对点距离），你很难判断木板应该朝哪个方向滑动才能更好地对齐。这就是 Point-to-Point ICP 的"滑动问题"（sliding problem）。', en: 'However, Point-to-Point ICP has a well-known limitation: slow convergence on smooth surfaces and sensitivity to initial alignment. Imagine sliding a wooden board across a flat tabletop — if you only know the distances between individual corresponding points (point-to-point distances), it is hard to determine which direction the board should slide for better alignment. This is the "sliding problem" of Point-to-Point ICP.' },

  { type: 'callout', style: 'bordered', title: 'Point-to-Point 的数学求解', enTitle: 'Solving Point-to-Point', zh: 'Point-to-Point ICP 的最小化步骤可以通过闭合形式的解析解高效求解。最常用的方法在第 4 章中已经详细推导：使用 SVD 分解协方差矩阵 H = Σ p_i\' (q_i\')^T，得到最优旋转 R* = V U^T，然后最优平移 t* = μ_Q - R* μ_P。整个求解过程只需要 O(n) 时间构建矩阵，O(1) 时间进行 SVD 分解。', en: 'The minimization step of Point-to-Point ICP can be solved efficiently in closed form. The most common method was derived in detail in Chapter 4: perform SVD on the covariance matrix H = Σ p_i\' (q_i\')^T to obtain the optimal rotation R* = V U^T, then compute the optimal translation t* = μ_Q - R* μ_P. The entire solution requires O(n) time to construct the matrix and O(1) time for the SVD decomposition.' },

  { type: 'space' },

  // =========================================================================
  // 2. Point-to-Plane ICP
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-point-to-plane-icp-利用表面法向量', zh: 'Point-to-Plane ICP——利用表面法向量', en: 'Point-to-Plane ICP — Leveraging Surface Normals' },

  { type: 'paragraph', zh: 'Point-to-Plane ICP 由 Chen 和 Medioni 于 1992 年提出（与 Besl & McKay 的原始论文同年），是对 Point-to-Point ICP 最重要的改进之一。它的核心创新是：不再使用点到点的欧氏距离，而是使用源点到目标点云表面的切平面的距离。这一看似微小的改变，带来了收敛速度的显著提升。', en: 'Point-to-Plane ICP was proposed by Chen and Medioni in 1992 (the same year as the original ICP paper by Besl & McKay) and is one of the most important improvements to the original ICP. Its core innovation is: instead of using point-to-point Euclidean distance, it uses the distance from the source point to the tangent plane of the target surface. This seemingly small change leads to a dramatic improvement in convergence speed.' },

  { type: 'heading', level: 3, zh: '误差度量', en: 'Error Metric' },

  { type: 'paragraph', zh: 'Point-to-Plane ICP 的误差函数不再是对应点之间的直线距离，而是源点沿着目标点法向量方向的投影距离：', en: 'The error function of Point-to-Plane ICP is no longer the straight-line distance between corresponding points, but rather the projected distance from the source point along the target point\'s normal direction:' },

  { type: 'formula', latex: 'E(R, t) = \\sum_{i=1}^{n} ( (R p_i + t - q_i) \\cdot n_i \\)^2' },

  { type: 'paragraph', zh: '其中 n_i 是目标点 q_i 处的表面法向量。这个公式的几何含义是：只考虑沿着法向量方向的误差分量，而忽略切平面内的误差分量。换句话说，Point-to-Plane ICP 允许源点沿着目标表面"滑动"而不产生惩罚——这正是解决"滑动问题"的关键。', en: 'where n_i is the surface normal at the target point q_i. The geometric meaning of this formula is: only the error component along the normal direction is considered, while the error component within the tangent plane is ignored. In other words, Point-to-Plane ICP allows the source point to "slide" along the target surface without incurring a penalty — and this is precisely the key to solving the "sliding problem."' },

  { type: 'heading', level: 3, zh: '为什么更快？——"滑动"的直觉', en: 'Why Is It Faster? — The "Sliding" Intuition' },

  { type: 'paragraph', zh: '为了更好地理解 Point-to-Plane ICP 的优势，考虑一个简单的例子：你在配准两个平面点云（例如两片相邻的墙壁扫描数据）。理想的刚体变换应该让两个平面重合。', en: 'To better understand the advantage of Point-to-Plane ICP, consider a simple example: you are registering two planar point clouds (e.g., two scans of adjacent walls). The ideal rigid transformation should make the two planes coincide.' },

  { type: 'paragraph', zh: '在 Point-to-Point ICP 中，每个源点都试图"拉"向它匹配的目标点。但由于两个平面之间可能有切向偏移，这些切向的"拉力"会相互竞争——一些点想向左，一些点想向右，最终导致收敛缓慢且可能震荡。', en: 'In Point-to-Point ICP, each source point tries to "pull" toward its matched target point. But since there may be tangential offsets between the two planes, these tangential "pulls" compete with each other — some points want to go left, others want to go right, resulting in slow convergence and potential oscillation.' },

  { type: 'paragraph', zh: '在 Point-to-Plane ICP 中，沿着切平面方向的误差分量被完全忽略。误差只来自法向方向——即两个平面的间距。因此，算法能够快速"对齐"平面到正确的距离，然后在切向方向上"滑动"到正确位置。这种"先法向、后切向"的收敛路径比 Point-to-Point 的"直接拉拽"要高效得多。在平滑表面上，Point-to-Plane ICP 通常只需要 Point-to-Point ICP 几分之一的迭代次数。', en: 'In Point-to-Plane ICP, the error component along the tangent plane direction is completely ignored. The error comes only from the normal direction — i.e., the separation between the two planes. Therefore, the algorithm can quickly "align" the planes to the correct distance, then "slide" to the correct position in the tangential direction. This "normal-first, tangential-second" convergence path is much more efficient than Point-to-Point\'s "direct pulling." On smooth surfaces, Point-to-Plane ICP typically requires only a fraction of the iterations needed by Point-to-Point ICP.' },

  { type: 'callout', style: 'success', title: '本网站使用的就是 Point-to-Plane ICP', enTitle: 'This Website Uses Point-to-Plane ICP', zh: '事实上，你现在正在使用的这个 ICP 交互学习网站，其核心配准引擎实现的就是 Point-to-Plane ICP！这是因为在交互式场景中，我们希望算法能在少量迭代中就展现出明显的配准效果，给学习者即时的视觉反馈。Point-to-Plane ICP 的快速收敛特性使其成为交互式教学工具的理想选择。', en: 'In fact, the core registration engine of this ICP interactive learning website that you are currently using implements Point-to-Plane ICP! This is because in interactive scenarios, we want the algorithm to demonstrate visible registration results in just a few iterations, providing learners with immediate visual feedback. Point-to-Plane ICP\'s fast convergence makes it ideal for interactive educational tools.' },

  { type: 'heading', level: 3, zh: '法向量估计', en: 'Normal Estimation' },

  { type: 'paragraph', zh: '使用 Point-to-Plane ICP 的前提是知道每个目标点的表面法向量。在实际中，法向量通常通过主成分分析（PCA）在点的局部邻域上估计得到。具体做法是：对于每个点 q_i，找到其 k 个最近邻点（通常 k = 10-30），计算这些邻域点的协方差矩阵，然后取最小特征值对应的特征向量作为法向量方向。', en: 'Using Point-to-Plane ICP requires knowing the surface normal at each target point. In practice, normals are typically estimated via Principal Component Analysis (PCA) on the local neighborhood of each point. Specifically: for each point q_i, find its k nearest neighbors (typically k = 10-30), compute the covariance matrix of these neighboring points, and take the eigenvector corresponding to the smallest eigenvalue as the normal direction.' },

  { type: 'paragraph', zh: '法向量的方向（指向物体外部还是内部）通常通过视点一致性来统一：确保所有法向量指向传感器方向。在实际采集的数据中，法向量估计的质量直接影响 Point-to-Plane ICP 的性能——法向量越准确，配准越快越精确。如果法向量估计质量很差（如噪声过大、邻域大小不当），Point-to-Plane ICP 可能反而不如 Point-to-Point ICP。', en: 'The orientation of normals (pointing outward or inward relative to the object) is typically disambiguated through viewpoint consistency: ensuring all normals point toward the sensor. In real captured data, the quality of normal estimation directly affects Point-to-Plane ICP performance — the more accurate the normals, the faster and more precise the registration. If normal estimation quality is poor (too much noise, inappropriate neighborhood size), Point-to-Plane ICP may actually perform worse than Point-to-Point ICP.' },

  { type: 'definition', term: '表面法向量 (Surface Normal)', enTerm: 'Surface Normal', zh: '在点云表面某一点处垂直于切平面的单位向量。对于光滑表面，法向量唯一地定义了该点的朝向。在 Point-to-Plane ICP 中，法向量决定了误差投影的方向。', en: 'A unit vector perpendicular to the tangent plane at a point on the point cloud surface. For a smooth surface, the normal uniquely defines the orientation at that point. In Point-to-Plane ICP, the normal determines the direction of error projection.' },

  { type: 'heading', level: 3, zh: '非线性优化', en: 'Nonlinear Optimization' },

  { type: 'paragraph', zh: '一个重要的技术细节是：Point-to-Plane ICP 的误差函数关于旋转参数是非线性的（因为旋转矩阵 R 是旋转角度的三角函数）。这与 Point-to-Point ICP 不同——后者虽然 R 也是非线性的，但可以通过 SVD 得到闭式解。Point-to-Plane ICP 通常需要通过迭代方法（如高斯-牛顿法或 Levenberg-Marquardt 算法）来求解，在小角度假设下对旋转进行线性化近似。', en: 'An important technical detail: the Point-to-Plane ICP error function is nonlinear with respect to the rotation parameters (because the rotation matrix R involves trigonometric functions of the rotation angles). This differs from Point-to-Point ICP — although R is also nonlinear there, it can be solved in closed form via SVD. Point-to-Plane ICP typically requires iterative methods (such as Gauss-Newton or Levenberg-Marquardt) to solve, linearizing the rotation under the small-angle assumption.' },

  { type: 'paragraph', zh: '在实际实现中，当旋转角度较小时（这也是 ICP 迭代后期的情况），可以使用小角度近似 sin θ ≈ θ, cos θ ≈ 1，将旋转参数化为一个反对称矩阵，从而将问题转化为线性最小二乘问题。这也是为什么在接近收敛时 Point-to-Plane ICP 能快速收敛的原因之一。', en: 'In practice, when rotation angles are small (which is the case in later ICP iterations), the small-angle approximation sin θ ≈ θ, cos θ ≈ 1 can be used to parameterize the rotation as a skew-symmetric matrix, transforming the problem into a linear least-squares problem. This is one of the reasons why Point-to-Plane ICP converges quickly near the optimum.' },

  { type: 'space' },

  // =========================================================================
  // 3. Generalized ICP
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-generalized-icp-统一的概率框架', zh: 'Generalized ICP——统一的概率框架', en: 'Generalized ICP — A Unified Probabilistic Framework' },

  { type: 'paragraph', zh: 'Generalized ICP（GICP）由 Segal、Haehnel 和 Thrun 于 2009 年提出，是 ICP 发展史上的一个重要里程碑。它不再是一种新的变体，而是提供了一个统一的概率框架，将 Point-to-Point ICP 和 Point-to-Plane ICP 作为特例包含在其中。GICP 的核心洞察是：配准问题本质上是一个概率估计问题——我们寻找最可能的变换，给定观测到的点云数据。', en: 'Generalized ICP (GICP), proposed by Segal, Haehnel, and Thrun in 2009, represents a major milestone in the evolution of ICP. Rather than being just another variant, it provides a unified probabilistic framework that subsumes both Point-to-Point ICP and Point-to-Plane ICP as special cases. The core insight of GICP is that the registration problem is fundamentally a probabilistic estimation problem — we seek the most likely transformation given the observed point cloud data.' },

  { type: 'heading', level: 3, zh: '概率建模', en: 'Probabilistic Modeling' },

  { type: 'paragraph', zh: 'GICP 假设每个点是从高斯分布中采样得到的。具体来说，源点 p_i 和目标点 q_i 分别服从以下分布：', en: 'GICP assumes each point is sampled from a Gaussian distribution. Specifically, the source point p_i and target point q_i follow the distributions:' },

  { type: 'formula', latex: 'p_i \\sim \\mathcal{N}(\\hat{p}_i, C_p), \\quad q_i \\sim \\mathcal{N}(\\hat{q}_i, C_q)' },

  { type: 'paragraph', zh: '其中 \hat{p}_i 和 \hat{q}_i 是真实（未知）表面上的点，C_p 和 C_q 是协方差矩阵，编码了点测量中的不确定性。在理想配准下，有 \hat{q}_i = R \hat{p}_i + t。基于这个假设，GICP 推导出变换参数的最大似然估计。', en: 'where \hat{p}_i and \hat{q}_i are the true (unknown) surface points, and C_p and C_q are covariance matrices encoding the uncertainty in point measurements. Under perfect registration, we have \hat{q}_i = R \hat{p}_i + t. Based on this assumption, GICP derives the maximum likelihood estimate of the transformation parameters.' },

  { type: 'heading', level: 3, zh: '协方差加权', en: 'Covariance Weighting' },

  { type: 'paragraph', zh: 'GICP 的核心是协方差加权的误差度量。在最大似然框架下，GICP 的误差函数可以写成：', en: 'The core of GICP is the covariance-weighted error metric. Under the maximum likelihood framework, the GICP error function can be written as:' },

  { type: 'formula', latex: 'E(R, t) = \\sum_{i=1}^{n} (R p_i + t - q_i)^T (C_q + R C_p R^T)^{-1} (R p_i + t - q_i)' },

  { type: 'paragraph', zh: '这个公式看起来比之前的都复杂，但它蕴含了 GICP 的核心思想：误差度量由协方差矩阵自适应地加权。具体来说：', en: 'This formula looks more complex than the previous ones, but it contains the core idea of GICP: the error metric is adaptively weighted by the covariance matrices. Specifically:' },

  { type: 'list', items: [
    { zh: '如果某个方向上的测量不确定性很大（协方差大），该方向上的误差分量对总误差的贡献就会变小。', en: 'If measurement uncertainty is large in a certain direction (large covariance), the error component in that direction contributes less to the total error.' },
    { zh: '如果某个方向上的测量不确定性很小（协方差小），该方向上的误差分量就会被放大。', en: 'If measurement uncertainty is small in a certain direction (small covariance), the error component in that direction is amplified.' },
    { zh: '协方差矩阵通过 R C_p R^T 项与当前旋转相关联，使得误差度量随变换估计的变化而自适应调整。', en: 'The covariance matrices are linked to the current rotation through the R C_p R^T term, making the error metric adapt as the transformation estimate changes.' },
  ] },

  { type: 'heading', level: 3, zh: '作为特例的统一', en: 'Unification as Special Cases' },

  { type: 'paragraph', zh: 'GICP 的强大之处在于，通过选择不同的协方差矩阵，它可以退化到传统的 ICP 变体：', en: 'The power of GICP lies in the fact that, by choosing different covariance matrices, it can reduce to traditional ICP variants:' },

  { type: 'list', items: [
    { zh: '当 C_p = I 且 C_q = 0 时，GICP 等价于 Point-to-Point ICP。这是因为 C_q = 0 意味着目标点是"完美"的，不确定性完全来自源点，且各向同性。', en: 'When C_p = I and C_q = 0, GICP is equivalent to Point-to-Point ICP. C_q = 0 means the target points are "perfect," with uncertainty coming entirely from the source points isotropically.' },
    { zh: '当 C_p = n n^T（法向量的外积）且 C_q = 0 时，GICP 等价于 Point-to-Plane ICP。这是因为协方差矩阵只在法向量方向上有分量，切平面方向的分量为零，因此切向误差被完全忽略。', en: 'When C_p = n n^T (the outer product of the normal) and C_q = 0, GICP is equivalent to Point-to-Plane ICP. This is because the covariance matrix has a component only in the normal direction, with zero component in the tangent plane direction, so tangential errors are completely ignored.' },
    { zh: '当 C_p = I 且 C_q 反映各向异性噪声时，GICP 可以处理在特定方向上有更多不确定性的数据，如 LiDAR 扫描中常见的"射线方向不确定性"。', en: 'When C_p = I and C_q reflects anisotropic noise, GICP can handle data with more uncertainty in specific directions, such as the "ray-direction uncertainty" common in LiDAR scans.' },
  ] },

  { type: 'paragraph', zh: '这种统一框架的美妙之处在于：同一个算法实现，只需要改变协方差矩阵的设定，就可以适应不同的数据类型和场景需求，而无需为每种变体编写专门的求解器。', en: 'The beauty of this unified framework is: the same algorithm implementation, with only the covariance matrix settings changed, can adapt to different data types and scenario requirements, without the need to write specialized solvers for each variant.' },

  { type: 'callout', style: 'bordered', title: 'GICP 的实践意义', enTitle: 'GICP in Practice', zh: 'GICP 在实践中表现出比任何一种单一变体都更稳定的性能。它特别擅长处理含有各向异性噪声的数据（如 LiDAR 扫描），并且在点云密度不均匀时仍能保持较好的配准质量。在自动驾驶领域，GICP 被广泛用于激光雷达里程计（LiDAR Odometry）和地图构建。在 PCL（Point Cloud Library）和 Open3D 中，GICP 都是推荐的默认配准方法之一。', en: 'GICP demonstrates more stable performance than any single variant in practice. It is particularly adept at handling data with anisotropic noise (such as LiDAR scans) and maintains good registration quality even when point cloud density is non-uniform. In autonomous driving, GICP is widely used for LiDAR odometry and mapping. In PCL (Point Cloud Library) and Open3D, GICP is one of the recommended default registration methods.' },

  { type: 'space' },

  // =========================================================================
  // 4. Other Variants
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-其他重要变体', zh: '其他重要变体', en: 'Other Important Variants' },

  { type: 'paragraph', zh: '除了以上三种最核心的变体外，研究人员还提出了许多针对特定场景优化的 ICP 变体。以下是几种值得一提的重要扩展。', en: 'Beyond the three core variants above, researchers have proposed many ICP variants optimized for specific scenarios. Here are several noteworthy extensions.' },

  { type: 'heading', level: 3, zh: 'Sparse ICP', en: 'Sparse ICP' },

  { type: 'paragraph', zh: '标准的 ICP 使用 L2 范数（平方误差），这隐含地假设误差服从高斯分布。然而，当数据中存在离群点时，高斯分布的假设不再成立——一个远离真实表面的离群点会产生巨大的平方误差，从而"劫持"整个优化过程。Sparse ICP 用 L1 范数替代 L2 范数来解决这个问题：', en: 'Standard ICP uses the L2 norm (squared error), which implicitly assumes the errors follow a Gaussian distribution. However, when outliers are present in the data, this Gaussian assumption breaks down — a single outlier far from the true surface produces a huge squared error, effectively "hijacking" the entire optimization. Sparse ICP replaces the L2 norm with the L1 norm to address this issue:' },

  { type: 'formula', latex: 'E(R, t) = \\sum_{i=1}^{n} \\lVert R p_i + t - q_i \\rVert_1' },

  { type: 'paragraph', zh: 'L1 范数对大误差的惩罚力度远小于 L2 范数。想象一下：如果一个离群点的误差是 10 个单位，在 L2 范数下它的贡献是 100，而在 L1 范数下只有 10。这使得 Sparse ICP 对离群点具有天然的鲁棒性。然而，L1 范数的代价是优化问题不再有闭式解，需要使用迭代重加权最小二乘（IRLS）等方法求解，计算速度较慢。', en: 'The L1 norm penalizes large errors far less than the L2 norm. Imagine: if an outlier has an error of 10 units, under the L2 norm its contribution is 100, while under the L1 norm it is only 10. This gives Sparse ICP inherent robustness to outliers. However, the cost of the L1 norm is that the optimization problem no longer has a closed-form solution and requires methods such as Iteratively Reweighted Least Squares (IRLS), resulting in slower computation.' },

  { type: 'heading', level: 3, zh: 'Robust ICP（M-估计）', en: 'Robust ICP (M-Estimators)' },

  { type: 'paragraph', zh: 'Robust ICP 使用 M-估计（最大似然型估计）来替代标准的最小二乘估计。M-估计的核心思想是：通过一个鲁棒核函数 ρ(r) 来重新加权每个误差项，使得大误差的权重自动降低。常用的核函数包括：', en: 'Robust ICP uses M-estimators (maximum likelihood-type estimators) to replace standard least-squares estimation. The core idea of M-estimation is to reweight each error term through a robust kernel function ρ(r), so that large errors are automatically downweighted. Commonly used kernel functions include:' },

  { type: 'list', items: [
    { zh: 'Huber 核函数：对小误差使用 L2 范数，对大误差使用 L1 范数，在两者之间平滑过渡。它是最常用的鲁棒核函数。', en: 'Huber kernel: Uses L2 norm for small errors and L1 norm for large errors, with a smooth transition between them. It is the most commonly used robust kernel.' },
    { zh: 'Tukey 核函数（双权函数）：对大误差赋予零权重（即完全忽略误差超过阈值的点），提供了更强的鲁棒性，但需要选择合适的阈值参数。', en: 'Tukey kernel (biweight): Assigns zero weight to large errors (completely ignoring points whose error exceeds a threshold), providing stronger robustness, but requires choosing an appropriate threshold parameter.' },
    { zh: 'Cauchy 核函数：在所有误差范围内平滑递减的权重函数，具有较好的数学性质，通常不需要阈值参数。', en: 'Cauchy kernel: A smoothly decreasing weight function across all error ranges, with good mathematical properties, typically not requiring a threshold parameter.' },
  ] },

  { type: 'paragraph', zh: 'Robust ICP 的一个实际优势是：它不需要对数据进行显式的离群点过滤或预处理——鲁棒核函数会自动处理这些异常值。但它的代价是需要额外的迭代来计算权重（每次都重新计算每个点的权重），而且对内核参数（如 Huber 的阈值 δ）的选择比较敏感。', en: 'A practical advantage of Robust ICP is that it does not require explicit outlier filtering or preprocessing of the data — the robust kernel automatically handles these anomalies. However, the cost is the need for additional iterations to compute weights (recalculating each point\'s weight each time), and the sensitivity to kernel parameters (such as Huber\'s threshold δ).' },

  { type: 'heading', level: 3, zh: 'Trimmed ICP', en: 'Trimmed ICP' },

  { type: 'paragraph', zh: 'Trimmed ICP 采用了一种更加简单粗暴的策略：在每次迭代中，按照匹配误差对对应点对进行排序，然后只保留误差最小的前 k% 的点对（典型值 k = 50%-80%），其余点对被丢弃。这个方法的直观动机是：如果两个点云只有部分重叠，那么非重叠区域的点会产生很大的匹配误差，将它们排除在外可以避免对变换估计的干扰。', en: 'Trimmed ICP adopts a simpler and more direct strategy: in each iteration, the corresponding point pairs are sorted by matching error, and only the top k% of pairs with the smallest errors are kept (typical k = 50%-80%), with the remaining pairs discarded. The intuitive motivation is: if two point clouds only partially overlap, points in non-overlapping regions will produce large matching errors, and excluding them avoids interference with the transformation estimate.' },

  { type: 'paragraph', zh: 'Trimmed ICP 的一个显著特点是它不需要预设的阈值——重叠率是通过保留比例 k 来隐式控制的。然而，k 的选择本身就成了一个新的问题：如果 k 太大（保留了离群点），鲁棒性不足；如果 k 太小（丢弃了太多有效点），估计的精度会下降。在实际应用中，k 通常在 60%-80% 之间选择，具体取决于预期的重叠率。', en: 'A notable feature of Trimmed ICP is that it does not require a preset threshold — the overlap ratio is implicitly controlled through the retention ratio k. However, the choice of k itself becomes a new problem: if k is too large (retaining outliers), robustness is insufficient; if k is too small (discarding too many valid points), estimation accuracy degrades. In practice, k is typically chosen between 60%-80%, depending on the expected overlap ratio.' },

  { type: 'heading', level: 3, zh: 'Point-to-Distribution ICP', en: 'Point-to-Distribution ICP' },

  { type: 'paragraph', zh: 'Point-to-Distribution ICP 是 GICP 思想的一种具体实现。它将每个目标点建模为一个高斯分布（通过 k 近邻的均值和协方差），然后最小化源点到这个高斯分布的马氏距离。与 Point-to-Plane ICP 只使用法向量相比，Point-to-Distribution ICP 在法向量方向之外还考虑了两个切向方向上的不确定性，因此能更好地处理各向异性的局部结构。', en: 'Point-to-Distribution ICP is a concrete implementation of the GICP idea. It models each target point as a Gaussian distribution (via the mean and covariance of its k nearest neighbors), then minimizes the Mahalanobis distance from the source point to this Gaussian distribution. Compared to Point-to-Plane ICP which only uses the normal vector, Point-to-Distribution ICP also considers uncertainty along the two tangent directions, allowing better handling of anisotropic local structures.' },

  { type: 'paragraph', zh: '这种方法的优势在于：它不仅告诉算法"哪个方向是离表面最近的"（法向量），还告诉算法"沿切平面各方向的局部不确定度有多大"。例如，在管状表面上，沿管壁圆周方向的约束强，沿管壁轴线方向的约束弱——Point-to-Distribution ICP 能自然地捕捉到这种各向异性。', en: 'The advantage of this approach is: it not only tells the algorithm "which direction is closest to the surface" (the normal), but also "how uncertain the local structure is along each tangent direction." For example, on a tubular surface, the constraint along the circumference is strong, while the constraint along the tube axis is weak — Point-to-Distribution ICP naturally captures this anisotropy.' },

  { type: 'space' },

  // =========================================================================
  // 5. Comparison Table
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-变体对比', zh: '变体对比', en: 'Variant Comparison' },

  { type: 'paragraph', zh: '下面的表格从多个维度对比了各种 ICP 变体的性能特点，帮助你根据实际需求选择合适的变体。', en: 'The table below compares the performance characteristics of various ICP variants across multiple dimensions, helping you choose the appropriate variant for your specific needs.' },

  { type: 'table',
    headers: ['变体', '精度', '速度', '鲁棒性', '适用场景'],
    enHeaders: ['Variant', 'Accuracy', 'Speed', 'Robustness', 'Use Case'],
    rows: [
      [{ zh: 'Point-to-Point', en: 'Point-to-Point' }, { zh: '良好', en: 'Good' }, { zh: '快', en: 'Fast' }, { zh: '低', en: 'Low' }, { zh: '密集点云，各向同性噪声', en: 'Dense clouds, isotropic noise' }],
      [{ zh: 'Point-to-Plane', en: 'Point-to-Plane' }, { zh: '更好', en: 'Better' }, { zh: '快', en: 'Fast' }, { zh: '中等', en: 'Medium' }, { zh: '平滑表面，需要快速收敛', en: 'Smooth surfaces, fast convergence' }],
      [{ zh: 'Generalized ICP', en: 'Generalized ICP' }, { zh: '最佳', en: 'Best' }, { zh: '中等', en: 'Medium' }, { zh: '高', en: 'High' }, { zh: '噪声数据，各向异性噪声', en: 'Noisy data, anisotropic noise' }],
      [{ zh: 'Sparse ICP', en: 'Sparse ICP' }, { zh: '良好', en: 'Good' }, { zh: '慢', en: 'Slow' }, { zh: '很高', en: 'Very High' }, { zh: '大量离群点', en: 'Heavy outliers' }],
      [{ zh: 'Robust ICP', en: 'Robust ICP' }, { zh: '良好', en: 'Good' }, { zh: '中等偏慢', en: 'Moderate-Slow' }, { zh: '高', en: 'High' }, { zh: '中等离群点，无需预处理', en: 'Moderate outliers, no preprocessing' }],
      [{ zh: 'Trimmed ICP', en: 'Trimmed ICP' }, { zh: '良好', en: 'Good' }, { zh: '中等', en: 'Medium' }, { zh: '高', en: 'High' }, { zh: '部分重叠的点云', en: 'Partially overlapping clouds' }],
      [{ zh: 'P2D ICP', en: 'P2D ICP' }, { zh: '更好', en: 'Better' }, { zh: '中等', en: 'Medium' }, { zh: '高', en: 'High' }, { zh: '各向异性局部结构', en: 'Anisotropic local structures' }],
    ]
  },

  { type: 'paragraph', zh: '选择 ICP 变体时需要考虑以下几个因素：(1) 数据的噪声特性——是各向同性还是各向异性？(2) 离群点的多少——是否需要内置的鲁棒机制？(3) 点云的重叠率——是否需要 Trimmed 策略？(4) 计算资源限制——是否必须在实时系统中运行？在实际工程中，一个常见的做法是先用较快的变体（如 Point-to-Plane）做粗配准，再用较慢但更精确的变体（如 GICP）做精配准。', en: 'When choosing an ICP variant, consider the following factors: (1) noise characteristics of your data — isotropic or anisotropic? (2) amount of outliers — is built-in robustness needed? (3) point cloud overlap ratio — is a Trimmed strategy needed? (4) computational resource constraints — does it need to run in real-time? In practice, a common approach is to first use a faster variant (such as Point-to-Plane) for coarse registration, then use a slower but more accurate variant (such as GICP) for fine registration.' },

  { type: 'space' },

  // =========================================================================
  // 7. Exercises
  // =========================================================================
  { type: 'space' },
  { type: 'heading', level: 2, id: 'sec-练习', zh: '练习', en: 'Exercises' },

  { type: 'exercise', id: 'ch6-ex1',
    question: '你在配准一个工厂车间的扫描数据。车间里有大量平坦的墙面和地面，以及一些管道和机器设备。',
    enQuestion: 'You are registering scan data from a factory floor.',
    hint: '(a) 考虑墙面区域。',
    enHint: '(a) Consider wall regions.',
    answer: '(a) 墙面法向量明确，Point-to-Plane 只需让平面重合，收敛极快。' },

  { type: 'exercise', id: 'ch6-ex2',
    question: '你收到了两份不同传感器采集的同一个雕塑的点云数据。',
    enQuestion: 'You have two point clouds of the same sculpture from different sensors.',
    hint: '各向同性噪声用简单方法。',
    enHint: 'Isotropic noise, simple method.',
    answer: 'Point-to-Point ICP 即可。' },

  { type: 'exercise', id: 'ch6-ex3',
    question: '设计一个实验来比较 Point-to-Point 和 Point-to-Plane ICP 在平面点云上的收敛速度。(a) 你会生成什么样的测试数据？(b) 你会用什么指标来比较收敛速度？(c) 预期会看到什么结果？(d) 如果初始旋转角度从 5° 增加到 45°，两者的收敛速度差异会如何变化？',
    enQuestion: 'Design an experiment comparing Point-to-Point and Point-to-Plane ICP on planar point clouds. (a) What test data would you generate? (b) What metrics would you use to compare convergence speed? (c) What results do you expect? (d) How would the convergence gap change if the initial rotation increases from 5° to 45°?',
    hint: '考虑生成两个有平面偏移和旋转的平面点云。收敛速度的指标包括达到特定误差所需的迭代次数和每次迭代的误差降低量。',
    enHint: 'Consider generating two planar clouds with a planar offset and rotation. Convergence metrics include iterations to reach a target error and error reduction per iteration.',
    answer: '(a) 生成两个平面点云，一个作为源，另一个施加已知的旋转和平移变换后加入少量噪声作为目标。(b) 迭代次数、每次迭代后的均方误差、达到 1e-6 误差所需的迭代次数。(c) 在小角度下，Point-to-Plane 通常只需 5-10 次迭代，Point-to-Point 需要 20-50 次。(d) 随着初始角度增大，Point-to-Point 的收敛速度急剧下降（因为平面上的切向混淆更加严重），而 Point-to-Plane 的收敛速度受角度影响较小（因为法向约束始终清晰）。这就是为什么在大初始角度下应优先选择 Point-to-Plane。',
    enAnswer: '(a) Generate two planar point clouds, one as source, the other as target with known rotation and translation plus noise. (b) Number of iterations, mean squared error after each iteration, iterations to reach 1e-6 error. (c) At small angles, Point-to-Plane needs 5-10 iterations; Point-to-Point needs 20-50. (d) As the initial angle grows, Point-to-Point slows dramatically (tangential confusion worsens on planes), while Point-to-Plane is less affected (normal constraint remains clear). This is why Point-to-Plane is preferred for large initial angles.' },
  // =========================================================================
  // 6. Interactive 3D
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-交互式可视化-法向量的几何意义', zh: '交互式可视化：法向量的几何意义', en: 'Interactive Visualization: The Geometry of Normals' },

  { type: 'paragraph', zh: '下面的 3D 场景在一个点云上可视化了表面法向量。每个箭头代表该点处估算的表面法向量——它垂直于局部切平面，指向表面外侧。法向量是 Point-to-Plane ICP 和 GICP 的关键输入，理解它们的几何意义对掌握高级 ICP 变体至关重要。', en: 'The 3D scene below visualizes surface normals on a point cloud. Each arrow represents the estimated surface normal at that point.' },

  { type: 'paragraph', zh: '注意观察：在平坦区域（如桌面），相邻点的法向量指向几乎相同的方向；在曲率大的区域（如边缘和尖角），法向量方向变化剧烈。', en: 'Observe carefully: in flat regions, normals point in nearly the same direction; in high-curvature regions, normals change direction rapidly.' },

  { type: 'canvas', id: 'ch6-visualizer', height: '480px' },
];

const enBlocks = [
  { type: 'chapter-header', number: 'Chapter 6', enNumber: 'Chapter 6', title: 'Variants & Extensions', enTitle: 'Variants & Extensions', subtitle: 'From Point-to-Point to Generalized ICP — The Evolution of the ICP Family', enSubtitle: 'From Point-to-Point to Generalized ICP — The Evolution of the ICP Family' },

  // =========================================================================
  // 1. Point-to-Point
  // =========================================================================

  { type: 'heading', level: 2, id: 'sec-point-to-point-icp', zh: 'Point-to-Point ICP', en: 'Point-to-Point ICP (Baseline)' },

  { type: 'toc', items: [
    { id: 'sec-point-to-plane-icp', zh: 'Point-to-Plane ICP', en: 'Point-to-Plane ICP — Leveraging Surface Normals' },
    { id: 'sec-generalized-icp', zh: 'Generalized ICP', en: 'Generalized ICP — A Unified Probabilistic Framework' },
    { id: 'sec-其他重要变体', zh: '其他重要变体', en: 'Other Important Variants' },
    { id: 'sec-变体对比', zh: '变体对比', en: 'Variant Comparison' },
    { id: 'sec-交互式可视化-法向量', zh: '交互式可视化：法向量', en: 'Interactive Visualization: The Geometry of Normals' },
    { id: 'sec-练习', zh: '练习', en: 'Exercises' },
  ] },

  { type: 'paragraph', zh: 'Point-to-Point ICP 是最原始的版本。', en: 'Point-to-Point ICP is the most original and basic ICP variant, proposed by Besl and McKay in their landmark 1992 paper. Its core idea is intuitive: for each point in the source cloud, find its nearest neighbor in the target cloud, then minimize the sum of squared Euclidean distances between corresponding pairs.' },

  { type: 'heading', level: 3, zh: '误差度量', en: 'Error Metric' },

  { type: 'formula', latex: 'E(R, t) = \\sum_{i=1}^{n} \\lVert R p_i + t - q_i \\rVert^2' },

  { type: 'paragraph', zh: '这个误差度量在数学上易于处理。', en: 'This error metric is mathematically tractable (solvable in closed form via SVD) and has a clear geometric meaning — it measures the straight-line distance between two corresponding points.' },

  { type: 'heading', level: 3, zh: '适用场景', en: 'Applicable Scenarios' },

  { type: 'paragraph', zh: '适合各向同性噪声的密集点云。数据质量好、噪声低时是简单有效的选择。', en: 'Best for dense point clouds with isotropic noise. When data quality is good and noise levels are low, Point-to-Point is a simple and effective choice.' },

  { type: 'paragraph', zh: '但它在平滑表面上收敛慢——即"滑动问题"。', en: 'However, it suffers from slow convergence on smooth surfaces — the "sliding problem." Imagine sliding a board across a flat tabletop using only point-to-point distances; it is hard to determine the correct sliding direction.' },

  { type: 'callout', style: 'bordered', title: 'Point-to-Point 的数学求解', enTitle: 'Solving Point-to-Point', zh: '最小化步骤可通过 SVD 分解 O(n) 时间求解。', en: 'The minimization step is solved in closed form via SVD of the covariance matrix H = Σ p_i\' (q_i\')^T, yielding R* = V U^T and t* = μ_Q - R* μ_P. This requires O(n) time to build H and O(1) for the 3×3 SVD.' },

  { type: 'space' },

  // =========================================================================
  // 2. Point-to-Plane
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-point-to-plane-icp', zh: 'Point-to-Plane ICP', en: 'Point-to-Plane ICP — Leveraging Surface Normals' },

  { type: 'paragraph', zh: 'Point-to-Plane ICP（Chen & Medioni 1992）使用点到切平面的距离。', en: 'Point-to-Plane ICP, proposed by Chen and Medioni in 1992, uses the distance from the source point to the tangent plane of the target surface. This seemingly small change dramatically improves convergence speed.' },

  { type: 'heading', level: 3, zh: '误差度量', en: 'Error Metric' },

  { type: 'formula', latex: 'E(R, t) = \\sum_{i=1}^{n} ( (R p_i + t - q_i) \\cdot n_i \\)^2' },

  { type: 'paragraph', zh: '只考虑法向量方向的误差，忽略切平面内的分量。这允许源点沿表面"滑动"。', en: 'Only the error component along the normal direction is considered, while the tangent-plane component is ignored. This allows the source point to "slide" along the surface without penalty — the key to solving the sliding problem.' },

  { type: 'heading', level: 3, zh: '为什么更快？', en: 'Why Is It Faster?' },

  { type: 'paragraph', zh: '考虑配准两个平面点云：Point-to-Point 在切向方向上产生相互竞争的"拉力"，收敛缓慢且可能震荡。Point-to-Plane 只关心法向误差，能快速对齐平面间距，然后在切向上自由滑动。这种"先法向、后切向"的路径非常高效。', en: 'Consider registering two planar point clouds. In Point-to-Point, tangential "pulls" compete, causing slow convergence and oscillation. Point-to-Plane only cares about normal-direction error, quickly aligning the plane spacing, then sliding freely in the tangential direction. This "normal-first, tangential-second" path is highly efficient.' },

  { type: 'callout', style: 'success', title: '本网站使用的就是 Point-to-Plane ICP', enTitle: 'This Website Uses Point-to-Plane ICP', zh: '本网站的核心引擎实现了 Point-to-Plane ICP，以便在少量迭代中展示明显的配准效果。', en: 'The core engine of this interactive ICP learning website implements Point-to-Plane ICP, enabling visible registration results in just a few iterations for immediate visual feedback.' },

  { type: 'heading', level: 3, zh: '法向量估计', en: 'Normal Estimation' },

  { type: 'paragraph', zh: '法向量通过 PCA 在 k 近邻上估计（k=10-30），取最小特征值对应的特征向量。', en: 'Normals are estimated via PCA on k nearest neighbors (k=10-30), taking the eigenvector corresponding to the smallest eigenvalue.' },

  { type: 'paragraph', zh: '法向量质量直接影响 Point-to-Plane 性能。', en: 'Normal quality directly affects Point-to-Plane performance. Accurate normals lead to fast and precise registration; poor normals can make Point-to-Plane perform worse than Point-to-Point.' },

  { type: 'definition', term: '表面法向量', enTerm: 'Surface Normal', zh: '垂直于切平面的单位向量，在 Point-to-Plane ICP 中决定误差投影方向。', en: 'A unit vector perpendicular to the tangent plane. In Point-to-Plane ICP, the normal determines the direction of error projection.' },

  { type: 'heading', level: 3, zh: '非线性优化', en: 'Nonlinear Optimization' },

  { type: 'paragraph', zh: 'Point-to-Plane 的误差函数关于旋转参数是非线性的，通常通过高斯-牛顿法或 Levenberg-Marquardt 算法求解，在小角度假设下线性化旋转。这也是它接近收敛时快速的原因之一。', en: 'The Point-to-Plane error function is nonlinear with respect to rotation parameters and is typically solved via Gauss-Newton or Levenberg-Marquardt, linearizing the rotation under the small-angle assumption. This contributes to its fast convergence near the optimum.' },

  { type: 'space' },

  // =========================================================================
  // 3. Generalized ICP
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-generalized-icp', zh: 'Generalized ICP', en: 'Generalized ICP — A Unified Probabilistic Framework' },

  { type: 'paragraph', zh: 'GICP（Segal, Haehnel, Thrun 2009）提供了统一的概率框架。', en: 'Generalized ICP (GICP), proposed by Segal, Haehnel, and Thrun in 2009, provides a unified probabilistic framework that subsumes Point-to-Point and Point-to-Plane as special cases. The core insight is that registration is fundamentally a probabilistic estimation problem.' },

  { type: 'heading', level: 3, zh: '概率建模', en: 'Probabilistic Modeling' },

  { type: 'paragraph', zh: '每个点假设从高斯分布采样：p_i ~ N(hat_p_i, C_p), q_i ~ N(hat_q_i, C_q)。', en: 'Each point is assumed to be sampled from a Gaussian distribution: p_i ~ N(hat_p_i, C_p), q_i ~ N(hat_q_i, C_q), where C_p and C_q encode measurement uncertainty.' },

  { type: 'heading', level: 3, zh: '协方差加权', en: 'Covariance Weighting' },

  { type: 'formula', latex: 'E(R, t) = \\sum_{i=1}^{n} (R p_i + t - q_i)^T (C_q + R C_p R^T)^{-1} (R p_i + t - q_i)' },

  { type: 'paragraph', zh: '误差由协方差自适应加权：不确定方向贡献小，确定方向贡献大。', en: 'The error is adaptively weighted by the covariance: uncertain directions contribute less, confident directions contribute more.' },

  { type: 'heading', level: 3, zh: '作为特例的统一', en: 'Unification as Special Cases' },

  { type: 'list', items: [
    { zh: 'C_p = I, C_q = 0 → Point-to-Point ICP', en: 'C_p = I, C_q = 0 → Point-to-Point ICP' },
    { zh: 'C_p = n n^T, C_q = 0 → Point-to-Plane ICP', en: 'C_p = n n^T (normal outer product), C_q = 0 → Point-to-Plane ICP' },
    { zh: 'C_p = I, C_q 反映各向异性噪声 → 处理 LiDAR 射线方向不确定性', en: 'C_p = I, C_q anisotropic → handles LiDAR ray-direction uncertainty' },
  ] },

  { type: 'paragraph', zh: '同一算法，不同协方差设定即可适配不同场景。', en: 'The same algorithm, with different covariance settings, adapts to different scenarios without needing separate solvers for each variant.' },

  { type: 'callout', style: 'bordered', title: 'GICP 的实践意义', enTitle: 'GICP in Practice', zh: 'GICP 各向异性噪声数据中表现最佳，广泛用于自动驾驶 LiDAR 里程计。', en: 'GICP demonstrates the most stable performance across diverse conditions. It excels with anisotropic noise (LiDAR scans) and non-uniform density. Widely used in autonomous driving LiDAR odometry and mapping. Recommended as a default in PCL and Open3D.' },

  { type: 'space' },

  // =========================================================================
  // 4. Other Variants
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-其他重要变体', zh: '其他重要变体', en: 'Other Important Variants' },

  { type: 'heading', level: 3, zh: 'Sparse ICP', en: 'Sparse ICP' },

  { type: 'paragraph', zh: '使用 L1 范数替代 L2 范数，对离群点有天然鲁棒性。但需要迭代重加权求解，速度慢。', en: 'Replaces L2 norm with L1 norm, providing inherent robustness to outliers. An outlier with error 10 contributes 100 under L2 but only 10 under L1. However, the optimization requires iterative reweighted least squares (IRLS), making it slower.' },

  { type: 'formula', latex: 'E(R, t) = \\sum_{i=1}^{n} \\lVert R p_i + t - q_i \\rVert_1' },

  { type: 'heading', level: 3, zh: 'Robust ICP', en: 'Robust ICP (M-Estimators)' },

  { type: 'paragraph', zh: '使用鲁棒核函数（Huber、Tukey、Cauchy）替代平方误差，自动降低大误差权重。', en: 'Uses robust kernel functions (Huber, Tukey, Cauchy) to replace squared error, automatically downweighting large errors. No explicit outlier filtering needed, but sensitive to kernel parameter choice.' },

  { type: 'list', items: [
    { zh: 'Huber 核：小误差 L2、大误差 L1，平滑过渡。', en: 'Huber kernel: L2 for small errors, L1 for large, smooth transition.' },
    { zh: 'Tukey 核：大误差权重为零（完全忽略），鲁棒性强但需阈值。', en: 'Tukey kernel: zero weight for large errors (complete rejection), strong but needs threshold.' },
    { zh: 'Cauchy 核：平滑递减，无需阈值。', en: 'Cauchy kernel: smoothly decreasing, no threshold needed.' },
  ] },

  { type: 'heading', level: 3, zh: 'Trimmed ICP', en: 'Trimmed ICP' },

  { type: 'paragraph', zh: '每次迭代只保留误差最小的前 k%（常见 50%-80%），丢弃其余。适合部分重叠点云，但 k 的选择是关键。', en: 'Each iteration keeps only the top k% of pairs with smallest errors (typically 50%-80%), discarding the rest. Ideal for partially overlapping clouds, but the choice of k is critical — too large includes outliers, too small loses valid data.' },

  { type: 'heading', level: 3, zh: 'Point-to-Distribution ICP', en: 'Point-to-Distribution ICP' },

  { type: 'paragraph', zh: '将每个目标点建模为高斯分布，最小化马氏距离。比 Point-to-Plane 多考虑了切向不确定性，能更好地处理各向异性局部结构。', en: 'Models each target point as a Gaussian distribution (via k-nearest-neighbor covariance) and minimizes the Mahalanobis distance. Considers uncertainty along both normal and tangent directions, better handling anisotropic local structures like tubular surfaces.' },

  { type: 'space' },

  // =========================================================================
  // 5. Comparison Table
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-变体对比', zh: '变体对比', en: 'Variant Comparison' },

  { type: 'table',
    headers: ['变体', '精度', '速度', '鲁棒性', '适用场景'],
    enHeaders: ['Variant', 'Accuracy', 'Speed', 'Robustness', 'Use Case'],
    rows: [
      [{ zh: 'Point-to-Point', en: 'Point-to-Point' }, { zh: '良好', en: 'Good' }, { zh: '快', en: 'Fast' }, { zh: '低', en: 'Low' }, { zh: '密集点云，各向同性噪声', en: 'Dense clouds, isotropic noise' }],
      [{ zh: 'Point-to-Plane', en: 'Point-to-Plane' }, { zh: '更好', en: 'Better' }, { zh: '快', en: 'Fast' }, { zh: '中等', en: 'Medium' }, { zh: '平滑表面，快速收敛', en: 'Smooth surfaces, fast convergence' }],
      [{ zh: 'Generalized ICP', en: 'Generalized ICP' }, { zh: '最佳', en: 'Best' }, { zh: '中等', en: 'Medium' }, { zh: '高', en: 'High' }, { zh: '噪声数据，各向异性噪声', en: 'Noisy data, anisotropic noise' }],
      [{ zh: 'Sparse ICP', en: 'Sparse ICP' }, { zh: '良好', en: 'Good' }, { zh: '慢', en: 'Slow' }, { zh: '很高', en: 'Very High' }, { zh: '大量离群点', en: 'Heavy outliers' }],
      [{ zh: 'Robust ICP', en: 'Robust ICP' }, { zh: '良好', en: 'Good' }, { zh: '中等偏慢', en: 'Moderate-Slow' }, { zh: '高', en: 'High' }, { zh: '中等离群点', en: 'Moderate outliers' }],
      [{ zh: 'Trimmed ICP', en: 'Trimmed ICP' }, { zh: '良好', en: 'Good' }, { zh: '中等', en: 'Medium' }, { zh: '高', en: 'High' }, { zh: '部分重叠点云', en: 'Partial overlap' }],
      [{ zh: 'P2D ICP', en: 'P2D ICP' }, { zh: '更好', en: 'Better' }, { zh: '中等', en: 'Medium' }, { zh: '高', en: 'High' }, { zh: '各向异性局部结构', en: 'Anisotropic structures' }],
    ]
  },

  { type: 'paragraph', zh: '选择时需考虑：噪声特性、离群点多少、重叠率、计算资源。常见做法：先用 Point-to-Plane 粗配准，再用 GICP 精配准。', en: 'When choosing, consider: noise characteristics, outlier prevalence, overlap ratio, and computational resources. A common approach: use Point-to-Plane for coarse registration, then GICP for fine refinement.' },

  { type: 'space' },

  // =========================================================================
  // 6. Interactive 3D
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-交互式可视化-法向量', zh: '交互式可视化：法向量', en: 'Interactive Visualization: The Geometry of Normals' },

  { type: 'paragraph', zh: '下方 3D 场景展示了点云表面的法向量（箭头）。', en: 'The 3D scene below visualizes surface normals (arrows) on a point cloud. Each arrow represents the estimated surface normal, perpendicular to the local tangent plane.' },

  { type: 'paragraph', zh: '平坦区域法向量一致，曲率大的区域法向量变化剧烈——这影响着 ICP 变体的收敛特性。', en: 'In flat regions, normals point consistently; in high-curvature regions, normals change rapidly. This directly affects the convergence behavior of different ICP variants.' },

  { type: 'canvas', id: 'ch6-visualizer', height: '480px' },

  { type: 'space' },

  // =========================================================================
  // 7. Exercises
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-练习', zh: '练习', en: 'Exercises' },

  { type: 'exercise', id: 'ch6-ex1',
    question: '工厂车间点云配准，有大量平面。为什么 Point-to-Plane 更合适？噪声大的管道区域怎么处理？10fps 实时系统选哪种变体？',
    enQuestion: 'You are registering scan data from a factory floor with large flat walls. (a) Why is Point-to-Plane more suitable than Point-to-Point? (b) How to handle noisy pipe regions with poor normals? (c) Which variant for a 10fps real-time system?',
    hint: '考虑墙面法向量明确的特点，以及实时系统的速度要求。',
    enHint: 'Consider clear wall normals and real-time speed requirements.',
    answer: '(a) 墙面法向量明确，Point-to-Plane 切向滑动不惩罚，收敛极快。(b) 区域分割，管道区域用 Point-to-Point。(c) Point-to-Plane + 体素降采样。',
    enAnswer: '(a) Wall normals are well-defined; Point-to-Plane does not penalize tangential sliding, converging rapidly. (b) Segment the cloud; use Point-to-Point for noisy pipe regions. (c) Point-to-Plane with voxel downsampling for reliable 10fps performance.' },

  { type: 'exercise', id: 'ch6-ex2',
    question: '高精度 LiDAR 数据和消费级深度相机数据的 ICP 变体选择分析。',
    enQuestion: 'Analyze ICP variant choices for: (a) high-precision LiDAR data (0.1mm isotropic noise); (b) consumer depth camera data (3mm anisotropic noise); (c) both datasets with reflective marble surface causing outliers.',
    hint: '各向同性 vs 各向异性。结合鲁棒方法处理反射离群点。',
    enHint: 'Isotropic vs anisotropic. Combine with robust methods for reflective outliers.',
    answer: '(a) Point-to-Point 足够。(b) GICP 通过协方差建模各向异性噪声。(c) GICP + Huber/Tukey 核函数。',
    enAnswer: '(a) Point-to-Point is sufficient for clean isotropic data. (b) GICP models anisotropic noise via covariance matrices. (c) Combine GICP with Huber or Tukey kernel for outlier robustness.' },

  { type: 'exercise', id: 'ch6-ex3',
    question: '设计实验比较 Point-to-Point 和 Point-to-Plane 在平面点云上的收敛速度。初始角度从 5° 增加到 45°，差异如何变化？',
    enQuestion: 'Design an experiment comparing Point-to-Point vs Point-to-Plane on planar clouds. How does the convergence gap change as initial rotation increases from 5° to 45°?',
    hint: '生成两个平面点云，施加已知变换。',
    enHint: 'Generate two planar clouds with known transformations.',
    answer: '小角度：P2P 需 20-50 次，P2PL 需 5-10 次。大角度时 P2P 急剧变慢，P2PL 受影响较小。',
    enAnswer: 'At small angles: P2P needs 20-50 iterations, P2PL needs 5-10. As angle grows, P2P slows dramatically (tangential confusion worsens), while P2PL is less affected.' },
];

export const html = `
<div lang="zh" class="lang-content">${buildContent(zhBlocks, 'zh')}
</div>
<div lang="en" class="lang-content" style="display:none">${buildContent(enBlocks, 'en')}
</div>
<div class="control-panel">
  <span>Normals: <strong id="ch6-normal-status">shown</strong></span>
  <button onclick="window._ch6ToggleNormals()">Toggle Normals</button>
  <span>Points: <strong id="ch6-point-count">300</strong></span>
</div>
`;

let ch6Viz = null;
let ch6ShowNormals = true;

function estimateNormals(points) {
  const normals = [];
  for (let i = 0; i < points.length; i++) {
    const p = points[i];
    const dists = points.map((q, j) => ({ d: (q[0]-p[0])**2+(q[1]-p[1])**2+(q[2]-p[2])**2, j }));
    dists.sort((a, b) => a.d - b.d);
    const k = Math.min(20, dists.length);
    let cx = 0, cy = 0, cz = 0;
    for (let t = 0; t < k; t++) { cx += points[dists[t].j][0]; cy += points[dists[t].j][1]; cz += points[dists[t].j][2]; }
    cx /= k; cy /= k; cz /= k;
    let C = [[0,0,0],[0,0,0],[0,0,0]];
    for (let t = 0; t < k; t++) {
      const q = points[dists[t].j];
      const dx = q[0] - cx, dy = q[1] - cy, dz = q[2] - cz;
      C[0][0] += dx*dx; C[0][1] += dx*dy; C[0][2] += dx*dz;
      C[1][0] += dy*dx; C[1][1] += dy*dy; C[1][2] += dy*dz;
      C[2][0] += dz*dx; C[2][1] += dz*dy; C[2][2] += dz*dz;
    }
    // Power iteration for smallest eigenvector
    let n = [1,0,0];
    for (let iter = 0; iter < 20; iter++) {
      let nx = C[0][0]*n[0]+C[0][1]*n[1]+C[0][2]*n[2];
      let ny = C[1][0]*n[0]+C[1][1]*n[1]+C[1][2]*n[2];
      let nz = C[2][0]*n[0]+C[2][1]*n[1]+C[2][2]*n[2];
      const len = Math.sqrt(nx*nx+ny*ny+nz*nz);
      if (len < 1e-10) break;
      n = [nx/len, ny/len, nz/len];
    }
    // Orient outward
    const toCenter = [-cx, -cy, -cz];
    const dot = n[0]*toCenter[0]+n[1]*toCenter[1]+n[2]*toCenter[2];
    if (dot < 0) { n[0] *= -1; n[1] *= -1; n[2] *= -1; }
    normals.push(n);
  }
  return normals;
}

export function init() {
  if (ch6Viz) { ch6Viz.dispose(); ch6Viz = null; }

  Promise.all([
    import('../viz/scene.js').then(m => m.IcpVisualizer),
    import('../data/models.js').then(m => ({ gB: m.generateBunny })),
  ]).then(([IcpVisualizer, models]) => {
    const points = models.gB(300);
    const normals = estimateNormals(points);

    ch6Viz = new IcpVisualizer('ch6-visualizer');
    ch6Viz.addSourcePoints(points, 0x6C5CE7, 0.06);
    ch6Viz.addTargetPoints(points, 0x6C5CE7, 0.06);

    // Render normals as arrows (subsample for clarity)
    const step = 5;
    const arrowOrigins = [];
    const arrowDirs = [];
    for (let i = 0; i < points.length; i += step) {
      arrowOrigins.push(points[i]);
      arrowDirs.push(normals[i]);
    }
    ch6Viz.arrowsGroup = ch6Viz.addArrows(arrowOrigins, arrowDirs, 0x00D2D3, 0.3, 0.08);

    // Label
    ch6Viz.addLabel('Surface Normals', [-1.5, 2.5, 0], '#00D2D3');

    // Update point count
    document.getElementById('ch6-point-count').textContent = points.length;

    // Set up toggle
    window._ch6ToggleNormals = () => {
      ch6ShowNormals = !ch6ShowNormals;
      if (ch6Viz.arrowsGroup) {
        ch6Viz.arrowsGroup.visible = ch6ShowNormals;
      }
      document.getElementById('ch6-normal-status').textContent = ch6ShowNormals ? 'shown' : 'hidden';
    };
  });
}
