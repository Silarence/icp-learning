import { buildContent } from '../renderer.js';

const zhBlocks = [
  { type: 'chapter-header', number: '第四章', enNumber: 'Chapter 4', title: 'SVD 与四元数推导', enTitle: 'SVD & Quaternion Derivation', subtitle: '从协方差矩阵到最优旋转的数学之旅', enSubtitle: 'A Mathematical Journey from the Covariance Matrix to the Optimal Rotation' },

  // =========================================================================
  // 1. The Optimization Problem
  // =========================================================================

  { type: 'heading', level: 2, id: 'sec-优化问题重述', zh: '优化问题重述', en: 'The Optimization Problem Restated' },

  { type: 'toc', items: [
    { id: 'sec-第一步-质心技巧-解耦旋转与平移', zh: '第一步：质心技巧——解耦旋转与平移', en: 'Step 1: The Centroid Trick — Decoupling Rotation and Translation' },
    { id: 'sec-第二步-展开目标函数', zh: '第二步：展开目标函数', en: 'Step 2: Expanding the Objective' },
    { id: 'sec-第三步-svd-解法-从-h-到最优旋转', zh: '第三步：SVD 解法——从 H 到最优旋转', en: 'Step 3: The SVD Solution — From H to the Optimal Rotation' },
    { id: 'sec-第四步-四元数解法-besl-mckay-的经典方法', zh: '第四步：四元数解法——Besl & McKay 的经典方法', en: 'Step 4: The Quaternion Solution' },
    { id: 'sec-svd-与四元数-两种方法对比', zh: 'SVD 与四元数：两种方法对比', en: 'SVD vs Quaternion: Comparing the Two Methods' },
    { id: 'sec-交互式可视化-svd-的几何意义', zh: '交互式可视化：SVD 的几何意义', en: 'Interactive Visualization: The Geometry of SVD' },
    { id: 'sec-练习', zh: '练习', en: 'Exercises' },
  ] },

  { type: 'paragraph', zh: '在第三章中，我们学习了 ICP 算法的整体流程。在每次迭代的"最小化"步骤中，我们面对一个已建立匹配的点对集合 {(p_i, q_i)}，需要求解使误差最小的旋转 R 和平移 t。本章将深入这个子问题的数学推导——这是 ICP 算法中最重要的数学基础。', en: 'In Chapter 3, we learned the overall pipeline of the ICP algorithm. In the "minimization" step of each iteration, we are faced with a set of matched point pairs {(p_i, q_i)} and need to solve for the rotation R and translation t that minimize the error. This chapter dives deep into the mathematical derivation of this subproblem — the most important mathematical foundation of the ICP algorithm.' },

  { type: 'paragraph', zh: '给定 n 对匹配点 (p_i, q_i)，其中 p_i 来自源点云，q_i 是 p_i 在目标点云中对应的最近邻点。我们寻找一个刚体变换 (R, t) 最小化以下误差函数：', en: 'Given n pairs of matched points (p_i, q_i), where p_i is from the source point cloud and q_i is its corresponding nearest neighbor in the target point cloud. We seek a rigid transformation (R, t) that minimizes the following error function:' },

  { type: 'formula', latex: 'E(R, t) = \\sum_{i=1}^{n} \\lVert (R p_i + t) - q_i \\rVert^2' },

  { type: 'notation', symbols: [
    { symbol: 'E(R, t)', zh: '误差函数，衡量点云对齐程度（值越小越好）', en: 'Error function measuring alignment quality (lower is better)' },
    { symbol: 'R', zh: '3×3 旋转矩阵，满足 R^T R = I, det(R) = 1', en: '3×3 rotation matrix, R^T R = I, det(R) = 1' },
    { symbol: 't', zh: '3×1 平移向量', en: '3×1 translation vector' },
    { symbol: 'p_i', zh: '源点云中的第 i 个点', en: 'i-th point in the source cloud' },
    { symbol: 'q_i', zh: '目标点云中的第 i 个点（与 p_i 匹配）', en: 'i-th point in the target (matched to p_i)' },
    { symbol: '∑', zh: '求和符号，对所有 n 个匹配对求和', en: 'Sum over all n matched pairs' },
    { symbol: '||·||', zh: '欧氏距离（向量的长度）', en: 'Euclidean distance (vector norm)' },
  ] },

  { type: 'paragraph', zh: '这个误差函数具有清晰的几何含义', en: 'This error function has a clear geometric meaning' },

  { type: 'callout', style: 'bordered', title: '关键假设', enTitle: 'Key Assumption', zh: '本章推导假设匹配对应关系 {(p_i, q_i)} 已经建立——这正是第三章中"匹配"步骤的输出。在每次 ICP 迭代中，这个"最小化"步骤接收一组匹配对，输出最优变换。匹配和最小化交替进行，直到收敛。', en: 'The derivation in this chapter assumes that the matching correspondences {(p_i, q_i)} have already been established — this is the output of the "matching" step in Chapter 3. In each ICP iteration, this "minimization" step receives a set of matched pairs and outputs the optimal transformation. Matching and minimization alternate until convergence.' },

  { type: 'space' },

  // =========================================================================
  // 2. The Centroid Trick
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-第一步-质心技巧-解耦旋转与平移', zh: '第一步：质心技巧——解耦旋转与平移', en: 'Step 1: The Centroid Trick — Decoupling Rotation and Translation' },

  { type: 'paragraph', zh: '求解这个优化问题的第一步也是最关键的一步，是将旋转和平移从耦合状态中分离出来。这一技巧被称为"质心技巧"——它利用一个简单的观察：如果我们把所有的点减去它们的质心（均值），那么最优平移就可以直接从质心之差中计算出来，而旋转则可以在"去质心"后的点集上独立求解。', en: 'The first and most critical step in solving this optimization problem is to decouple the rotation and translation from their coupled state. This technique is called the "centroid trick" — it leverages a simple observation: if we subtract the centroid (mean) from all points, then the optimal translation can be directly computed from the difference of the centroids, while the rotation can be solved independently on the "centered" point sets.' },

  { type: 'paragraph', zh: '让我们从定义两个点云的质心（中心点）开始：', en: 'Let us begin by defining the centroids (centers) of the two point clouds:' },

  { type: 'formula', latex: '\\mu_{P} = \\frac{1}{n} \\sum_{i=1}^{n} p_i, \\qquad \\mu_{Q} = \\frac{1}{n} \\sum_{i=1}^{n} q_i' },

  { type: 'paragraph', zh: '现在，将每个点减去其对应点云的质心，得到去质心坐标：', en: 'Now, subtract the centroid of each point cloud from its points to obtain centered coordinates:' },

  { type: 'formula', latex: 'p_i\' = p_i - \\mu_{P}, \\qquad q_i\' = q_i - \\mu_{Q}' },

  { type: 'paragraph', zh: `将变换后的点写为 p_i' = R p_i + t。我们的误差函数变为：`, en: `Writing the transformed point as p_i' = R p_i + t, our error function becomes:` },

  { type: 'formula', latex: 'E(R, t) = \\sum_{i=1}^{n} \\lVert R(\\mu_{P} + p_i\') + t - (\\mu_{Q} + q_i\') \\rVert^2 = \\sum_{i=1}^{n} \\lVert (R\\mu_{P} - \\mu_{Q} + t) + (R p_i\' - q_i\') \\rVert^2' },

  { type: 'paragraph', zh: `展开这个平方项并利用交叉项求和为零的性质（因为 Σ p_i′ = 0 且 Σ q_i′ = 0），我们可以证明误差函数可以分解为两个独立的部分：一部分只依赖于平移，另一部分只依赖于旋转。具体来说，令 t′ = t - (μ_Q - R μ_P)，则：`, en: `Expanding this squared term and using the property that the cross term sums to zero (because Σ p_i′ = 0 and Σ q_i′ = 0), we can show that the error function decomposes into two independent parts: one depends only on translation, the other only on rotation. Specifically, let t′ = t - (μ_Q - R μ_P), then:` },

  { type: 'formula', latex: 'E(R, t) = n \\lVert t\' \\rVert^2 + \\sum_{i=1}^{n} \\lVert R p_i\' - q_i\' \\rVert^2' },

  { type: 'paragraph', zh: '这个分解极其重要。第一项 n||t′||² 是非负的，且仅当 t′ = 0 时为零。因此，对于任意旋转 R，使总误差最小的平移是 t* = μ_Q - R μ_P。换句话说，最优平移就是让旋转后的源点云质心与目标点云质心重合。', en: 'This decomposition is extremely important. The first term n||t\'||² is non-negative and equals zero only when t\' = 0. Therefore, for any rotation R, the translation that minimizes the total error is t* = μ_Q - R μ_P. In other words, the optimal translation makes the centroid of the rotated source point cloud coincide with the centroid of the target point cloud.' },

  { type: 'callout', style: 'success', title: '质心技巧的直观理解', enTitle: 'Intuition Behind the Centroid Trick', zh: '想象两个点云各自聚集在一个质心周围。如果先让这两个质心重合，那么剩下的任务就只是"旋转"——你只需要旋转源点云，使每个点尽可能靠近目标点云中对应的点。这就是为什么质心技巧如此强大：它将一个六自由度的优化问题（三个旋转自由度 + 三个平移自由度）分解为一个三自由度的旋转问题，和一个直接由公式给出的平移。', en: 'Imagine two point clouds each clustered around their centroid. If we first make these centroids coincide, the remaining task is purely "rotation" — you only need to rotate the source cloud so that each point lands as close as possible to its corresponding target point. This is why the centroid trick is so powerful: it decomposes a six-degree-of-freedom optimization problem (three rotation + three translation) into a three-degree-of-freedom rotation problem plus a translation given directly by a formula.' },

  { type: 'paragraph', zh: '将最优平移 t* 代入原误差函数，我们得到仅与旋转有关的简化问题：', en: 'Substituting the optimal translation t* back into the original error function, we obtain the simplified problem that involves only the rotation:' },

  { type: 'formula', latex: 'E(R) = \\sum_{i=1}^{n} \\lVert R p_i\' - q_i\' \\rVert^2' },

  { type: 'paragraph', zh: '接下来我们专注于求解这个"纯旋转"问题。注意 p_i′ 和 q_i′ 都是去质心后的坐标。', en: 'In the following sections, we focus on solving this "pure rotation" problem. Note that p_i\' and q_i\' are the centered coordinates.' },

  { type: 'space' },

  // =========================================================================
  // 3. Expanding the Objective
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-第二步-展开目标函数', zh: '第二步：展开目标函数', en: 'Step 2: Expanding the Objective' },

  { type: 'paragraph', zh: '我们接下来展开仅含旋转的误差函数，看看它在结构上有什么特点：', en: 'Let us now expand the rotation-only error function to examine its structure:' },

  { type: 'formula', latex: 'E(R) = \\sum_{i=1}^{n} \\lVert R p_i\' - q_i\' \\rVert^2 = \\sum_{i=1}^{n} \\left( \\lVert R p_i\' \\rVert^2 + \\lVert q_i\' \\rVert^2 - 2 (R p_i\') \\cdot q_i\' \\right)' },

  { type: 'paragraph', zh: '由于旋转矩阵保持向量长度不变（||R p_i′|| = ||p_i′||），第一项 Σ||p_i′||² 和第二项 Σ||q_i′||² 都与 R 无关！因此，最小化 E(R) 等价于最大化第三项：', en: 'Since a rotation matrix preserves vector lengths (||R p_i\'|| = ||p_i\'||), the first term Σ||p_i\'||² and the second term Σ||q_i\'||² are both independent of R! Therefore, minimizing E(R) is equivalent to maximizing the third term:' },

  { type: 'formula', latex: '\\max_{R} \\sum_{i=1}^{n} (R p_i\') \\cdot q_i\' ' },

  { type: 'paragraph', zh: '这个最大化问题可以写成更紧凑的矩阵形式。定义协方差矩阵 H：', en: 'This maximization problem can be written in a more compact matrix form. Define the covariance matrix H:' },

  { type: 'formula', latex: 'H = \\sum_{i=1}^{n} p_i\' (q_i\')^T = \\sum_{i=1}^{n} p_i\' {q_i\'}^T' },

  { type: 'paragraph', zh: 'H 是一个 3×3 矩阵，其元素是去质心源点和目标点对应坐标分量的乘积之和。利用迹的性质，可以证明：', en: 'H is a 3×3 matrix whose elements are the sums of products of corresponding coordinate components of the centered source and target points. Using properties of the trace, we can show:' },

  { type: 'formula', latex: '\\sum_{i=1}^{n} (R p_i\') \\cdot q_i\' = \\operatorname{tr}(R^T H)' },

  { type: 'paragraph', zh: '因此，原问题完全等价于：找到一个旋转矩阵 R，使得 trace(R^T H) 最大化。这个形式优雅简洁——它将一个几何问题转化为一个线性代数问题。H 矩阵编码了两个点云之间的所有相关结构信息。', en: 'Therefore, the original problem is completely equivalent to: find a rotation matrix R that maximizes trace(R^T H). This formulation is elegant and concise — it transforms a geometric problem into a linear algebra problem. The H matrix encodes all the correlation structure between the two point clouds.' },

  { type: 'definition', term: '协方差矩阵 H', enTerm: 'Covariance Matrix H', zh: '3×3 矩阵，定义为去质心源点与目标点外积之和：H = Σ p_i′ (q_i′)^T。它捕捉了两个点云之间的交叉协方差信息，是求解最优旋转的关键。', en: 'A 3×3 matrix defined as the sum of outer products of centered source and target points: H = Σ p_i\' (q_i\')^T. It captures the cross-covariance information between the two point clouds and is the key to solving for the optimal rotation.' },

  { type: 'space' },

  // =========================================================================
  // 4. SVD Solution
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-第三步-svd-解法-从-h-到最优旋转', zh: '第三步：SVD 解法——从 H 到最优旋转', en: 'Step 3: The SVD Solution — From H to the Optimal Rotation' },

  { type: 'paragraph', zh: '现在，我们来到了本章最重要的部分——如何使用奇异值分解 (SVD) 从协方差矩阵 H 中提取最优旋转矩阵 R*。', en: 'Now we arrive at the most important part of this chapter — how to use the Singular Value Decomposition (SVD) to extract the optimal rotation matrix R* from the covariance matrix H.' },

  { type: 'heading', level: 3, zh: 'SVD 分解', en: 'SVD Decomposition' },

  { type: 'paragraph', zh: '对 H 进行奇异值分解：', en: 'Perform the singular value decomposition of H:' },

  { type: 'formula', latex: 'H = U \\Sigma V^T' },

  { type: 'paragraph', zh: '其中 U 和 V 是 3×3 正交矩阵（分别称为左奇异向量矩阵和右奇异向量矩阵），Σ = diag(σ₁, σ₂, σ₃) 是对角矩阵，对角线上的元素是 H 的奇异值，满足 σ₁ ≥ σ₂ ≥ σ₃ ≥ 0。奇异值分解将一个矩阵分解为三个基本变换的复合：旋转（或反射）、各向异性缩放、再旋转（或反射）。', en: 'where U and V are 3×3 orthogonal matrices (called the left and right singular vector matrices, respectively), and Σ = diag(σ₁, σ₂, σ₃) is a diagonal matrix whose elements are the singular values of H, satisfying σ₁ ≥ σ₂ ≥ σ₃ ≥ 0. The singular value decomposition decomposes a matrix into a composition of three elementary transformations: a rotation (or reflection), an anisotropic scaling, and another rotation (or reflection).' },

  { type: 'heading', level: 3, zh: '最优旋转的推导', en: 'Deriving the Optimal Rotation' },

  { type: 'paragraph', zh: '利用 SVD，我们可以巧妙地将最大化 trace(R^T H) 的问题转化为一个可以解析求解的形式。代入 H 的 SVD 分解：', en: 'Using SVD, we can cleverly transform the problem of maximizing trace(R^T H) into a form that can be solved analytically. Substituting the SVD of H:' },

  { type: 'formula', latex: '\\operatorname{tr}(R^T H) = \\operatorname{tr}(R^T U \\Sigma V^T) = \\operatorname{tr}(\\Sigma V^T R U)' },

  { type: 'paragraph', zh: '令 Z = V^T R U，则 Z 也是正交矩阵（因为它是三个正交矩阵的乘积）。迹的表达式变为：', en: 'Let Z = V^T R U, which is also an orthogonal matrix (since it is the product of three orthogonal matrices). The trace expression becomes:' },

  { type: 'formula', latex: '\\operatorname{tr}(\\Sigma Z) = \\sigma_1 z_{11} + \\sigma_2 z_{22} + \\sigma_3 z_{33}' },

  { type: 'paragraph', zh: '由于 Z 是正交矩阵，其每一列的模为 1，因此 |z_ii| ≤ 1。又由于奇异值 σ_i ≥ 0，迹的最大值在 z_{11} = z_{22} = z_{33} = 1 时取得，即 Z = I。这意味着：', en: 'Since Z is orthogonal, each column has unit norm, so |z_ii| ≤ 1. And since the singular values σ_i ≥ 0, the trace is maximized when z_{11} = z_{22} = z_{33} = 1, i.e., Z = I. This means:' },

  { type: 'formula', latex: 'V^T R U = I \\quad\\Rightarrow\\quad R^{*} = V U^T' },

  { type: 'paragraph', zh: '这就是 ICP 中基于 SVD 的最优旋转公式！简洁而优雅：只需要计算 H 的 SVD 分解，然后 R* = V U^T。整个推导过程只需要基本的线性代数知识。', en: 'This is the SVD-based optimal rotation formula for ICP! Concise and elegant: simply compute the SVD of H, and R* = V U^T. The entire derivation requires only basic linear algebra knowledge.' },

  { type: 'heading', level: 3, zh: '反射情况的处理', en: 'Handling the Reflection Case' },

  { type: 'paragraph', zh: '有一个细节需要注意：R* = V U^T 的行列式可能为 -1，这意味着结果是一个反射（improper rotation）而非纯旋转。当 det(V U^T) = -1 时，我们得到的不是一个合法的旋转矩阵（ICP 要求 det(R) = 1）。', en: 'There is one detail to be aware of: the determinant of R* = V U^T could be -1, meaning the result is a reflection (improper rotation) rather than a pure rotation. When det(V U^T) = -1, the result is not a valid rotation matrix (ICP requires det(R) = 1).' },

  { type: 'paragraph', zh: '这个问题在点云数据共面或存在噪声时可能出现。解决方案是：当 det(V U^T) = -1 时，将 V 的最后一列（对应最小奇异值的列）乘以 -1，然后重新计算 R = V′ U^T，其中 V′ 是修改后的 V。这个修正保证了 det(R) = 1，同时使 trace(R^T H) 尽可能大。', en: 'This problem can occur when the point cloud data is coplanar or in the presence of noise. The solution is: when det(V U^T) = -1, multiply the last column of V (the one corresponding to the smallest singular value) by -1, then recompute R = V\' U^T, where V\' is the modified V. This correction guarantees det(R) = 1 while keeping trace(R^T H) as large as possible.' },

  { type: 'formula', latex: 'R^{*} = \\begin{cases} V U^T & \\text{if } \\det(V U^T) = +1 \\\\ V \\operatorname{diag}(1, 1, -1) U^T & \\text{if } \\det(V U^T) = -1 \\end{cases}' },

  { type: 'code-block', language: 'text', code: `function solveRotationWithSVD(H):
  // H is the 3x3 cross-covariance matrix
  U, Sigma, Vt = svd(H)      // H = U * Sigma * V^T
  R = Vt.T * U.T             // R = V * U^T

  if determinant(R) < 0:
    // Reflection case: flip the last column of V
    V[:, 2] = -V[:, 2]
    R = V * U^T

  return R` },

  { type: 'space' },

  // =========================================================================
  // 5. Quaternion Solution
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-第四步-四元数解法-besl-mckay-的经典方法', zh: '第四步：四元数解法——Besl & McKay 的经典方法', en: 'Step 4: The Quaternion Solution — Besl & McKay\'s Classic Approach' },

  { type: 'paragraph', zh: '在 1992 年的原始 ICP 论文中，Besl 和 McKay 使用了四元数方法而非 SVD 来求解最优旋转。这主要是历史原因——1992 年时，SVD 的理论虽然已经成熟，但在工程实践中的普及程度远不如今天。四元数方法在此背景下提供了一种计算上可行的替代方案。', en: 'In the original 1992 ICP paper, Besl and McKay used the quaternion method rather than SVD to solve for the optimal rotation. This was primarily for historical reasons — although SVD theory was mature by 1992, it was far less accessible in engineering practice than it is today. The quaternion method provided a computationally viable alternative in this context.' },

  { type: 'paragraph', zh: '四元数方法的核心思想是：将 3×3 协方差矩阵 H 的信息编码到一个 4×4 的对称矩阵 Q(H) 中，然后最优旋转对应的四元数是 Q(H) 的最大特征值对应的特征向量。让我们一步一步地推导。', en: 'The core idea of the quaternion method is: encode the information of the 3×3 covariance matrix H into a 4×4 symmetric matrix Q(H), and then the quaternion corresponding to the optimal rotation is the eigenvector associated with the largest eigenvalue of Q(H). Let us derive this step by step.' },

  { type: 'heading', level: 3, zh: '从 H 到 Q(H)', en: 'From H to Q(H)' },

  { type: 'paragraph', zh: '回忆一个单位四元数 q = (q₀, q₁, q₂, q₃) 对应的旋转矩阵是 q 的二次函数。将目标函数 Σ R p_i′ · q_i′ 用四元数表示，可以证明它等于 q^T Q(H) q，其中 Q(H) 是一个 4×4 对称矩阵。Q(H) 的具体构造如下：', en: 'Recall that the rotation matrix corresponding to a unit quaternion q = (q₀, q₁, q₂, q₃) is a quadratic function of q. Expressing the objective Σ R p_i\' · q_i\' in terms of quaternions, it can be shown to equal q^T Q(H) q, where Q(H) is a 4×4 symmetric matrix. The construction of Q(H) is as follows:' },

  { type: 'formula', latex: 'Q(H) = \\begin{bmatrix} \\operatorname{tr}(H) & h_{23}-h_{32} & h_{31}-h_{13} & h_{12}-h_{21} \\ h_{23}-h_{32} & 2h_{11}-\\operatorname{tr}(H) & h_{12}+h_{21} & h_{13}+h_{31} \\ h_{31}-h_{13} & h_{12}+h_{21} & 2h_{22}-\\operatorname{tr}(H) & h_{23}+h_{32} \\ h_{12}-h_{21} & h_{13}+h_{31} & h_{23}+h_{32} & 2h_{33}-\\operatorname{tr}(H) \\end{bmatrix}' },

  { type: 'paragraph', zh: '其中 h_{ij} 是协方差矩阵 H 的第 i 行第 j 列元素，tr(H) = h₁₁ + h₂₂ + h₃₃ 是 H 的迹。这个看起来复杂的矩阵实际上有着清晰的结构：它由 H 的对称部分和反对称部分共同构造而成。', en: 'where h_{ij} is the element of the covariance matrix H at row i and column j, and tr(H) = h₁₁ + h₂₂ + h₃₃ is the trace of H. This seemingly complex matrix actually has a clear structure: it is constructed from both the symmetric and anti-symmetric parts of H.' },

  { type: 'heading', level: 3, zh: '瑞利商最大化', en: 'Rayleigh Quotient Maximization' },

  { type: 'paragraph', zh: '现在我们的优化问题变为：找到单位四元数 q（满足 ||q|| = 1），最大化 q^T Q(H) q。', en: 'Our optimization problem now becomes: find a unit quaternion q (satisfying ||q|| = 1) that maximizes q^T Q(H) q.' },

  { type: 'formula', latex: 'q^{*} = \\arg\\max_{\\lVert q \\rVert=1} q^T Q(H) q' },

  { type: 'paragraph', zh: '这是一个经典的特征值问题。根据瑞利商 (Rayleigh quotient) 的性质，对称矩阵 Q(H) 的最大特征值 λ_max 给出了这个二次型的最大值，而对应的单位特征向量就是最优四元数 q*。换句话说，我们只需要求解 Q(H) 的特征值分解，找到最大特征值对应的特征向量即可。', en: 'This is a classic eigenvalue problem. By the properties of the Rayleigh quotient, the largest eigenvalue λ_max of the symmetric matrix Q(H) gives the maximum value of this quadratic form, and the corresponding unit eigenvector is the optimal quaternion q*. In other words, we simply need to compute the eigenvalue decomposition of Q(H) and find the eigenvector corresponding to the largest eigenvalue.' },

  { type: 'formula', latex: 'Q(H) q^{*} = \\lambda_{\\max} q^{*}' },

  { type: 'paragraph', zh: '在实际计算中，由于 Q(H) 是 4×4 的对称矩阵，它的特征值和特征向量可以用解析公式（如求解四次特征多项式）或数值方法（如幂迭代法）高效地计算出来。与 SVD 方法相比，四元数方法避免了 3×3 矩阵的 SVD 分解，转而求解一个 4×4 对称矩阵的特征值问题——这两种方法在计算复杂度上相差不大。', en: 'In practice, since Q(H) is a 4×4 symmetric matrix, its eigenvalues and eigenvectors can be computed efficiently using analytical formulas (such as solving the quartic characteristic polynomial) or numerical methods (such as power iteration). Compared to the SVD method, the quaternion method avoids the 3×3 SVD decomposition and instead solves a 4×4 symmetric eigenvalue problem — the two approaches have similar computational complexity.' },

  { type: 'definition', term: '瑞利商 (Rayleigh Quotient)', enTerm: 'Rayleigh Quotient', zh: '对于对称矩阵 A 和非零向量 x，瑞利商定义为 (x^T A x) / (x^T x)。当 x 为单位向量时，瑞利商的值在 A 的最小和最大特征值之间。在 ICP 的背景下，瑞利商的最大值给出了最优的配准质量。', en: 'For a symmetric matrix A and non-zero vector x, the Rayleigh quotient is defined as (x^T A x) / (x^T x). When x is a unit vector, the Rayleigh quotient lies between the smallest and largest eigenvalues of A. In the context of ICP, the maximum Rayleigh quotient gives the optimal registration quality.' },

  { type: 'space' },

  // =========================================================================
  // 6. SVD vs Quaternion
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-svd-与四元数-两种方法对比', zh: 'SVD 与四元数：两种方法对比', en: 'SVD vs Quaternion: Comparing the Two Methods' },

  { type: 'paragraph', zh: 'SVD 和四元数方法都能精确求解同样的最优旋转问题。从数学上讲，它们是等价的——给定相同的协方差矩阵 H，两种方法会输出完全相同的旋转矩阵（在数值精度范围内）。但它们在数值稳定性、历史意义和实现便利性等方面有所不同。', en: 'Both SVD and quaternion methods solve the same optimal rotation problem exactly. Mathematically, they are equivalent — given the same covariance matrix H, both methods output exactly the same rotation matrix (within numerical precision). However, they differ in numerical stability, historical significance, and implementation convenience.' },

  { type: 'table', headers: ['特性', 'SVD 方法', '四元数方法'],
    enHeaders: ['Property', 'SVD Method', 'Quaternion Method'],
    rows: [
      [{ zh: '核心运算', en: 'Core Operation' }, { zh: '3×3 矩阵的 SVD', en: '3×3 SVD' }, { zh: '4×4 对称矩阵的特征分解', en: '4×4 symmetric eigendecomposition' }],
      [{ zh: '数值稳定性', en: 'Numerical Stability' }, { zh: '很高（经过充分验证）', en: 'Very high (well-established)' }, { zh: '高（但构造 Q 矩阵可能引入额外误差）', en: 'High (Q matrix construction adds small error)' }],
      [{ zh: '反射处理', en: 'Reflection Handling' }, { zh: '显式的行列式检查', en: 'Explicit determinant check' }, { zh: '自动避免反射（四元数仅表示纯旋转）', en: 'Automatic (quaternions only represent pure rotations)' }],
      [{ zh: '历史地位', en: 'Historical Role' }, { zh: '现代实现的标准方法', en: 'Standard in modern implementations' }, { zh: 'ICP 原始论文中使用的方法', en: 'Used in the original ICP paper' }],
      [{ zh: '实现复杂度', en: 'Implementation Complexity' }, { zh: '中等（需 SVD 库）', en: 'Moderate (needs SVD library)' }, { zh: '较高（需构造 Q 矩阵和特征分解）', en: 'Higher (need Q matrix and eigendecomposition)' }],
    ]
  },

  { type: 'paragraph', zh: '在实践中，现代 ICP 实现（如 PCL 和 Open3D）默认使用 SVD 方法。主要原因是：SVD 的数值稳定性更好，对病态数据的鲁棒性更强，且现代线性代数库（Eigen、NumPy、MATLAB）都提供了高度优化的 SVD 实现。四元数方法虽然在 1992 年具有历史性的贡献，但在今天已不再是首选。', en: 'In practice, modern ICP implementations (such as PCL and Open3D) use the SVD method by default. The main reasons are: SVD has better numerical stability, is more robust to ill-conditioned data, and modern linear algebra libraries (Eigen, NumPy, MATLAB) all provide highly optimized SVD implementations. While the quaternion method made a historic contribution in 1992, it is no longer the preferred approach today.' },

  { type: 'paragraph', zh: '不过，理解四元数方法仍然有重要的教育价值：(1) 它展示了同一个优化问题可以从不同的数学角度来理解和求解；(2) 它揭示了四元数与旋转矩阵之间的深刻联系；(3) 在某些特定的硬件平台或应用场景中（如嵌入式系统），构造 4×4 矩阵并求解其特征值可能比调用通用 SVD 更高效。', en: 'However, understanding the quaternion method still has important educational value: (1) it demonstrates that the same optimization problem can be understood and solved from different mathematical perspectives; (2) it reveals the deep connection between quaternions and rotation matrices; (3) on certain hardware platforms or in specific application scenarios (such as embedded systems), constructing a 4×4 matrix and solving for its eigenvalues may be more efficient than calling a general-purpose SVD routine.' },

  { type: 'space' },

  // =========================================================================
  // 8. Exercises
  // =========================================================================
  { type: 'space' },
  { type: 'heading', level: 2, id: 'sec-练习', zh: '练习', en: 'Exercises' },

  { type: 'exercise', id: 'ch4-ex1',
    question: '给定三个匹配点对：p₁=(1,0,0), q₁=(0,1,0)；p₂=(0,1,0), q₂=(-1,0,0)；p₃=(0,0,1), q₃=(0,0,1)。(a) 计算质心 μ_P 和 μ_Q；(b) 计算去质心坐标 p_i′ 和 q_i′；(c) 计算协方差矩阵 H = Σ p_i′ (q_i′)^T。注意观察 H 的结构与已知旋转之间的关系。',
    enQuestion: 'Given three matched point pairs: p₁=(1,0,0), q₁=(0,1,0); p₂=(0,1,0), q₂=(-1,0,0); p₃=(0,0,1), q₃=(0,0,1). (a) Compute the centroids μ_P and μ_Q; (b) Compute the centered coordinates p_i\' and q_i\'; (c) Compute the covariance matrix H = Σ p_i\' (q_i\')^T. Observe the relationship between the structure of H and the known rotation.',
    hint: '首先注意 p₁→q₁ 对应绕 Z 轴旋转 90°。计算质心时注意三点的平均值。在计算去质心坐标后，观察 p_i′ 和 q_i′ 是否仍然保持旋转关系。',
    enHint: 'First note that p₁→q₁ corresponds to a 90° rotation around the Z axis. When computing centroids, find the average of the three points. After computing centered coordinates, observe whether p_i\' and q_i\' still maintain the rotation relationship.',
    answer: '(a) μ_P = (1/3, 1/3, 1/3), μ_Q = (-1/3, 1/3, 1/3)。(b) p₁\' = (2/3, -1/3, -1/3), q₁\' = (1/3, 2/3, -1/3); p₂\' = (-1/3, 2/3, -1/3), q₂\' = (-2/3, -1/3, -1/3); p₃\' = (-1/3, -1/3, 2/3), q₃\' = (1/3, -1/3, 2/3)。(c) H = [[0, 1, 0], [-1, 0, 0], [0, 0, 0]]。这正是绕 Z 轴旋转 90° 的旋转矩阵的反对称形式。对 H 做 SVD 应得到 R* = [[0,1,0],[-1,0,0],[0,0,1]]。',
    enAnswer: '(a) μ_P = (1/3, 1/3, 1/3), μ_Q = (-1/3, 1/3, 1/3). (b) p₁\' = (2/3, -1/3, -1/3), q₁\' = (1/3, 2/3, -1/3); p₂\' = (-1/3, 2/3, -1/3), q₂\' = (-2/3, -1/3, -1/3); p₃\' = (-1/3, -1/3, 2/3), q₃\' = (1/3, -1/3, 2/3). (c) H = [[0, 1, 0], [-1, 0, 0], [0, 0, 0]]. This is precisely the anti-symmetric form of a 90° Z-axis rotation. Computing the SVD of H should yield R* = [[0,1,0],[-1,0,0],[0,0,1]].' },

  { type: 'exercise', id: 'ch4-ex2',
    question: '给定 H = U Σ V^T，解释以下推理步骤：(a) 为什么最大化 trace(R^T H) 等价于最小化原始误差函数？(b) 为什么代入 H 的 SVD 分解后，trace(R^T H) = trace(Σ V^T R U)？(c) 为什么最优解是 R* = V U^T？(d) 当 det(V U^T) = -1 时应该如何处理？',
    enQuestion: 'Given H = U Σ V^T, explain the following reasoning steps: (a) Why is maximizing trace(R^T H) equivalent to minimizing the original error function? (b) After substituting the SVD of H, why is trace(R^T H) = trace(Σ V^T R U)? (c) Why is the optimal solution R* = V U^T? (d) How should the case det(V U^T) = -1 be handled?',
    hint: '(a) 回顾误差展开式中的常数项；(b) 利用迹的循环性质；(c) 考虑 Z = V^T R U 是正交矩阵，其对角元素有界；(d) 修改 V 的最后一列符号。',
    enHint: '(a) Review the constant terms in the error expansion; (b) Use the cyclic property of the trace; (c) Consider that Z = V^T R U is orthogonal, so its diagonal elements are bounded; (d) Flip the sign of the last column of V.',
    answer: '(a) 原始误差 E(R) = Σ||p_i\'||² + Σ||q_i\'||² - 2 trace(R^T H)，前两项与 R 无关，所以最小化 E 等价于最大化 trace(R^T H)。(b) 代入 H=U Σ V^T：trace(R^T U Σ V^T) = trace(Σ V^T R U)，利用了迹的循环性质 tr(ABC) = tr(BCA)。(c) 令 Z = V^T R U，Z 为正交矩阵，其对角元素 |z_ii| ≤ 1。trace(Σ Z) = Σ σ_i z_ii ≤ Σ σ_i，当且仅当 Z=I 时取等号，此时 R = V U^T。(d) 当 det(V U^T) = -1 时，R 是反射。将 V 的第三列乘以 -1 得到 V′，则 R = V′ U^T 保证 det(R)=1。',
    enAnswer: '(a) The original error E(R) = Σ||p_i\'||² + Σ||q_i\'||² - 2 trace(R^T H). The first two terms are independent of R, so minimizing E is equivalent to maximizing trace(R^T H). (b) Substituting H=U Σ V^T: trace(R^T U Σ V^T) = trace(Σ V^T R U), using the cyclic property tr(ABC) = tr(BCA). (c) Let Z = V^T R U. Z is orthogonal, so its diagonal elements satisfy |z_ii| ≤ 1. Then trace(Σ Z) = Σ σ_i z_ii ≤ Σ σ_i, with equality iff Z=I, giving R = V U^T. (d) When det(V U^T) = -1, R is a reflection. Multiply the third column of V by -1 to obtain V\', then R = V\' U^T guarantees det(R)=1.' },

  { type: 'exercise', id: 'ch4-ex3',
    question: '假设在 ICP 的一次迭代中，去质心后的匹配点对如下：p₁\'=(1,0,0), q₁\'=(0.9,0.1,0)；p₂\'=(0,1,0), q₂\'=(-0.1,0.95,0)；p₃\'=(0,0,1), q₃\'=(0,0.1,0.98)。请写出协方差矩阵 H 的近似形式，并判断最优旋转大致是什么方向？',
    enQuestion: 'Suppose in one ICP iteration, the centered matched point pairs are: p₁\'=(1,0,0), q₁\'=(0.9,0.1,0); p₂\'=(0,1,0), q₂\'=(-0.1,0.95,0); p₃\'=(0,0,1), q₃\'=(0,0.1,0.98). Write the approximate form of the covariance matrix H and determine the approximate direction of the optimal rotation.',
    hint: '计算每个 p_i\' (q_i\')^T 的外积并求和，注意观察非对角线元素的大小和符号。',
    enHint: 'Compute the outer product p_i\' (q_i\')^T for each pair and sum them, paying attention to the magnitudes and signs of the off-diagonal elements.',
    answer: 'H ≈ [[0.9, 0.1, 0], [-0.1, 0.95, 0], [0, 0.1, 0.98]]。H 接近单位矩阵但有一个小的反对称分量，非对角线元素 h₁₂≈0.1, h₂₁≈-0.1 暗示绕 Z 轴有一个小角度旋转。实际上如果 H=I，最优旋转是 R=I（没有旋转）。这里的反对称分量表示需要绕 Z 轴微调一个很小的角度（约 -0.1 弧度 ≈ -5.7°）。',
    enAnswer: 'H ≈ [[0.9, 0.1, 0], [-0.1, 0.95, 0], [0, 0.1, 0.98]]. H is close to the identity matrix but has a small anti-symmetric component. The off-diagonal elements h₁₂≈0.1, h₂₁≈-0.1 suggest a small rotation around the Z axis. If H=I, the optimal rotation would be R=I (no rotation). The anti-symmetric component here indicates a small adjustment around the Z axis of about -0.1 radians (approximately -5.7°).' },


  // =========================================================================
  // 7. Interactive Visualization
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-交互式可视化-svd-的几何意义', zh: '交互式可视化：SVD 的几何意义', en: 'Interactive Visualization: The Geometry of SVD' },

  { type: 'paragraph', zh: '下面的 3D 场景展示了 SVD 分解的几何意义。一个单位球面上的点集在 H 矩阵的作用下被变换：首先由 V^T 旋转，然后由 Σ 各向异性缩放（沿坐标轴方向拉伸或压缩），最后由 U 旋转。通过这个可视化，你可以直观地理解 H = U Σ V^T 这个分解的每一步在三维空间中做了什么。', en: 'The 3D scene below demonstrates the geometric meaning of SVD decomposition. A set of points on a unit sphere is transformed by the H matrix: first rotated by V^T, then anisotropically scaled by Σ (stretched or compressed along the coordinate axes), and finally rotated by U. Through this visualization, you can intuitively understand what each step of the H = U Σ V^T decomposition does in 3D space.' },

  { type: 'canvas', id: 'ch4-visualizer', height: '480px' },

  { type: 'paragraph', zh: '紫色点表示原始球面上的点，经过 V^T 旋转后变为橙色，再经过 Σ 缩放后变为绿色，最后经过 U 旋转后变为蓝色（即 H 矩阵的完整作用结果）。奇异值 σ₁, σ₂, σ₃ 的大小决定了各方向上的缩放程度——如果某个奇异值为零，对应的维度会被完全压缩。这种几何视角帮助我们理解为什么 SVD 能从 H 中提取出最优旋转：R* = V U^T 恰好"抵消"了 V^T 和 U 的旋转效果。', en: 'Purple points represent the original points on the sphere, which become orange after the V^T rotation, then green after the Σ scaling, and finally blue after the U rotation (the complete effect of the H matrix). The magnitudes of the singular values σ₁, σ₂, σ₃ determine the degree of scaling in each direction — if a singular value is zero, the corresponding dimension is completely compressed. This geometric perspective helps us understand why SVD can extract the optimal rotation from H: R* = V U^T effectively "cancels out" the rotations of V^T and U.' },

];

const enBlocks = [
  { type: 'chapter-header', number: 'Chapter 4', enNumber: 'Chapter 4', title: 'SVD & Quaternion Derivation', enTitle: 'SVD & Quaternion Derivation', subtitle: 'A Mathematical Journey from the Covariance Matrix to the Optimal Rotation', enSubtitle: 'A Mathematical Journey from the Covariance Matrix to the Optimal Rotation' },

  // =========================================================================
  // 1. The Optimization Problem
  // =========================================================================

  { type: 'heading', level: 2, id: 'sec-优化问题重述', zh: '优化问题重述', en: 'The Optimization Problem Restated' },

  { type: 'toc', items: [
    { id: 'sec-第一步-质心技巧', zh: '第一步：质心技巧', en: 'Step 1: The Centroid Trick — Decoupling Rotation and Translation' },
    { id: 'sec-第二步-展开目标函数', zh: '第二步：展开目标函数', en: 'Step 2: Expanding the Objective' },
    { id: 'sec-第三步-svd-解法', zh: '第三步：SVD 解法', en: 'Step 3: The SVD Solution — From H to the Optimal Rotation' },
    { id: 'sec-第四步-四元数解法', zh: '第四步：四元数解法', en: 'Step 4: The Quaternion Solution' },
    { id: 'sec-svd-与四元数对比', zh: 'SVD 与四元数对比', en: 'SVD vs Quaternion: Comparing the Two Methods' },
    { id: 'sec-交互式可视化-svd-的几何意义', zh: '交互式可视化：SVD 的几何意义', en: 'Interactive Visualization: The Geometry of SVD' },
    { id: 'sec-练习', zh: '练习', en: 'Exercises' },
  ] },

  { type: 'paragraph', zh: '在第三章中我们学习了 ICP 的整体流程，本章深入其数学推导。', en: 'In Chapter 3, we learned the overall pipeline of the ICP algorithm. In the "minimization" step of each iteration, we are faced with a set of matched point pairs {(p_i, q_i)} and need to solve for the rotation R and translation t that minimize the error. This chapter dives deep into the mathematical derivation of this subproblem — the most important mathematical foundation of the ICP algorithm.' },

  { type: 'paragraph', zh: '给定 n 对匹配点 (p_i, q_i)，寻找 (R, t) 最小化误差函数。', en: 'Given n pairs of matched points (p_i, q_i), where p_i is from the source point cloud and q_i is its corresponding nearest neighbor in the target point cloud. We seek a rigid transformation (R, t) that minimizes the following error function:' },

  { type: 'formula', latex: 'E(R, t) = \\sum_{i=1}^{n} \\lVert (R p_i + t) - q_i \\rVert^2' },

  { type: 'paragraph', zh: 'R 必须满足 R^T R = I 且 det(R) = 1。', en: 'This error function has a clear geometric meaning: for each matched pair, we compute the squared Euclidean distance between the transformed source point and the target point, then sum over all matched pairs. Our goal is to find R and t that minimize this total error. Note that R must be a valid rotation matrix, satisfying R^T R = I and det(R) = 1.' },

  { type: 'callout', style: 'bordered', title: '关键假设', enTitle: 'Key Assumption', zh: '本章推导假设匹配对应关系已建立。', en: 'The derivation in this chapter assumes that the matching correspondences {(p_i, q_i)} have already been established — this is the output of the "matching" step in Chapter 3. In each ICP iteration, this "minimization" step receives a set of matched pairs and outputs the optimal transformation. Matching and minimization alternate until convergence.' },

  { type: 'space' },

  // =========================================================================
  // 2. The Centroid Trick
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-第一步-质心技巧', zh: '第一步：质心技巧', en: 'Step 1: The Centroid Trick — Decoupling Rotation and Translation' },

  { type: 'paragraph', zh: '质心技巧将旋转和平移解耦。', en: 'The first and most critical step in solving this optimization problem is to decouple the rotation and translation from their coupled state. This technique is called the "centroid trick" — it leverages a simple observation: if we subtract the centroid (mean) from all points, then the optimal translation can be directly computed from the difference of the centroids, while the rotation can be solved independently on the "centered" point sets.' },

  { type: 'paragraph', zh: '定义两个点云的质心：', en: 'Let us begin by defining the centroids (centers) of the two point clouds:' },

  { type: 'formula', latex: '\\mu_{P} = \\frac{1}{n} \\sum_{i=1}^{n} p_i, \\qquad \\mu_{Q} = \\frac{1}{n} \\sum_{i=1}^{n} q_i' },

  { type: 'paragraph', zh: '然后计算去质心坐标：', en: 'Now, subtract the centroid of each point cloud from its points to obtain centered coordinates:' },

  { type: 'formula', latex: 'p_i\' = p_i - \\mu_{P}, \\qquad q_i\' = q_i - \\mu_{Q}' },

  { type: 'paragraph', zh: '误差函数可以分解为平移相关项和旋转相关项两部分。', en: 'The error function can be decomposed into a translation-dependent term and a rotation-dependent term. After expansion and simplification (using the fact that centered coordinates sum to zero), we obtain:' },

  { type: 'formula', latex: 'E(R, t) = n \\lVert t - (\\mu_{Q} - R \\mu_{P}) \\rVert^2 + \\sum_{i=1}^{n} \\lVert R p_i\' - q_i\' \\rVert^2' },

  { type: 'paragraph', zh: '第一项在 t = μ_Q - R μ_P 时为零。所以对于任意 R，最优平移是：', en: 'The first term is zero when t = μ_Q - R μ_P. Therefore, for any R, the optimal translation is:' },

  { type: 'formula', latex: 't^{*} = \\mu_{Q} - R^{*} \\mu_{P}' },

  { type: 'callout', style: 'success', title: '质心技巧的直观理解', enTitle: 'Intuition Behind the Centroid Trick', zh: '让两个质心重合后，剩下的任务就只是旋转。', en: 'Imagine two point clouds each clustered around their centroid. If we first make these centroids coincide, the remaining task is purely "rotation" — you only need to rotate the source cloud so that each point lands as close as possible to its corresponding target point. This is why the centroid trick is so powerful: it decomposes a six-degree-of-freedom optimization problem (three rotation + three translation) into a three-degree-of-freedom rotation problem plus a translation given directly by a formula.' },

  { type: 'paragraph', zh: '代入最优平移后，我们得到纯旋转问题：', en: 'Substituting the optimal translation, we obtain the pure rotation problem:' },

  { type: 'formula', latex: 'E(R) = \\sum_{i=1}^{n} \\lVert R p_i\' - q_i\' \\rVert^2' },

  { type: 'space' },

  // =========================================================================
  // 3. Expanding the Objective
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-第二步-展开目标函数', zh: '第二步：展开目标函数', en: 'Step 2: Expanding the Objective' },

  { type: 'paragraph', zh: '展开纯旋转误差函数：', en: 'Let us now expand the rotation-only error function to examine its structure:' },

  { type: 'formula', latex: 'E(R) = \\sum_{i=1}^{n} \\lVert R p_i\' - q_i\' \\rVert^2 = \sum_{i=1}^{n} \left( \\lVert p_i\' \\rVert^2 + \\lVert q_i\' \\rVert^2 - 2 (R p_i\') \cdot q_i\' \right)' },

  { type: 'paragraph', zh: '由于旋转保持向量长度，前两项与 R 无关。所以最小化 E(R) 等价于最大化第三项。', en: 'Since rotation preserves vector lengths, the first two terms are independent of R. Thus minimizing E(R) is equivalent to maximizing the third term.' },

  { type: 'formula', latex: '\\max_{R} \\sum_{i=1}^{n} (R p_i\') \cdot q_i\' = \max_{R} \text{tr}(R^T H), \quad \text{where} \quad H = \sum_{i=1}^{n} p_i\' (q_i\')^T' },

  { type: 'paragraph', zh: 'H 是 3×3 协方差矩阵，编码了两个点云之间的相关性。', en: 'H is the 3×3 covariance matrix that encodes the correlation structure between the two centered point clouds.' },

  { type: 'definition', term: '协方差矩阵 H', enTerm: 'Covariance Matrix H', zh: 'H = Σ p_i\' (q_i\')^T，捕捉两个点云之间的交叉协方差信息。', en: 'A 3×3 matrix defined as H = Σ p_i\' (q_i\')^T. It captures the cross-covariance information between the two point clouds and is the key to solving for the optimal rotation.' },

  { type: 'space' },

  // =========================================================================
  // 4. SVD Solution
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-第三步-svd-解法', zh: '第三步：SVD 解法', en: 'Step 3: The SVD Solution — From H to the Optimal Rotation' },

  { type: 'paragraph', zh: '现在使用 SVD 从 H 中提取最优旋转。', en: 'Now we arrive at the most important part of this chapter — how to use the Singular Value Decomposition (SVD) to extract the optimal rotation matrix R* from the covariance matrix H.' },

  { type: 'heading', level: 3, zh: 'SVD 分解', en: 'SVD Decomposition' },

  { type: 'paragraph', zh: '对 H 进行 SVD 分解：H = U Σ V^T。', en: 'Perform the singular value decomposition of H:' },

  { type: 'formula', latex: 'H = U \\Sigma V^T' },

  { type: 'paragraph', zh: 'U 和 V 是正交矩阵，Σ 是对角矩阵包含奇异值 σ₁ ≥ σ₂ ≥ σ₃ ≥ 0。', en: 'where U and V are orthogonal matrices, and Σ = diag(σ₁, σ₂, σ₃) contains the singular values. The singular value decomposition decomposes a matrix into a composition of three elementary transformations: a rotation (or reflection), an anisotropic scaling, and another rotation (or reflection).' },

  { type: 'heading', level: 3, zh: '推导最优旋转', en: 'Deriving the Optimal Rotation' },

  { type: 'paragraph', zh: '代入 SVD 分解到最大化问题中：', en: 'Substituting the SVD into our maximization problem:' },

  { type: 'formula', latex: '\\operatorname{tr}(R^T H) = \\operatorname{tr}(R^T U \\Sigma V^T) = \\operatorname{tr}(\\Sigma V^T R U) = \\operatorname{tr}(\\Sigma Z)' },

  { type: 'paragraph', zh: '其中 Z = V^T R U 是正交矩阵。由于 Σ 是对角矩阵且 σ_i ≥ 0，而 Z 的正交性约束其对角元素 |z_ii| ≤ 1，迹的最大值在对角元素全为 1 时取得。', en: 'where Z = V^T R U is orthogonal. Since Σ is diagonal with σ_i ≥ 0 and the orthogonality of Z constrains its diagonal entries to |z_ii| ≤ 1, the trace is maximized when all diagonal entries equal 1.' },

  { type: 'formula', latex: 'V^T R U = I \\quad\\Rightarrow\\quad R^{*} = V U^T' },

  { type: 'paragraph', zh: '这就是基于 SVD 的最优旋转公式！', en: 'This is the SVD-based optimal rotation formula for ICP! Concise and elegant: simply compute the SVD of H, and R* = V U^T.' },

  { type: 'heading', level: 3, zh: '反射情况处理', en: 'Handling the Reflection Case' },

  { type: 'paragraph', zh: '当 det(V U^T) = -1 时，结果为反射而非纯旋转，需要修正。', en: 'There is one detail to be aware of: the determinant of R* = V U^T could be -1, meaning the result is a reflection (improper rotation) rather than a pure rotation. When det(V U^T) = -1, the result is not a valid rotation matrix (ICP requires det(R) = 1).' },

  { type: 'paragraph', zh: '修正方法：将 V 的最后一列乘以 -1，然后重新计算 R = V′ U^T。', en: 'The solution is: when det(V U^T) = -1, multiply the last column of V (the one corresponding to the smallest singular value) by -1, then recompute R = V\' U^T. This correction guarantees det(R) = 1 while keeping trace(R^T H) as large as possible.' },

  { type: 'formula', latex: 'R^{*} = \\begin{cases} V U^T & \\text{if } \\det(V U^T) = +1 \\\\ V \\operatorname{diag}(1, 1, -1) U^T & \\text{if } \\det(V U^T) = -1 \\end{cases}' },

  { type: 'code-block', language: 'text', code: `function solveRotationWithSVD(H):
  U, Sigma, Vt = svd(H)
  R = Vt.T * U.T

  if determinant(R) < 0:
    V[:, 2] = -V[:, 2]
    R = V * U^T

  return R` },

  { type: 'space' },

  // =========================================================================
  // 5. Quaternion Solution
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-第四步-四元数解法', zh: '第四步：四元数解法', en: 'Step 4: The Quaternion Solution — Besl & McKay\'s Classic Approach' },

  { type: 'paragraph', zh: 'Besl 和 McKay 在 1992 年的原始 ICP 论文中使用了四元数方法。', en: 'In the original 1992 ICP paper, Besl and McKay used the quaternion method rather than SVD to solve for the optimal rotation. This was primarily for historical reasons — although SVD theory was mature by 1992, it was far less accessible in engineering practice than it is today. The quaternion method provided a computationally viable alternative in this context.' },

  { type: 'paragraph', zh: '核心思想：将 H 的信息编码到 4×4 对称矩阵 Q(H) 中，最优四元数是 Q(H) 的最大特征值对应的特征向量。', en: 'The core idea of the quaternion method is: encode the information of the 3×3 covariance matrix H into a 4×4 symmetric matrix Q(H), and then the quaternion corresponding to the optimal rotation is the eigenvector associated with the largest eigenvalue of Q(H).' },

  { type: 'heading', level: 3, zh: '构造 Q(H)', en: 'Constructing Q(H)' },

  { type: 'paragraph', zh: '目标函数 Σ R p_i′ · q_i′ 可以用四元数表示为 q^T Q(H) q，其中 Q(H) 的构造基于 H 的元素：', en: 'The objective Σ R p_i\' · q_i\' can be expressed in terms of quaternions as q^T Q(H) q. The construction of Q(H) from the elements of H is as follows:' },

  { type: 'formula', latex: 'Q(H) = \\begin{bmatrix} \\operatorname{tr}(H) & h_{23}-h_{32} & h_{31}-h_{13} & h_{12}-h_{21} \\ h_{23}-h_{32} & 2h_{11}-\\operatorname{tr}(H) & h_{12}+h_{21} & h_{13}+h_{31} \\ h_{31}-h_{13} & h_{12}+h_{21} & 2h_{22}-\\operatorname{tr}(H) & h_{23}+h_{32} \\ h_{12}-h_{21} & h_{13}+h_{31} & h_{23}+h_{32} & 2h_{33}-\\operatorname{tr}(H) \\end{bmatrix}' },

  { type: 'heading', level: 3, zh: '瑞利商最大化', en: 'Rayleigh Quotient Maximization' },

  { type: 'paragraph', zh: '现在问题变为最大化 q^T Q(H) q，约束为 ||q|| = 1。', en: 'Our optimization problem now becomes: find a unit quaternion q (satisfying ||q|| = 1) that maximizes q^T Q(H) q.' },

  { type: 'formula', latex: 'q^{*} = \\arg\\max_{\\lVert q \\rVert=1} q^T Q(H) q' },

  { type: 'paragraph', zh: '根据瑞利商的性质，最大值是 Q(H) 的最大特征值 λ_max，最优四元数是其对应的特征向量。', en: 'By the properties of the Rayleigh quotient, the largest eigenvalue λ_max of the symmetric matrix Q(H) gives the maximum value of this quadratic form, and the corresponding unit eigenvector is the optimal quaternion q*.' },

  { type: 'formula', latex: 'Q(H) q^{*} = \\lambda_{\\max} q^{*}' },

  { type: 'paragraph', zh: '在实际计算中，由于 Q(H) 是 4×4 对称矩阵，其特征值可以用解析或数值方法高效计算。', en: 'In practice, since Q(H) is a 4×4 symmetric matrix, its eigenvalues and eigenvectors can be computed efficiently using analytical formulas (such as solving the quartic characteristic polynomial) or numerical methods (such as power iteration).' },

  { type: 'definition', term: '瑞利商 (Rayleigh Quotient)', enTerm: 'Rayleigh Quotient', zh: '对于对称矩阵 A 和非零向量 x，瑞利商定义为 (x^T A x) / (x^T x)。在 ICP 中，瑞利商的最大值给出了最优配准质量。', en: 'For a symmetric matrix A and non-zero vector x, the Rayleigh quotient is defined as (x^T A x) / (x^T x). In the context of ICP, the maximum Rayleigh quotient gives the optimal registration quality.' },

  { type: 'space' },

  // =========================================================================
  // 6. SVD vs Quaternion
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-svd-与四元数对比', zh: 'SVD 与四元数对比', en: 'SVD vs Quaternion: Comparing the Two Methods' },

  { type: 'paragraph', zh: '两种方法在数学上等价，但在数值稳定性和实现便捷性上有所不同。', en: 'Both SVD and quaternion methods solve the same optimal rotation problem exactly. Mathematically, they are equivalent — given the same covariance matrix H, both methods output exactly the same rotation matrix (within numerical precision). However, they differ in numerical stability, historical significance, and implementation convenience.' },

  { type: 'table', headers: ['特性', 'SVD 方法', '四元数方法'],
    enHeaders: ['Property', 'SVD Method', 'Quaternion Method'],
    rows: [
      [{ zh: '核心运算', en: 'Core Operation' }, { zh: '3×3 SVD', en: '3×3 SVD' }, { zh: '4×4 特征分解', en: '4×4 eigendecomposition' }],
      [{ zh: '数值稳定性', en: 'Numerical Stability' }, { zh: '很高', en: 'Very high' }, { zh: '高', en: 'High' }],
      [{ zh: '反射处理', en: 'Reflection Handling' }, { zh: '显式检查', en: 'Explicit check' }, { zh: '自动避免', en: 'Automatic' }],
      [{ zh: '历史地位', en: 'Historical Role' }, { zh: '现代标准', en: 'Modern standard' }, { zh: 'ICP 原始论文', en: 'Original ICP paper' }],
    ]
  },

  { type: 'paragraph', zh: '现代实现（PCL、Open3D）默认使用 SVD，因其数值稳定性和库支持更好。', en: 'In practice, modern ICP implementations (such as PCL and Open3D) use the SVD method by default. The main reasons are: SVD has better numerical stability, is more robust to ill-conditioned data, and modern linear algebra libraries (Eigen, NumPy, MATLAB) all provide highly optimized SVD implementations. While the quaternion method made a historic contribution in 1992, it is no longer the preferred approach today.' },

  { type: 'paragraph', zh: '但理解四元数方法仍有教育价值：它展示了从不同数学角度解决同一问题的方法。', en: 'However, understanding the quaternion method still has important educational value: (1) it demonstrates that the same optimization problem can be understood and solved from different mathematical perspectives; (2) it reveals the deep connection between quaternions and rotation matrices; (3) on certain hardware platforms or in specific application scenarios (such as embedded systems), constructing a 4×4 matrix and solving for its eigenvalues may be more efficient than calling a general-purpose SVD routine.' },

  { type: 'space' },

  // =========================================================================
  // 8. Exercises
  // =========================================================================
  { type: 'space' },
  { type: 'heading', level: 2, id: 'sec-练习', zh: '练习', en: 'Exercises' },

  { type: 'exercise', id: 'ch4-ex1',
    question: '计算给定三个匹配点对的协方差矩阵 H。',
    enQuestion: 'Given three matched point pairs: p₁=(1,0,0), q₁=(0,1,0); p₂=(0,1,0), q₂=(-1,0,0); p₃=(0,0,1), q₃=(0,0,1). (a) Compute the centroids μ_P and μ_Q; (b) Compute the centered coordinates p_i\' and q_i\'; (c) Compute the covariance matrix H = Σ p_i\' (q_i\')^T. Observe the relationship between the structure of H and the known rotation.',
    hint: '先求质心再计算去质心坐标。',
    enHint: 'First find centroids, then compute centered coordinates.',
    answer: 'H = [[0,1,0],[-1,0,0],[0,0,0]]，对应绕 Z 轴旋转 90°。',
    enAnswer: '(a) μ_P = (1/3, 1/3, 1/3), μ_Q = (-1/3, 1/3, 1/3). (b) Centered coordinates as computed. (c) H = [[0, 1, 0], [-1, 0, 0], [0, 0, 0]]. This is precisely the anti-symmetric form of a 90° Z-axis rotation. Computing the SVD of H should yield R* = [[0,1,0],[-1,0,0],[0,0,1]].' },

  { type: 'exercise', id: 'ch4-ex2',
    question: '解释 SVD 解法中的四个推理步骤：(a) 为什么最大化 trace(R^T H) 等价于最小化原始误差；(b) 为什么代入 SVD 后 trace(R^T H) = trace(Σ V^T R U)；(c) 最优解为什么是 R* = V U^T；(d) 如何处理反射情况。',
    enQuestion: 'Explain the four reasoning steps in the SVD solution: (a) Why is maximizing trace(R^T H) equivalent to minimizing the original error? (b) After substituting the SVD, why is trace(R^T H) = trace(Σ V^T R U)? (c) Why is the optimal solution R* = V U^T? (d) How should the reflection case be handled?',
    hint: '利用迹的循环性质和正交矩阵对角元素的有界性。',
    enHint: 'Use the cyclic property of the trace and the boundedness of orthogonal matrix diagonal elements.',
    answer: '(a) 前两项与 R 无关。(b) 迹的循环性质 tr(ABC) = tr(BCA)。(c) Z=V^T R U 是正交矩阵，|z_ii|≤1，trace(ΣZ)=Σσ_i z_ii ≤ Σσ_i，等号在 Z=I 时成立。(d) 将 V 的第三列乘以 -1。',
    enAnswer: '(a) The first two terms of the expanded error are independent of R. (b) Using trace cyclic property tr(R^T U Σ V^T) = tr(Σ V^T R U). (c) Z = V^T R U is orthogonal, so |z_ii| ≤ 1. Then trace(Σ Z) = Σ σ_i z_ii ≤ Σ σ_i, with equality iff Z=I, giving R = V U^T. (d) Multiply the third column of V by -1 to ensure det(R)=1.' },

  { type: 'exercise', id: 'ch4-ex3',
    question: '给定去质心匹配点对如下，写出协方差矩阵 H 并判断最优旋转方向。',
    enQuestion: 'Given centered matched pairs p₁\'=(1,0,0), q₁\'=(0.9,0.1,0); p₂\'=(0,1,0), q₂\'=(-0.1,0.95,0); p₃\'=(0,0,1), q₃\'=(0,0.1,0.98), write the covariance matrix H and determine the approximate optimal rotation.',
    hint: '外积求和得到 H。',
    enHint: 'Sum outer products to obtain H.',
    answer: 'H ≈ [[0.9,0.1,0],[-0.1,0.95,0],[0,0.1,0.98]]。反对称分量表示绕 Z 轴约 -5.7° 的旋转。',
    enAnswer: 'H ≈ [[0.9, 0.1, 0], [-0.1, 0.95, 0], [0, 0.1, 0.98]]. The anti-symmetric component indicates a small rotation around the Z axis of about -0.1 radians (approximately -5.7°).' },


  // =========================================================================
  // 7. Interactive Visualization
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-交互式可视化-svd-的几何意义', zh: '交互式可视化：SVD 的几何意义', en: 'Interactive Visualization: The Geometry of SVD' },

  { type: 'paragraph', zh: '下面的 3D 场景展示了 SVD 分解的几何意义：一个球面被 V^T 旋转、被 Σ 缩放、被 U 旋转。', en: 'The 3D scene below demonstrates the geometric meaning of SVD decomposition. A set of points on a unit sphere is transformed by the H matrix: first rotated by V^T, then anisotropically scaled by Σ (stretched or compressed along the coordinate axes), and finally rotated by U. Through this visualization, you can intuitively understand what each step of the H = U Σ V^T decomposition does in 3D space.' },

  { type: 'canvas', id: 'ch4-visualizer', height: '480px' },

  { type: 'paragraph', zh: '紫色→橙色→绿色→蓝色，代表 H 的完整作用。R* = V U^T 恰好抵消 V^T 和 U 的旋转效果。', en: 'Purple points represent the original points on the sphere, which become orange after the V^T rotation, then green after the Σ scaling, and finally blue after the U rotation (the complete effect of the H matrix). The magnitudes of the singular values σ₁, σ₂, σ₃ determine the degree of scaling in each direction. This geometric perspective helps us understand why SVD can extract the optimal rotation from H: R* = V U^T effectively "cancels out" the rotations of V^T and U.' },

];

export const html = `
<div lang="zh" class="lang-content">${buildContent(zhBlocks, 'zh')}
</div>
<div lang="en" class="lang-content" style="display:none">${buildContent(enBlocks, 'en')}
</div>
<div class="control-panel">
  <button onclick="window._svdPrev()" data-i18n="btn-prev">◀ 上一步</button>
  <span>SVD Step: <strong id="ch4-step">1</strong>/4</span>
  <button onclick="window._svdNext()" data-i18n="btn-next">下一步 ▶</button>
</div>
<pre id="ch4-matrix-display" style="font-family:monospace;font-size:12px;color:var(--text-secondary);margin-top:8px;"></pre>
`;

let ch4Viz = null;
let ch4StepState = 1;
let ch4Stages = [];
let ch4U = null;
let ch4Sigma = null;
let ch4Vt = null;
const CH4_COLORS = [0x9b59b6, 0xe67e22, 0x2ecc71, 0x3498db];

export function init() {
  if (ch4Viz) { ch4Viz.dispose(); ch4Viz = null; }
  ch4StepState = 1;
  ch4Stages = [];

  import('../viz/scene.js').then(({ IcpVisualizer }) => {
    ch4Viz = new IcpVisualizer('ch4-visualizer');

    // Generate sphere points
    const count = 300;
    const spherePoints = [];
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * 2 * Math.PI;
      const phi = Math.acos(2 * Math.random() - 1);
      spherePoints.push([
        Math.sin(phi) * Math.cos(theta),
        Math.sin(phi) * Math.sin(theta),
        Math.cos(phi)
      ]);
    }

    // Define SVD components
    const sigma1 = 1.8, sigma2 = 0.8, sigma3 = 0.4;
    const angle1 = 0.5, angle2 = 0.3;
    const cosA = Math.cos(angle1), sinA = Math.sin(angle1);
    const cosB = Math.cos(angle2), sinB = Math.sin(angle2);

    // V^T matrix (rotation around Y axis)
    ch4Vt = [
      [cosA, 0, sinA],
      [0, 1, 0],
      [-sinA, 0, cosA]
    ];

    // Sigma matrix (diagonal scaling)
    ch4Sigma = [
      [sigma1, 0, 0],
      [0, sigma2, 0],
      [0, 0, sigma3]
    ];

    // U matrix (rotation around Z axis)
    ch4U = [
      [cosB, -sinB, 0],
      [sinB, cosB, 0],
      [0, 0, 1]
    ];

    // Compute the 4 stages of the SVD decomposition
    // Stage 1: Original sphere (purple)
    // Stage 2: After V^T rotation (orange)
    // Stage 3: After Sigma scaling (green)
    // Stage 4: After U rotation = final (blue)
    const stage1 = spherePoints;
    const stage2 = spherePoints.map(p => applyMatrix(ch4Vt, p));
    const stage3 = stage2.map(p => [
      ch4Sigma[0][0] * p[0],
      ch4Sigma[1][1] * p[1],
      ch4Sigma[2][2] * p[2]
    ]);
    const stage4 = stage3.map(p => applyMatrix(ch4U, p));

    ch4Stages = [stage1, stage2, stage3, stage4];

    // Expose navigation functions globally (for onclick attributes)
    window._svdPrev = ch4PrevStep;
    window._svdNext = ch4NextStep;

    // Show initial step
    ch4UpdateStep(1);
  });
}

function applyMatrix(M, p) {
  return [
    M[0][0] * p[0] + M[0][1] * p[1] + M[0][2] * p[2],
    M[1][0] * p[0] + M[1][1] * p[1] + M[1][2] * p[2],
    M[2][0] * p[0] + M[2][1] * p[1] + M[2][2] * p[2]
  ];
}

function ch4PrevStep() {
  if (ch4StepState > 1) {
    ch4StepState--;
    ch4UpdateStep(ch4StepState);
  }
}

function ch4NextStep() {
  if (ch4StepState < 4) {
    ch4StepState++;
    ch4UpdateStep(ch4StepState);
  }
}

function ch4UpdateStep(step) {
  if (!ch4Viz || ch4Stages.length < 4) return;

  ch4Viz.clearSource();
  ch4Viz.clearTarget();

  // Show current stage as source points with step-specific color
  ch4Viz.addSourcePoints(ch4Stages[step - 1], CH4_COLORS[step - 1], 0.08);

  // Show final (fully transformed) stage as target points in blue
  ch4Viz.addTargetPoints(ch4Stages[3], 0x3498db, 0.08);

  // Update step counter
  const stepEl = document.getElementById('ch4-step');
  if (stepEl) stepEl.textContent = String(step);

  // Update matrix display
  ch4UpdateMatrixDisplay(step);
}

function formatMatrix(M) {
  if (!M) return '';
  return M.map(row =>
    '[' + row.map(v => v.toFixed(4).padStart(8)).join(', ') + ']'
  ).join('\n     ');
}

function ch4UpdateMatrixDisplay(step) {
  const el = document.getElementById('ch4-matrix-display');
  if (!el || !ch4U || !ch4Sigma || !ch4Vt) return;

  const stepLabels = [
    'Step 1/4: Original sphere (purple) -- no transformation applied',
    'Step 2/4: After V^T rotation (orange) -- rotates the point cloud',
    'Step 3/4: After Sigma scaling (green) -- anisotropic scaling along axes',
    'Step 4/4: After U rotation (blue) -> H = U * Sigma * V^T fully applied'
  ];

  const text =
    stepLabels[step - 1] + '\n\n' +
    'U    = ' + formatMatrix(ch4U) + '\n\n' +
    'Sigma = ' + formatMatrix(ch4Sigma) + '\n\n' +
    'V^T  = ' + formatMatrix(ch4Vt);

  el.textContent = text;
}
