import { buildContent } from '../renderer.js';

const zhBlocks = [
  { type: 'chapter-header', number: '第三章', enNumber: 'Chapter 3', title: 'ICP 算法', enTitle: 'The ICP Algorithm', subtitle: '迭代最近点——从匹配到对齐的完整流程', enSubtitle: 'Iterative Closest Point — The Complete Pipeline from Matching to Alignment' },

  // =========================================================================
  // 1. Problem Formulation
  { type: 'heading', level: 2, id: 'sec-问题形式化', zh: '问题形式化', en: 'Problem Formulation' },

  { type: 'toc', items: [
    { id: 'sec-算法概览-交替优化之美', zh: '算法概览——交替优化之美', en: 'Algorithm Overview — The Beauty of Alternating Optimization' },
    { id: 'sec-第一步-选择-从哪些点出发', zh: '第一步：选择——从哪些点出发？', en: 'Step 1: Selection — Which Points Do We Use?' },
    { id: 'sec-第二步-匹配-谁对应谁', zh: '第二步：匹配——谁对应谁？', en: 'Step 2: Matching — Who Corresponds to Whom?' },
    { id: 'sec-第三步-加权与剔除-不是所有匹配都值得信任', zh: '第三步：加权与剔除——不是所有匹配都值得信任', en: 'Step 3: Weighting & Rejection — Not All Matches Are Trustworthy' },
    { id: 'sec-第四步-最小化-如何求解最优变换', zh: '第四步：最小化——如何求解最优变换？', en: 'Step 4: Minimization — How to Solve for the Optimal Transformation?' },
    { id: 'sec-第五步-迭代与收敛判据', zh: '第五步：迭代与收敛判据', en: 'Step 5: Iteration & Convergence Criteria' },
    { id: 'sec-完整伪代码', zh: '完整伪代码', en: 'Complete Pseudocode' },
    { id: 'sec-交互式三维演示', zh: '交互式三维演示', en: 'Interactive 3D Demo' },
    { id: 'sec-练习', zh: '练习', en: 'Exercises' },
  ] },

  { type: 'paragraph', zh: '在深入 ICP 算法的细节之前，我们首先需要精确地定义我们要解决的问题。假设我们有两个三维点云：源点云 P = {p₁, p₂, ..., pₙ} 和目标点云 X = {x₁, x₂, ..., xₘ}。源点云和目标点云描述的是同一个场景或物体，但采集自不同的传感器位置、不同的时间或不同的视角。ICP 的目标是找到一个刚体变换——由旋转矩阵 R 和平移向量 t 组成——使得经过变换后的源点云与目标点云尽可能地对齐。', en: 'Before diving into the details of the ICP algorithm, we first need to precisely define the problem we are solving. Suppose we have two 3D point clouds: a source point cloud P = {p₁, p₂, ..., pₙ} and a target point cloud X = {x₁, x₂, ..., xₘ}. The source and target point clouds describe the same scene or object but were captured from different sensor positions, at different times, or from different viewpoints. The goal of ICP is to find a rigid transformation — consisting of a rotation matrix R and a translation vector t — that aligns the transformed source point cloud as closely as possible with the target point cloud.' },

  { type: 'paragraph', zh: '这个问题的核心困难在于：我们不知道源点云中的哪个点对应目标点云中的哪个点。如果已知对应关系，那么求解最优变换就是一个简单的最小二乘问题。但实际情况是，对应关系和最优变换相互耦合——你不知道对应关系就无法求出最优变换，不知道变换就无法建立正确对应关系。ICP 的巧妙之处在于，它通过交替优化的方式同时解决了这两个问题。', en: 'The core difficulty of this problem is that we do not know which point in the source corresponds to which point in the target. If the correspondences were known, solving for the optimal transformation would be a simple least squares problem. However, in reality, the correspondences and the optimal transformation are coupled — you cannot find the optimal transformation without knowing the correspondences, and you cannot establish correct correspondences without knowing the transformation. The elegance of ICP lies in the way it solves both problems simultaneously through alternating optimization.' },

  { type: 'formula', latex: '\\min_{R, t} \\sum_{i=1}^{n} \\lVert (R p_i + t) - x_{j(i)} \\rVert^2' },

  { type: 'notation', symbols: [
    { symbol: 'min_{R,t}', zh: '寻找使括号内表达式最小的 R 和 t', en: 'Find R, t that minimize the expression' },
    { symbol: 'p_i', zh: '源点云中的第 i 个点', en: 'i-th point in source cloud' },
    { symbol: 'x_{j(i)}', zh: '目标点云中与 p_i 匹配的最近邻点', en: 'Nearest neighbor of p_i in target cloud' },
    { symbol: 'R p_i + t', zh: '对 p_i 应用刚体变换后的位置', en: 'Position of p_i after rigid transformation' },
    { symbol: '||\cdot||^2', zh: '欧氏距离的平方', en: 'Squared Euclidean distance' },
    { symbol: '∑_{i=1}^{n}', zh: '对所有 n 个点求和', en: 'Sum over all n points' },
    { symbol: 'j(i)', zh: '匹配函数：源点 i 对应目标点 j', en: 'Matching function: source i maps to target j' },
  ] },

  { type: 'paragraph', zh: '其中 x_{j(i)} 是目标点云 X 中距离变换后的源点 (R p_i + t) 最近的点。', en: 'where x_{j(i)} is the point closest to (R p_i + t) in target cloud X.' },

  { type: 'definition', term: '最近邻 (Nearest Neighbor)', enTerm: 'Nearest Neighbor', zh: '给定一个点 q 和一个点集 X，q 在 X 中的最近邻是 X 中与 q 欧氏距离最小的点。记作 NN(q, X) = argmin_{x∈X} ||q - x||。', en: 'Given a point q and a point set X, the nearest neighbor of q in X is the point in X with the smallest Euclidean distance to q. Denoted NN(q, X) = argmin_{x∈X} ||q - x||.' },

  // =========================================================================
  // 2. Algorithm Overview
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-算法概览-交替优化之美', zh: '算法概览——交替优化之美', en: 'Algorithm Overview — The Beauty of Alternating Optimization' },

  { type: 'paragraph', zh: 'ICP 算法的核心思想可以用一句话概括：交替进行"匹配"和"优化"，每一步都使对齐误差单调递减。更具体地说，ICP 的每次迭代包含两个主要阶段：首先，在当前变换估计下，为每个源点找到目标点云中的最近邻（建立对应关系）；然后，基于这些对应关系，求解一个使均方误差最小化的最优变换。这两个步骤交替进行，直到算法收敛。', en: 'The core idea of ICP can be summarized in one sentence: alternate between "matching" and "optimization," with each step monotonically decreasing the alignment error. More specifically, each iteration of ICP consists of two main phases: first, under the current transformation estimate, find the nearest neighbor in the target point cloud for each source point (establish correspondences); then, based on these correspondences, solve for the optimal transformation that minimizes the mean squared error. These two steps alternate until the algorithm converges.' },

  { type: 'paragraph', zh: '为什么这种交替策略有效？关键原因在于 ICP 的误差函数在每次迭代中都是非增的。给定当前变换 (R, t)，我们找到每个源点的最近邻，这建立了对应关系。然后，给定这些对应关系，我们求解最优变换 (R*, t*)，这个新变换必然使误差不增加（因为即使不改变变换，误差也保持不变）。因此，ICP 产生的误差序列是单调递减的，且由于误差有下界（零），算法必然收敛。当然，它可能收敛到局部最优而非全局最优——这是 ICP 需要良好初始化的根本原因。', en: 'Why does this alternating strategy work? The key reason is that the ICP error function is non-increasing at each iteration. Given the current transformation (R, t), we find the nearest neighbor for each source point, establishing correspondences. Then, given these correspondences, we solve for the optimal transformation (R*, t*), which by definition does not increase the error (since even keeping the transformation unchanged would maintain the same error). Therefore, the error sequence produced by ICP is monotonically decreasing, and since the error is bounded below (by zero), the algorithm must converge. Of course, it may converge to a local optimum rather than the global one — which is the fundamental reason ICP requires a good initialization.' },

  { type: 'callout', style: 'info', title: '单调收敛的重要性', enTitle: 'The Importance of Monotonic Convergence', zh: '单调收敛性是 ICP 最优雅的理论性质之一。它意味着你不需要担心算法"发散"——每次迭代要么改善对齐，至少不恶化。但请注意，这并不能保证找到全局最优解。一个糟糕的初始猜测可能导致算法收敛到错误的局部极小值。在实践中，ICP 通常作为粗配准（如特征匹配或 RANSAC 初始化）之后的精配准步骤。', en: 'Monotonic convergence is one of the most elegant theoretical properties of ICP. It means you never need to worry about the algorithm "diverging" — each iteration either improves the alignment or at least does not make it worse. However, note that this does not guarantee finding the global optimum. A poor initial guess can cause the algorithm to converge to a wrong local minimum. In practice, ICP is typically used as a fine registration step following coarse registration (such as feature matching or RANSAC initialization).' },

  { type: 'paragraph', zh: '完整的 ICP 算法可以分解为五个步骤：选择 (Selection)、匹配 (Matching)、加权与剔除 (Weighting & Rejection)、最小化 (Minimization) 和迭代 (Iteration)。下面我们逐一深入每个步骤。', en: 'The complete ICP algorithm can be decomposed into five steps: Selection, Matching, Weighting & Rejection, Minimization, and Iteration. We will now dive into each of these steps in detail.' },

  // =========================================================================
  // 3. Step 1: Selection
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-第一步-选择-从哪些点出发', zh: '第一步：选择——从哪些点出发？', en: 'Step 1: Selection — Which Points Do We Use?' },

  { type: 'paragraph', zh: '在许多 ICP 的描述中，"选择"步骤往往被一笔带过甚至完全忽略。但在实际应用中，选择哪些源点参与匹配和优化，对算法的速度和精度有着显著影响。并非所有的点都是平等的——有些点位于平坦区域（如墙面），包含的信息量有限；有些点位于角点或边缘（如物体的棱边），包含丰富的几何信息。合理的点选择策略可以提高配准的精度和计算效率。', en: 'In many descriptions of ICP, the "selection" step is often glossed over or even ignored entirely. However, in practice, which source points are selected to participate in matching and optimization has a significant impact on both speed and accuracy. Not all points are created equal — some lie on flat regions (like a wall surface) and contain limited information, while others lie at corners or edges (like the edge of an object) and contain rich geometric information. A well-designed point selection strategy can improve both registration accuracy and computational efficiency.' },

  { type: 'heading', level: 3, zh: '均匀随机采样', en: 'Uniform Random Sampling' },

  { type: 'paragraph', zh: '最简单的选择策略是随机选择源点云中的一个子集，每个点被选中的概率相等。这种方法实现简单，计算开销小，但缺点是它不考虑点云的空间结构——有可能在密集区域选了大量点，而在稀疏区域一个也没有选到。随机采样通常与一个采样比例参数一起使用，例如选择 20% 的源点。这个比例是计算效率与配准精度之间的权衡参数。', en: 'The simplest selection strategy is to randomly select a subset of points from the source point cloud, where each point has an equal probability of being selected. This method is simple to implement and computationally inexpensive, but its drawback is that it ignores the spatial structure of the point cloud — it might select many points from dense regions while selecting none from sparse regions. Random sampling is typically used with a sampling ratio parameter, such as selecting 20% of the source points. This ratio serves as a trade-off parameter between computational efficiency and registration accuracy.' },

  { type: 'heading', level: 3, zh: '均匀间隔采样', en: 'Uniform Strided Sampling' },

  { type: 'paragraph', zh: '均匀间隔采样（也称为隔点采样）按照点在存储顺序中的固定间隔进行采样。例如，设置步长 k=5 意味着每 5 个点选取 1 个。这种方法比随机采样更均匀地覆盖了点云，但前提是数据集中点的顺序是随机的。如果数据采集过程中点的顺序有系统性偏差（比如扫描线顺序），隔点采样可能引入偏置。这种策略最适合经过随机打乱的数据。', en: 'Uniform strided sampling (also called subsampling at a fixed stride) selects points at a fixed interval in the storage order. For example, setting stride k=5 means selecting 1 out of every 5 points. This method covers the point cloud more uniformly than random sampling, provided that the order of points in the dataset is effectively random. If the acquisition process introduces systematic biases in point ordering (such as scan-line ordering), strided sampling may introduce bias. This strategy is best suited for data that has been randomly shuffled.' },

  { type: 'heading', level: 3, zh: '使用全部点', en: 'Using All Points' },

  { type: 'paragraph', zh: '原始 ICP 论文使用源点云中的所有点进行匹配和优化。这种做法在理论上最精确——使用了全部可用的信息——但在计算上最为昂贵。对于包含数十万甚至数百万点的大规模点云，每次迭代都搜索所有点的最近邻是不现实的。现代实现通常只在点云规模较小（例如少于 1000 个点）时才使用全部点。在大多数实际场景中，采样是必要的。', en: 'The original ICP paper used all points in the source cloud for matching and optimization. This approach is the most accurate in theory — it uses all available information — but is the most computationally expensive. For large-scale point clouds containing hundreds of thousands or even millions of points, searching for nearest neighbors for all points in each iteration is impractical. Modern implementations typically use all points only when the point cloud is small (e.g., fewer than 1000 points). In most practical scenarios, sampling is necessary.' },

  { type: 'callout', style: 'bordered', title: '选择策略的影响', enTitle: 'Impact of Selection Strategy', zh: '选择策略本质上是在计算效率和配准鲁棒性之间的权衡。使用较少的点可以大幅提升速度——每次迭代的最近邻搜索时间与源点数量成正比。但过少的点可能导致优化问题欠定，特别是在几何结构简单的场景中（例如只包含平面）。一个常用的经验法则是选择 500-2000 个点作为 ICP 的输入。', en: 'The selection strategy is fundamentally a trade-off between computational efficiency and registration robustness. Using fewer points can dramatically improve speed — the nearest neighbor search time per iteration is proportional to the number of source points. However, too few points can make the optimization problem underdetermined, especially in scenes with simple geometry (e.g., containing only planar surfaces). A common rule of thumb is to select 500-2000 points as input to ICP.' },

  { type: 'space' },

  // =========================================================================
  // 4. Step 2: Matching
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-第二步-匹配-谁对应谁', zh: '第二步：匹配——谁对应谁？', en: 'Step 2: Matching — Who Corresponds to Whom?' },

  { type: 'paragraph', zh: '匹配是 ICP 中最核心也最耗时的步骤。给定当前变换后的源点位置，我们需要在目标点云中找到它们的最近邻。这个"最近邻"假设是 ICP 最基础的假设：我们认为空间上最近的点就是物理上对应的点。这个假设在点云已经大致对齐时是合理的，但在初始对齐很差时可能完全错误。', en: 'Matching is the most central and most time-consuming step of ICP. Given the current transformed positions of the source points, we need to find their nearest neighbors in the target point cloud. This "nearest neighbor" assumption is the most fundamental assumption of ICP: we consider the spatially closest points to be physically corresponding points. This assumption is reasonable when the point clouds are already roughly aligned, but can be completely wrong when the initial alignment is poor.' },

  { type: 'heading', level: 3, zh: '最近邻搜索', en: 'Nearest Neighbor Search' },

  { type: 'paragraph', zh: '最直接的最近邻搜索方法是暴力搜索：计算每个源点与所有目标点之间的距离，取最小值。对于一个包含 n 个源点和 m 个目标点的问题，暴力搜索的时间复杂度是 O(nm)，这在点云规模较大时是不可接受的。值得庆幸的是，有更好的数据结构可以加速这个搜索过程。', en: 'The most straightforward approach to nearest neighbor search is brute-force search: compute the distance between each source point and every target point, then take the minimum. For a problem with n source points and m target points, brute-force search has a time complexity of O(nm), which becomes unacceptable for large point clouds. Fortunately, there are much better data structures to accelerate this search process.' },

  { type: 'heading', level: 3, zh: 'KD-Tree 加速', en: 'KD-Tree Acceleration' },

  { type: 'paragraph', zh: 'KD-Tree（k-dimensional tree）是一种用于组织高维空间中的点的二叉树数据结构。它的构建思想类似于二分查找树的推广：在每一层选择一个维度，将空间分割为两个子空间，递归地构建左子树和右子树。搜索最近邻时，KD-Tree 利用空间分割信息来剪枝——如果一个子空间中的所有点都比当前已知的最近邻更远，就跳过这个子空间。', en: 'A KD-Tree (k-dimensional tree) is a binary tree data structure for organizing points in a high-dimensional space. Its construction is analogous to a generalization of binary search trees: at each level, it selects a dimension, splits the space into two subspaces, and recursively builds the left and right subtrees. When searching for nearest neighbors, the KD-Tree uses the spatial partitioning information for pruning — if all points in a subspace are farther than the current best known nearest neighbor, that subspace is skipped entirely.' },

  { type: 'paragraph', zh: 'KD-Tree 可以将最近邻搜索的复杂度从 O(m) 降低到 O(log m)（平均情况），这是一个巨大的提升。对于包含 10 万个点的目标点云，暴力搜索需要比较 10 万次距离，而 KD-Tree 大约只需要 17 次比较。构建 KD-Tree 本身需要 O(m log m) 的时间，但这只需要在算法开始时做一次，在每次迭代中可以复用。', en: 'A KD-Tree can reduce the complexity of nearest neighbor search from O(m) to O(log m) (on average), which is a dramatic improvement. For a target point cloud containing 100,000 points, brute-force search requires 100,000 distance comparisons, while a KD-Tree needs only about 17 comparisons. Building the KD-Tree itself requires O(m log m) time, but this only needs to be done once at the beginning of the algorithm and can be reused across all iterations.' },

  { type: 'heading', level: 3, zh: '距离阈值过滤', en: 'Distance Thresholding' },

  { type: 'paragraph', zh: '在很多情况下，一些源点在目标点云中可能没有合理的对应点——比如它们位于非重叠区域。保留这些虚假的对应关系会误导变换求解。距离阈值过滤是一种简单的处理方式：如果最近邻距离超过预设的阈值 d_max，就拒绝这个匹配对。换句话说，只有足够近的匹配才被认为是可靠的。这个阈值的选择取决于点云的尺度、噪声水平和重叠率。', en: 'In many cases, some source points may not have a reasonable correspondence in the target point cloud — for instance, they lie in non-overlapping regions. Keeping these spurious correspondences would mislead the transformation solver. Distance thresholding is a simple approach to handling this: if the nearest neighbor distance exceeds a preset threshold d_max, the match pair is rejected. In other words, only sufficiently close matches are considered reliable. The choice of this threshold depends on the point cloud scale, noise level, and overlap ratio.' },

  { type: 'formula', latex: '\\operatorname{Match}(p_i) = \\begin{cases} \\arg\\min_{x \\in X} \\lVert p_i - x \\rVert & \\text{if } \\min \\lVert p_i - x \\rVert < d_{\\max} \\ \\text{rejected} & \\text{otherwise} \\end{cases}' },

  { type: 'paragraph', zh: '距离阈值过滤是 ICP 中最简单但也最有效的异常值处理手段。在实际应用中，d_max 可以设置为一个固定的绝对距离，也可以设置为一个与点云平均距离相关的相对值。自适应的距离阈值（如基于当前误差统计的阈值）往往表现更好。', en: 'Distance thresholding is the simplest yet one of the most effective outlier handling techniques in ICP. In practice, d_max can be set as a fixed absolute distance or as a relative value related to the average point spacing of the point cloud. Adaptive distance thresholds (such as thresholds based on current error statistics) often perform better.' },

  { type: 'space' },

  // =========================================================================
  // 5. Step 3: Weighting & Rejection
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-第三步-加权与剔除-不是所有匹配都值得信任', zh: '第三步：加权与剔除——不是所有匹配都值得信任', en: 'Step 3: Weighting & Rejection — Not All Matches Are Trustworthy' },

  { type: 'paragraph', zh: '在建立了匹配对应关系之后，我们需要决定每个匹配对在后续优化中的"重要性"。并非所有匹配都是同样可靠的——有些匹配距离很小，几乎可以肯定是对应点；有些匹配距离较大，可能只是勉强合理的对应。加权和剔除步骤让我们可以根据匹配的质量来调整它们对变换求解的影响。', en: 'After establishing matching correspondences, we need to decide the "importance" of each match in the subsequent optimization. Not all matches are equally reliable — some have very small distances and are almost certainly correct correspondences; others have larger distances and are only marginally reasonable. The weighting and rejection step allows us to adjust the influence of each match on the transformation solution based on its quality.' },

  { type: 'heading', level: 3, zh: '均匀加权', en: 'Uniform Weights' },

  { type: 'paragraph', zh: '最简单的加权方案是给所有匹配赋予相同的权重。这意味着每个匹配对变换求解的贡献相同，无论其匹配距离如何。均匀加权实现最简单，且在数据质量较高、离群点较少时效果不错。但在存在大量离群点或噪声水平不均的情况下，均匀加权会让"坏"匹配和"好"匹配对结果产生同等影响。', en: 'The simplest weighting scheme is to assign the same weight to all matches. This means each match contributes equally to the transformation solution, regardless of its matching distance. Uniform weighting is the simplest to implement and works well when data quality is high and outliers are few. However, in the presence of significant outliers or non-uniform noise, uniform weighting allows "bad" and "good" matches to influence the result equally.' },

  { type: 'heading', level: 3, zh: '距离加权', en: 'Distance-Based Weighting' },

  { type: 'paragraph', zh: '距离加权根据匹配距离的大小来分配权重：距离小的匹配获得高权重，距离大的匹配获得低权重。常见的加权函数包括倒数加权 (w_i = 1/d_i)、高斯加权 (w_i = exp(-d_i²/σ²)) 和线性递减加权。距离加权的直觉是：如果两个点非常接近，它们很可能是真正的对应点，因此应该对变换求解有更大的影响。而距离大的匹配更可能是错误的对应，应该被抑制。', en: 'Distance-based weighting assigns weights according to the matching distance: matches with small distances receive high weights, while matches with large distances receive low weights. Common weighting functions include inverse weighting (w_i = 1/d_i), Gaussian weighting (w_i = exp(-d_i²/σ²)), and linear decay weighting. The intuition behind distance-based weighting is: if two points are very close, they are likely to be true correspondences and should therefore have greater influence on the transformation solution. Matches with large distances are more likely to be incorrect correspondences and should be suppressed.' },

  { type: 'heading', level: 3, zh: '修剪——剔除最差的匹配', en: 'Trimming — Discarding the Worst Matches' },

  { type: 'paragraph', zh: '修剪方法更为激进：它直接丢弃一定比例的最差匹配。例如，修剪比例设为 20% 意味着在每次迭代中，将匹配按距离排序后，只保留距离最小的 80% 的匹配对，丢弃最差的 20%。这种方法的极端形式称为 Trimmed ICP，它在存在大量离群点的场景中表现出色。修剪比例是一个关键参数——设置太高会丢弃有用信息，设置太低则无法有效排除离群点。', en: 'Trimming is a more aggressive approach: it directly discards a certain percentage of the worst matches. For example, setting the trimming ratio to 20% means that in each iteration, after sorting the matches by distance, only the 80% of matches with the smallest distances are retained, and the worst 20% are discarded. An extreme form of this approach is called Trimmed ICP, which performs exceptionally well in scenarios with a large number of outliers. The trimming ratio is a critical parameter — setting it too high discards useful information, while setting it too low fails to effectively exclude outliers.' },

  { type: 'callout', style: 'warning', title: '离群点的破坏力', enTitle: 'The Destructive Power of Outliers', zh: '在 ICP 中，一个糟糕的匹配如果被赋予过高的权重，可能将整个变换估计"拉偏"。想象一下，你有 100 个很好的匹配对和一个很糟糕的离群匹配。如果将后者也包括在内，最优旋转可能会被带偏几度。这就是为什么优秀的 ICP 实现不仅仅依赖于最小二乘——它们会主动检测和抑制离群点的影响。鲁棒核函数（如 Huber 核或 Tukey 核）可以自动降低大误差匹配的权重。', en: 'In ICP, a single bad match given too much weight can "pull" the entire transformation estimate off course. Imagine having 100 excellent matches and one terrible outlier match. If the outlier is included, the optimal rotation could be shifted by several degrees. This is why good ICP implementations do not rely solely on least squares — they actively detect and suppress the influence of outliers. Robust loss functions (such as the Huber kernel or Tukey kernel) can automatically reduce the weight of large-error matches.' },

  { type: 'space' },

  // =========================================================================
  // 6. Step 4: Minimization
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-第四步-最小化-如何求解最优变换', zh: '第四步：最小化——如何求解最优变换？', en: 'Step 4: Minimization — How to Solve for the Optimal Transformation?' },

  { type: 'paragraph', zh: '有了加权后的匹配对应关系，我们现在可以求解使加权均方误差最小化的旋转 R 和平移 t。这是 ICP 的"优化"阶段。求解这个问题有两种经典方法：基于 SVD 的方法和基于四元数的方法。两种方法都利用了"质心技巧"——先将旋转和平移解耦，分别求解。', en: 'With the weighted matching correspondences in hand, we can now solve for the rotation R and translation t that minimize the weighted mean squared error. This is the "optimization" phase of ICP. There are two classic approaches to solving this problem: the SVD-based method and the quaternion-based method. Both approaches leverage the "centroid trick" — decoupling the rotation and translation and solving for each separately.' },

  { type: 'paragraph', zh: '质心技巧的核心观察是：最优平移完全由最优旋转决定。具体来说，一旦知道了最优旋转 R*，最优平移就是目标质心减去旋转后的源质心：', en: 'The key insight of the centroid trick is that the optimal translation is completely determined once the optimal rotation is known. Specifically, once the optimal rotation R* is found, the optimal translation is the target centroid minus the rotated source centroid:' },

  { type: 'formula', latex: 't^{*} = \\mu_{Q} - R^{*} \\cdot \\mu_{P}, \\quad \\text{其中} \\quad \\mu_{P} = \\frac{1}{n}\\sum p_i,\; \\mu_{Q} = \\frac{1}{n}\\sum q_i' },

  { type: 'paragraph', zh: '这样，原问题被简化为：找到使误差最小的旋转 R*，而平移可以通过代入 R* 直接计算。这正是第四章将要详细展开的内容——无论是 SVD 分解还是四元数特征值分解，都是为了求解这个"纯旋转"的子问题。SVD 方法直接计算协方差矩阵的奇异值分解，而四元数方法则将其转化为一个 4×4 矩阵的特征值问题。', en: 'This reduces the original problem to finding the rotation R* that minimizes the error, with the translation computed directly by substituting R*. This is precisely the topic that Chapter 4 will explore in detail — whether through SVD decomposition or quaternion eigenvalue decomposition, both aim to solve this "pure rotation" subproblem. The SVD method directly computes the singular value decomposition of the covariance matrix, while the quaternion method transforms it into a 4×4 matrix eigenvalue problem.' },

  // =========================================================================
  // 7. Step 5: Iteration & Convergence
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-第五步-迭代与收敛判据', zh: '第五步：迭代与收敛判据', en: 'Step 5: Iteration & Convergence Criteria' },

  { type: 'paragraph', zh: '在求解出当前迭代的最优变换后，我们将其应用于源点云，然后检查算法是否已经收敛。如果尚未收敛，则用新的变换回到"匹配"步骤，开始下一次迭代。判断收敛的常用标准有三个：', en: 'After solving for the optimal transformation in the current iteration, we apply it to the source point cloud and check whether the algorithm has converged. If not, we return to the "matching" step with the new transformation and begin the next iteration. There are three commonly used convergence criteria:' },

  { type: 'bullet-list', items: [
    { zh: '最大迭代次数：设置一个硬性上限（通常为 20-50 次），防止算法无限运行。这是最简单的停止条件。无论误差是否继续下降，到达最大迭代次数后算法停止。', en: 'Maximum iterations: A hard upper limit (typically 20-50 iterations) prevents the algorithm from running indefinitely. This is the simplest stopping condition. Regardless of whether the error is still decreasing, the algorithm stops after reaching the maximum iteration count.' },
    { zh: '误差变化阈值：当连续两次迭代之间的均方误差变化小于某个阈值 ε 时停止。这反映了误差已趋于稳定，继续迭代收益不大。', en: 'Error delta threshold: Stops when the change in mean squared error between two consecutive iterations falls below a threshold ε. This reflects that the error has stabilized and further iterations would provide little benefit.' },
    { zh: '变换变化阈值：当连续两次迭代之间的旋转和平移变化都很小时停止。这直接检查算法是否还在改变估计结果。', en: 'Transform delta threshold: Stops when both the rotation and translation changes between consecutive iterations are very small. This directly checks whether the algorithm is still modifying its estimate.' },
  ] },

  { type: 'paragraph', zh: '在实际应用中，通常组合使用多个判据：例如，当误差变化小于 ε 或到达最大迭代次数时停止。这样既保证了收敛时的精度，又避免了无限循环。需要注意的是，ICP 的收敛速度通常是指数级的——最初的几次迭代会产生很大的变化，而后面的迭代优化越来越精细。这也是为什么 ICP 通常能在 10-20 次迭代内达到令人满意的结果。', en: 'In practice, multiple criteria are typically combined: for example, stop when the error change is below ε or when the maximum iteration count is reached. This ensures both convergence accuracy and freedom from infinite loops. It is worth noting that the convergence rate of ICP is typically exponential — the first few iterations produce large changes, while later iterations make progressively finer adjustments. This is why ICP can usually achieve satisfactory results within 10-20 iterations.' },

  { type: 'space' },

  // =========================================================================
  // 8. Full Algorithm Pseudocode
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-完整伪代码', zh: '完整伪代码', en: 'Complete Pseudocode' },

  { type: 'paragraph', zh: '下面给出了 ICP 算法的完整伪代码。虽然各步骤的具体实现可能有所不同，但这个框架涵盖了 ICP 的核心流程。注意第 5-8 行展示了"匹配-优化"交替的核心循环。', en: 'Below is the complete pseudocode for the ICP algorithm. While the specific implementation of each step may vary, this framework covers the core ICP pipeline. Note that lines 5-8 show the core "match-optimize" alternating loop.' },

  { type: 'code-block', language: 'text', code: `ICP(P, X):
  Input: source cloud P, target cloud X
  Output: rotation R, translation t

  R = I, t = 0
  error_prev = +inf

  for iter = 1 to max_iter:
    P_sampled = selectSubset(P)
    Q = empty list
    for each p in P_sampled:
      q = nearestNeighbor(R p + t, X)
      if distance(p, q) < d_max:
        Q.append(q)
    weights = computeWeights(P_sampled, Q)
    R_new, t_new = minimize(P_sampled, Q, weights)
    R = R_new * R
    t = R_new * t + t_new
    error = computeError(P_sampled, Q)
    if |error - error_prev| < epsilon: break
    error_prev = error
  return R, t` },

{ type: 'paragraph', zh: '伪代码清晰地展示了 ICP 的五个步骤如何在一个外层循环中协同工作。注意变换是以组合方式更新的：新的旋转 R_new 左乘当前旋转（因为 R_new 是在当前坐标系下的增量），平移也是增量更新。这种更新方式保证了每次迭代都能在已有基础上继续优化。', en: 'The pseudocode clearly shows how the five steps of ICP work together in an outer loop. Note that the transformation is updated in a compositional manner: the new rotation R_new is left-multiplied with the current rotation (because R_new is an increment in the current coordinate frame), and the translation is also updated incrementally. This update scheme ensures that each iteration builds upon the previous one.' },

  // =========================================================================
  // 9. Interactive 3D
  // =========================================================================
  // 10. Exercises
  // =========================================================================
  { type: 'space' },
  { type: 'heading', level: 2, id: 'sec-练习', zh: '练习', en: 'Exercises' },

  { type: 'exercise', id: 'ch3-ex1',
    question: '给定三个源点 P = {p₁=(0,0,0), p₂=(1,0,0), p₃=(0,1,0)} 和三个目标点 Q = {q₁=(1.1,0.2,0.1), q₂=(2.0,1.1,0), q₃=(1.2,1.0,0.1)}。假设当前变换为 R=I, t=(0,0,0)。(a) 找出每个源点在目标点云中的最近邻；(b) 假设这些对应关系正确，计算质心 μ_P 和 μ_Q；(c) 写出平移 t 的表达式（不需计算具体数值，假设 R* 已知）。这组练习帮助你理解 ICP 一次迭代中的匹配和质心计算过程。',
    enQuestion: 'Given three source points P = {p₁=(0,0,0), p₂=(1,0,0), p₃=(0,1,0)} and three target points Q = {q₁=(1.1,0.2,0.1), q₂=(2.0,1.1,0), q₃=(1.2,1.0,0.1)}. Assume the current transformation is R=I, t=(0,0,0). (a) Find the nearest neighbor in the target for each source point; (b) Assuming these correspondences are correct, compute the centroids μ_P and μ_Q; (c) Write the expression for translation t (no numerical computation needed, assume R* is known). This exercise helps you understand the matching and centroid computation process in one ICP iteration.',
    hint: '对于 (a)，计算每个源点到三个目标点的欧氏距离。注意 (0,0,0) 到每个目标点的距离是多少？对于 (b)，质心就是简单求平均。',
    enHint: 'For (a), compute the Euclidean distance from each source point to each of the three target points. What is the distance from (0,0,0) to each target point? For (b), the centroid is simply the average.',
    answer: '(a) p₁→q₁ (距离≈1.14), p₂→q₂ (距离≈1.42), p₃→q₃ (距离≈0.28)。(b) μ_P = (1/3, 1/3, 0), μ_Q = (1.43, 0.77, 0.07)。(c) t* = μ_Q - R*·μ_P。注意当 R* 未知时，我们无法计算具体数值——这正是质心技巧的含义：平移由旋转决定。',
    enAnswer: '(a) p₁→q₁ (distance≈1.14), p₂→q₂ (distance≈1.42), p₃→q₃ (distance≈0.28). (b) μ_P = (1/3, 1/3, 0), μ_Q = (1.43, 0.77, 0.07). (c) t* = μ_Q - R*·μ_P. Note that when R* is unknown, we cannot compute the numerical value — this is precisely the meaning of the centroid trick: the translation is determined by the rotation.' },

  { type: 'exercise', id: 'ch3-ex2',
    question: '用自己的话解释为什么质心技巧可以将旋转和平移解耦。为什么已知最优旋转 R* 后，最优平移 t* 可以直接通过公式 t* = μ_Q - R*·μ_P 计算？提示：将目标函数对 t 求导并令导数为零。',
    enQuestion: 'Explain in your own words why the centroid trick can decouple rotation and translation. Why is the optimal translation t* directly given by t* = μ_Q - R*·μ_P once the optimal rotation R* is known? Hint: differentiate the objective function with respect to t and set the gradient to zero.',
    hint: '写出总误差 E = Σ||R p_i + t - q_i||²，对 t 求偏导。注意到 Σ(R p_i + t - q_i) = 0 给出 t = μ_Q - R μ_P，其中 μ_P 和 μ_Q 是质心。这个推导不依赖于 R 的具体形式。',
    enHint: 'Write the total error E = Σ||R p_i + t - q_i||² and take the partial derivative with respect to t. Notice that Σ(R p_i + t - q_i) = 0 gives t = μ_Q - R μ_P, where μ_P and μ_Q are centroids. This derivation does not depend on the specific form of R.',
    answer: '将误差函数对 t 求偏导：∂E/∂t = 2Σ(R p_i + t - q_i) = 0，得到 n·t = Σ(q_i - R p_i)。整理得 t = (1/n)Σ q_i - R·(1/n)Σ p_i = μ_Q - R μ_P。这个结果告诉我们：只要找到最优旋转 R*，最优平移就确定了——它就是将目标质心与旋转后的源质心对齐所需的平移向量。这就是为什么我们可以先求解旋转，再计算平移。',
    enAnswer: 'Taking the partial derivative of the error function with respect to t: ∂E/∂t = 2Σ(R p_i + t - q_i) = 0, giving n·t = Σ(q_i - R p_i). Rearranging: t = (1/n)Σ q_i - R·(1/n)Σ p_i = μ_Q - R μ_P. This result tells us: once the optimal rotation R* is found, the optimal translation is determined — it is simply the translation vector needed to align the target centroid with the rotated source centroid. This is why we can first solve for the rotation, then compute the translation.' },

  { type: 'exercise', id: 'ch3-ex3',
    question: '考虑一个包含大量离群点的场景（例如 50% 的点是离群点）。如果使用均匀加权的标准 ICP 进行配准，可能会得到什么结果？修剪比例为 50% 的 Trimmed ICP 为什么在这种场景下可能效果更好？',
    enQuestion: 'Consider a scenario with a large number of outliers (e.g., 50% of the points are outliers). What result might standard ICP with uniform weighting produce in this case? Why might Trimmed ICP with a 50% trimming ratio perform better in this scenario?',
    hint: '回忆最小二乘对离群点敏感。均匀加权给每个匹配相同的权重，而修剪直接丢弃最差的一半匹配。',
    enHint: 'Recall that least squares is sensitive to outliers. Uniform weighting gives each match the same weight, while trimming directly discards the worst half of the matches.',
    answer: '标准 ICP 会尝试将离群点也配准进去，导致变换估计被严重拉偏——因为离群点与任何目标点的距离都很大，但它们却受到与正确点相同的权重。Trimmed ICP 丢弃最差的 50% 匹配，正好排除了大部分离群点（因为它们通常具有最大的匹配距离），使剩下的正确点主导变换求解。但这种方法要求重叠率超过 50%，否则可能丢弃正确点而保留了离群点。',
    enAnswer: 'Standard ICP would try to register the outliers as well, causing the transformation estimate to be severely biased — because outliers have large distances to any target point but are weighted equally with correct points. Trimmed ICP discards the worst 50% of matches, which conveniently removes most outliers (since they typically have the largest matching distances), allowing the remaining correct points to dominate the transformation solution. However, this approach requires the overlap ratio to exceed 50%, otherwise it might discard correct points while retaining outliers.' },


  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-交互式三维演示', zh: '交互式三维演示', en: 'Interactive 3D Demo' },

  { type: 'paragraph', zh: '下面的 3D 场景展示了 ICP 算法的逐步执行过程。红色点表示源点云，蓝色点表示目标点云。每次执行"单步"操作时，算法执行一次完整的匹配-优化迭代：绿色线段连接当前匹配的对应点对。你可以看到随着迭代的进行，红色点云逐渐向蓝色点云移动，绿色匹配线段越来越短——这意味着对齐误差在逐步减小。', en: 'The 3D scene below demonstrates the step-by-step execution of the ICP algorithm. Red points represent the source point cloud, and blue points represent the target point cloud. Each time you click "Step," the algorithm performs one complete match-optimize iteration: green line segments connect the currently matched point pairs. You can observe that as iterations progress, the red point cloud gradually moves toward the blue point cloud, and the green match lines become shorter — indicating that the alignment error is progressively decreasing.' },

  { type: 'paragraph', zh: '使用"播放"按钮可以连续执行迭代，观察整个收敛过程。"重置"按钮将源点云恢复为初始位置，让你可以重新观察整个配准过程。左上角显示当前迭代次数和均方误差值——注意误差是如何单调递减的。', en: 'Use the "Play" button to execute iterations continuously and observe the full convergence process. The "Reset" button restores the source point cloud to its initial position, allowing you to re-watch the entire registration process. The upper-left corner displays the current iteration number and mean squared error — notice how the error decreases monotonically.' },

  { type: 'canvas', id: 'ch3-visualizer', height: '480px' },


  { type: 'paragraph', zh: '仔细观察绿色匹配线的变化模式。在初始迭代中，匹配线长而杂乱——因为源点云和目标点云相距较远，最近邻关系很粗糙。随着迭代进行，匹配线变短、变整齐——最近邻关系越来越接近真实的对应关系。这种从"粗略对应"到"精确对应"的演变过程，正是 ICP 交替优化策略的直观体现。', en: 'Observe the changing pattern of the green match lines carefully. In the initial iterations, the match lines are long and messy — because the source and target clouds are far apart, and the nearest neighbor relationships are crude. As iterations progress, the match lines become shorter and more organized — the nearest neighbor relationships increasingly approach the true correspondences. This evolution from "rough correspondence" to "precise correspondence" is a direct visualization of ICP\'s alternating optimization strategy.' },

  // =========================================================================
  ];

const enBlocks = [
  { type: 'chapter-header', number: 'Chapter 3', enNumber: 'Chapter 3', title: 'The ICP Algorithm', enTitle: 'The ICP Algorithm', subtitle: 'Iterative Closest Point — The Complete Pipeline from Matching to Alignment', enSubtitle: 'Iterative Closest Point — The Complete Pipeline from Matching to Alignment' },

  // =========================================================================
  // 1. Problem Formulation
// 10. Exercises
  // =========================================================================
  { type: 'space' },
  { type: 'heading', level: 2, id: 'sec-练习', zh: '练习', en: 'Exercises' },

  { type: 'exercise', id: 'ch3-ex1',
    question: '给定三个源点和三个目标点，在当前变换 R=I, t=0 下进行 ICP 一次迭代的匹配和质心计算。',
    enQuestion: 'Given three source points P = {p₁=(0,0,0), p₂=(1,0,0), p₃=(0,1,0)} and three target points Q = {q₁=(1.1,0.2,0.1), q₂=(2.0,1.1,0), q₃=(1.2,1.0,0.1)}. Assume the current transformation is R=I, t=(0,0,0). (a) Find the nearest neighbor in the target for each source point; (b) Assuming these correspondences are correct, compute the centroids μ_P and μ_Q; (c) Write the expression for translation t (no numerical computation needed, assume R* is known). This exercise helps you understand the matching and centroid computation process in one ICP iteration.',
    hint: '计算欧氏距离。',
    enHint: 'Compute Euclidean distances.',
    answer: 'p₁→q₁, p₂→q₂, p₃→q₃。质心 μ_P=(1/3,1/3,0), μ_Q=(1.43,0.77,0.07)。t* = μ_Q - R*·μ_P。',
    enAnswer: '(a) p₁→q₁ (distance≈1.14), p₂→q₂ (distance≈1.42), p₃→q₃ (distance≈0.28). (b) μ_P = (1/3, 1/3, 0), μ_Q = (1.43, 0.77, 0.07). (c) t* = μ_Q - R*·μ_P. Note that when R* is unknown, we cannot compute the numerical value — this is precisely the meaning of the centroid trick: the translation is determined by the rotation.' },

  { type: 'exercise', id: 'ch3-ex2',
    question: '解释为什么质心技巧可以将旋转和平移解耦。',
    enQuestion: 'Explain in your own words why the centroid trick can decouple rotation and translation. Why is the optimal translation t* directly given by t* = μ_Q - R*·μ_P once the optimal rotation R* is known? Hint: differentiate the objective function with respect to t and set the gradient to zero.',
    hint: '对 t 求导并令导数为零。',
    enHint: 'Write the total error E = Σ||R p_i + t - q_i||² and take the partial derivative with respect to t. Notice that Σ(R p_i + t - q_i) = 0 gives t = μ_Q - R μ_P, where μ_P and μ_Q are centroids. This derivation does not depend on the specific form of R.',
    answer: '∂E/∂t = 2Σ(R p_i + t - q_i) = 0 给出 t = μ_Q - R μ_P。所以先求 R 再算 t。',
    enAnswer: 'Taking the partial derivative of the error function with respect to t: ∂E/∂t = 2Σ(R p_i + t - q_i) = 0, giving n·t = Σ(q_i - R p_i). Rearranging: t = (1/n)Σ q_i - R·(1/n)Σ p_i = μ_Q - R μ_P. This result tells us: once the optimal rotation R* is found, the optimal translation is determined — it is simply the translation vector needed to align the target centroid with the rotated source centroid. This is why we can first solve for the rotation, then compute the translation.' },

  { type: 'exercise', id: 'ch3-ex3',
    question: '为什么 Trimmed ICP 在大量离群点场景下效果更好？',
    enQuestion: 'Why does Trimmed ICP perform better in scenarios with a large number of outliers?',
    hint: '修剪丢弃最差匹配。',
    enHint: 'Trimming discards the worst matches.',
    answer: 'Trimmed ICP 丢弃最差的匹配，排除了离群点的影响。但要求重叠率大于修剪比例。',
    enAnswer: 'Standard ICP would try to register the outliers as well, causing the transformation estimate to be severely biased. Trimmed ICP discards the worst matches, which conveniently removes most outliers (since they typically have the largest matching distances). However, this approach requires the overlap ratio to exceed the trimming ratio, otherwise it might discard correct points while retaining outliers.' },


  // =========================================================================

  { type: 'heading', level: 2, id: 'sec-问题形式化', zh: '问题形式化', en: 'Problem Formulation' },

  { type: 'toc', items: [
    { id: 'sec-算法概览', zh: '算法概览', en: 'Algorithm Overview — The Beauty of Alternating Optimization' },
    { id: 'sec-第一步-选择', zh: '第一步：选择', en: 'Step 1: Selection — Which Points Do We Use?' },
    { id: 'sec-第二步-匹配', zh: '第二步：匹配', en: 'Step 2: Matching — Who Corresponds to Whom?' },
    { id: 'sec-第三步-加权与剔除', zh: '第三步：加权与剔除', en: 'Step 3: Weighting & Rejection — Not All Matches Are Trustworthy' },
    { id: 'sec-第四步-最小化', zh: '第四步：最小化', en: 'Step 4: Minimization — How to Solve for the Optimal Transformation?' },
    { id: 'sec-第五步-迭代与收敛', zh: '第五步：迭代与收敛', en: 'Step 5: Iteration & Convergence Criteria' },
    { id: 'sec-完整伪代码', zh: '完整伪代码', en: 'Complete Pseudocode' },
    { id: 'sec-交互式三维演示', zh: '交互式三维演示', en: 'Interactive 3D Demo' },
    { id: 'sec-练习', zh: '练习', en: 'Exercises' },
  ] },

  { type: 'paragraph', zh: '在深入 ICP 算法之前，我们需要精确定义问题。', en: 'Before diving into the details of the ICP algorithm, we first need to precisely define the problem we are solving. Suppose we have two 3D point clouds: a source point cloud P = {p₁, p₂, ..., pₙ} and a target point cloud X = {x₁, x₂, ..., xₘ}. The source and target point clouds describe the same scene or object but were captured from different sensor positions, at different times, or from different viewpoints. The goal of ICP is to find a rigid transformation — consisting of a rotation matrix R and a translation vector t — that aligns the transformed source point cloud as closely as possible with the target point cloud.' },

  { type: 'paragraph', zh: '核心困难是不知道对应关系。', en: 'The core difficulty of this problem is that we do not know which point in the source corresponds to which point in the target. If the correspondences were known, solving for the optimal transformation would be a simple least squares problem. However, in reality, the correspondences and the optimal transformation are coupled — you cannot find the optimal transformation without knowing the correspondences, and you cannot establish correct correspondences without knowing the transformation. The elegance of ICP lies in the way it solves both problems simultaneously through alternating optimization.' },

  { type: 'formula', latex: '\\min_{R, t} \\sum_{i=1}^{n} \\lVert (R p_i + t) - x_{j(i)} \\rVert^2' },

  { type: 'paragraph', zh: '其中 x_{j(i)} 是最近邻。', en: 'where x_{j(i)} is the point in the target point cloud X that is closest to the transformed source point (R p_i + t). In other words, for each source point p_i, we first apply the currently estimated transformation, then find its nearest neighbor in the target point cloud, and use these nearest neighbors to evaluate the quality of the current transformation. The nearest neighbor relationship in this formula changes at every step, because updating R and t changes the position of each source point in space.' },

  { type: 'definition', term: '最近邻 (Nearest Neighbor)', enTerm: 'Nearest Neighbor', zh: '给定点 q 和点集 X，最近邻是 X 中与 q 距离最小的点。', en: 'Given a point q and a point set X, the nearest neighbor of q in X is the point in X with the smallest Euclidean distance to q. Denoted NN(q, X) = argmin_{x∈X} ||q - x||.' },

  // =========================================================================
  // 2. Algorithm Overview
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-算法概览', zh: '算法概览', en: 'Algorithm Overview — The Beauty of Alternating Optimization' },

  { type: 'paragraph', zh: 'ICP 的核心是交替进行匹配和优化。', en: 'The core idea of ICP can be summarized in one sentence: alternate between "matching" and "optimization," with each step monotonically decreasing the alignment error. More specifically, each iteration of ICP consists of two main phases: first, under the current transformation estimate, find the nearest neighbor in the target point cloud for each source point (establish correspondences); then, based on these correspondences, solve for the optimal transformation that minimizes the mean squared error. These two steps alternate until the algorithm converges.' },

  { type: 'paragraph', zh: '为什么交替策略有效？因为误差序列单调递减。', en: 'Why does this alternating strategy work? The key reason is that the ICP error function is non-increasing at each iteration. Given the current transformation (R, t), we find the nearest neighbor for each source point, establishing correspondences. Then, given these correspondences, we solve for the optimal transformation (R*, t*), which by definition does not increase the error (since even keeping the transformation unchanged would maintain the same error). Therefore, the error sequence produced by ICP is monotonically decreasing, and since the error is bounded below (by zero), the algorithm must converge. Of course, it may converge to a local optimum rather than the global one — which is the fundamental reason ICP requires a good initialization.' },

  { type: 'callout', style: 'info', title: '单调收敛的重要性', enTitle: 'The Importance of Monotonic Convergence', zh: '单调收敛性意味着算法不会发散。', en: 'Monotonic convergence is one of the most elegant theoretical properties of ICP. It means you never need to worry about the algorithm "diverging" — each iteration either improves the alignment or at least does not make it worse. However, note that this does not guarantee finding the global optimum. A poor initial guess can cause the algorithm to converge to a wrong local minimum. In practice, ICP is typically used as a fine registration step following coarse registration (such as feature matching or RANSAC initialization).' },

  { type: 'paragraph', zh: '完整 ICP 分为五步：选择、匹配、加权与剔除、最小化和迭代。', en: 'The complete ICP algorithm can be decomposed into five steps: Selection, Matching, Weighting & Rejection, Minimization, and Iteration. We will now dive into each of these steps in detail.' },

  // =========================================================================
  // 3. Step 1: Selection
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-第一步-选择', zh: '第一步：选择', en: 'Step 1: Selection — Which Points Do We Use?' },

  { type: 'paragraph', zh: '选择步骤往往被忽略，但实际影响显著。', en: 'In many descriptions of ICP, the "selection" step is often glossed over or even ignored entirely. However, in practice, which source points are selected to participate in matching and optimization has a significant impact on both speed and accuracy. Not all points are created equal — some lie on flat regions (like a wall surface) and contain limited information, while others lie at corners or edges (like the edge of an object) and contain rich geometric information. A well-designed point selection strategy can improve both registration accuracy and computational efficiency.' },

  { type: 'heading', level: 3, zh: '均匀随机采样', en: 'Uniform Random Sampling' },

  { type: 'paragraph', zh: '随机选择源点的一个子集，每个点等概率。', en: 'The simplest selection strategy is to randomly select a subset of points from the source point cloud, where each point has an equal probability of being selected. This method is simple to implement and computationally inexpensive, but its drawback is that it ignores the spatial structure of the point cloud — it might select many points from dense regions while selecting none from sparse regions. Random sampling is typically used with a sampling ratio parameter, such as selecting 20% of the source points. This ratio serves as a trade-off parameter between computational efficiency and registration accuracy.' },

  { type: 'heading', level: 3, zh: '均匀间隔采样', en: 'Uniform Strided Sampling' },

  { type: 'paragraph', zh: '按固定间隔采样，覆盖更均匀，但可能引入偏置。', en: 'Uniform strided sampling (also called subsampling at a fixed stride) selects points at a fixed interval in the storage order. For example, setting stride k=5 means selecting 1 out of every 5 points. This method covers the point cloud more uniformly than random sampling, provided that the order of points in the dataset is effectively random. If the acquisition process introduces systematic biases in point ordering (such as scan-line ordering), strided sampling may introduce bias. This strategy is best suited for data that has been randomly shuffled.' },

  { type: 'heading', level: 3, zh: '使用全部点', en: 'Using All Points' },

  { type: 'paragraph', zh: '原始 ICP 论文使用全部点，理论上最精确但计算最昂贵。', en: 'The original ICP paper used all points in the source cloud for matching and optimization. This approach is the most accurate in theory — it uses all available information — but is the most computationally expensive. For large-scale point clouds containing hundreds of thousands or even millions of points, searching for nearest neighbors for all points in each iteration is impractical. Modern implementations typically use all points only when the point cloud is small (e.g., fewer than 1000 points). In most practical scenarios, sampling is necessary.' },

  { type: 'callout', style: 'bordered', title: '选择策略的影响', enTitle: 'Impact of Selection Strategy', zh: '选择策略是计算效率和鲁棒性之间的权衡。', en: 'The selection strategy is fundamentally a trade-off between computational efficiency and registration robustness. Using fewer points can dramatically improve speed — the nearest neighbor search time per iteration is proportional to the number of source points. However, too few points can make the optimization problem underdetermined, especially in scenes with simple geometry (e.g., containing only planar surfaces). A common rule of thumb is to select 500-2000 points as input to ICP.' },

  { type: 'space' },

  // =========================================================================
  // 4. Step 2: Matching
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-第二步-匹配', zh: '第二步：匹配', en: 'Step 2: Matching — Who Corresponds to Whom?' },

  { type: 'paragraph', zh: '匹配是最核心和最耗时的步骤。', en: 'Matching is the most central and most time-consuming step of ICP. Given the current transformed positions of the source points, we need to find their nearest neighbors in the target point cloud. This "nearest neighbor" assumption is the most fundamental assumption of ICP: we consider the spatially closest points to be physically corresponding points. This assumption is reasonable when the point clouds are already roughly aligned, but can be completely wrong when the initial alignment is poor.' },

  { type: 'heading', level: 3, zh: '最近邻搜索', en: 'Nearest Neighbor Search' },

  { type: 'paragraph', zh: '暴力搜索的复杂度是 O(nm)，大点云不可接受。', en: 'The most straightforward approach to nearest neighbor search is brute-force search: compute the distance between each source point and every target point, then take the minimum. For a problem with n source points and m target points, brute-force search has a time complexity of O(nm), which becomes unacceptable for large point clouds. Fortunately, there are much better data structures to accelerate this search process.' },

  { type: 'heading', level: 3, zh: 'KD-Tree 加速', en: 'KD-Tree Acceleration' },

  { type: 'paragraph', zh: 'KD-Tree 将搜索复杂度从 O(m) 降低到 O(log m)。', en: 'A KD-Tree (k-dimensional tree) is a binary tree data structure for organizing points in a high-dimensional space. Its construction is analogous to a generalization of binary search trees: at each level, it selects a dimension, splits the space into two subspaces, and recursively builds the left and right subtrees. When searching for nearest neighbors, the KD-Tree uses the spatial partitioning information for pruning — if all points in a subspace are farther than the current best known nearest neighbor, that subspace is skipped entirely.' },

  { type: 'paragraph', zh: '对于包含 10 万个点的目标点云，KD-Tree 只需约 17 次比较。', en: 'A KD-Tree can reduce the complexity of nearest neighbor search from O(m) to O(log m) (on average), which is a dramatic improvement. For a target point cloud containing 100,000 points, brute-force search requires 100,000 distance comparisons, while a KD-Tree needs only about 17 comparisons. Building the KD-Tree itself requires O(m log m) time, but this only needs to be done once at the beginning of the algorithm and can be reused across all iterations.' },

  { type: 'heading', level: 3, zh: '距离阈值过滤', en: 'Distance Thresholding' },

  { type: 'paragraph', zh: '拒绝距离过大的匹配对，防止虚假对应误导优化。', en: 'In many cases, some source points may not have a reasonable correspondence in the target point cloud — for instance, they lie in non-overlapping regions. Keeping these spurious correspondences would mislead the transformation solver. Distance thresholding is a simple approach to handling this: if the nearest neighbor distance exceeds a preset threshold d_max, the match pair is rejected. In other words, only sufficiently close matches are considered reliable. The choice of this threshold depends on the point cloud scale, noise level, and overlap ratio.' },

  { type: 'formula', latex: '\\operatorname{Match}(p_i) = \\begin{cases} \\arg\\min_{x \\in X} \\lVert p_i - x \\rVert & \\text{if } \\min \\lVert p_i - x \\rVert < d_{\\max} \\ \\text{rejected} & \\text{otherwise} \\end{cases}' },

  { type: 'paragraph', zh: '距离阈值过滤是最简单但最有效的异常值处理手段之一。', en: 'Distance thresholding is the simplest yet one of the most effective outlier handling techniques in ICP. In practice, d_max can be set as a fixed absolute distance or as a relative value related to the average point spacing of the point cloud. Adaptive distance thresholds (such as thresholds based on current error statistics) often perform better.' },

  { type: 'space' },

  // =========================================================================
  // 5. Step 3: Weighting & Rejection
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-第三步-加权与剔除', zh: '第三步：加权与剔除', en: 'Step 3: Weighting & Rejection — Not All Matches Are Trustworthy' },

  { type: 'paragraph', zh: '有些匹配可靠，有些不可靠。加权让我们控制每种匹配的影响。', en: 'After establishing matching correspondences, we need to decide the "importance" of each match in the subsequent optimization. Not all matches are equally reliable — some have very small distances and are almost certainly correct correspondences; others have larger distances and are only marginally reasonable. The weighting and rejection step allows us to adjust the influence of each match on the transformation solution based on its quality.' },

  { type: 'heading', level: 3, zh: '均匀加权', en: 'Uniform Weights' },

  { type: 'paragraph', zh: '所有匹配权重相同，实现简单，但对离群点敏感。', en: 'The simplest weighting scheme is to assign the same weight to all matches. This means each match contributes equally to the transformation solution, regardless of its matching distance. Uniform weighting is the simplest to implement and works well when data quality is high and outliers are few. However, in the presence of significant outliers or non-uniform noise, uniform weighting allows "bad" and "good" matches to influence the result equally.' },

  { type: 'heading', level: 3, zh: '距离加权', en: 'Distance-Based Weighting' },

  { type: 'paragraph', zh: '距离小的匹配获得高权重。常用倒数加权、高斯加权等。', en: 'Distance-based weighting assigns weights according to the matching distance: matches with small distances receive high weights, while matches with large distances receive low weights. Common weighting functions include inverse weighting (w_i = 1/d_i), Gaussian weighting (w_i = exp(-d_i²/σ²)), and linear decay weighting. The intuition behind distance-based weighting is: if two points are very close, they are likely to be true correspondences and should therefore have greater influence on the transformation solution. Matches with large distances are more likely to be incorrect correspondences and should be suppressed.' },

  { type: 'heading', level: 3, zh: '修剪', en: 'Trimming — Discarding the Worst Matches' },

  { type: 'paragraph', zh: '直接丢弃一定比例的最差匹配，如 Trimmed ICP。', en: 'Trimming is a more aggressive approach: it directly discards a certain percentage of the worst matches. For example, setting the trimming ratio to 20% means that in each iteration, after sorting the matches by distance, only the 80% of matches with the smallest distances are retained, and the worst 20% are discarded. An extreme form of this approach is called Trimmed ICP, which performs exceptionally well in scenarios with a large number of outliers. The trimming ratio is a critical parameter — setting it too high discards useful information, while setting it too low fails to effectively exclude outliers.' },

  { type: 'callout', style: 'warning', title: '离群点的破坏力', enTitle: 'The Destructive Power of Outliers', zh: '单个离群点可能将整个变换估计拉偏。', en: 'In ICP, a single bad match given too much weight can "pull" the entire transformation estimate off course. Imagine having 100 excellent matches and one terrible outlier match. If the outlier is included, the optimal rotation could be shifted by several degrees. This is why good ICP implementations do not rely solely on least squares — they actively detect and suppress the influence of outliers. Robust loss functions (such as the Huber kernel or Tukey kernel) can automatically reduce the weight of large-error matches.' },

  { type: 'space' },

  // =========================================================================
  // 6. Step 4: Minimization
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-第四步-最小化', zh: '第四步：最小化', en: 'Step 4: Minimization — How to Solve for the Optimal Transformation?' },

  { type: 'paragraph', zh: '有了加权匹配后，求解最优旋转和平移。两种方法：SVD 和四元数。', en: 'With the weighted matching correspondences in hand, we can now solve for the rotation R and translation t that minimize the weighted mean squared error. This is the "optimization" phase of ICP. There are two classic approaches to solving this problem: the SVD-based method and the quaternion-based method. Both approaches leverage the "centroid trick" — decoupling the rotation and translation and solving for each separately.' },

  { type: 'paragraph', zh: '质心技巧：最优平移完全由最优旋转决定。', en: 'The key insight of the centroid trick is that the optimal translation is completely determined once the optimal rotation is known. Specifically, once the optimal rotation R* is found, the optimal translation is the target centroid minus the rotated source centroid:' },

  { type: 'formula', latex: 't^{*} = \\mu_{Q} - R^{*} \\cdot \\mu_{P}, \\quad \\text{where} \\quad \\mu_{P} = \\frac{1}{n}\\sum p_i,\; \\mu_{Q} = \\frac{1}{n}\\sum q_i' },

  { type: 'paragraph', zh: '原问题被简化为只需求解旋转 R*。这正是第四章的内容。', en: 'This reduces the original problem to finding the rotation R* that minimizes the error, with the translation computed directly by substituting R*. This is precisely the topic that Chapter 4 will explore in detail — whether through SVD decomposition or quaternion eigenvalue decomposition, both aim to solve this "pure rotation" subproblem. The SVD method directly computes the singular value decomposition of the covariance matrix, while the quaternion method transforms it into a 4×4 matrix eigenvalue problem.' },

  // =========================================================================
  // 7. Step 5: Iteration & Convergence
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-第五步-迭代与收敛', zh: '第五步：迭代与收敛', en: 'Step 5: Iteration & Convergence Criteria' },

  { type: 'paragraph', zh: '检查收敛的三种常用标准。', en: 'After solving for the optimal transformation in the current iteration, we apply it to the source point cloud and check whether the algorithm has converged. If not, we return to the "matching" step with the new transformation and begin the next iteration. There are three commonly used convergence criteria:' },

  { type: 'bullet-list', items: [
    { zh: '最大迭代次数：通常设 20-50 次。', en: 'Maximum iterations: A hard upper limit (typically 20-50 iterations) prevents the algorithm from running indefinitely. This is the simplest stopping condition. Regardless of whether the error is still decreasing, the algorithm stops after reaching the maximum iteration count.' },
    { zh: '误差变化阈值：误差变化小于 ε 时停止。', en: 'Error delta threshold: Stops when the change in mean squared error between two consecutive iterations falls below a threshold ε. This reflects that the error has stabilized and further iterations would provide little benefit.' },
    { zh: '变换变化阈值：旋转和平移变化都很小时停止。', en: 'Transform delta threshold: Stops when both the rotation and translation changes between consecutive iterations are very small. This directly checks whether the algorithm is still modifying its estimate.' },
  ] },

  { type: 'paragraph', zh: '通常组合多个判据使用。ICP 收敛速度通常是指数级的。', en: 'In practice, multiple criteria are typically combined: for example, stop when the error change is below ε or when the maximum iteration count is reached. This ensures both convergence accuracy and freedom from infinite loops. It is worth noting that the convergence rate of ICP is typically exponential — the first few iterations produce large changes, while later iterations make progressively finer adjustments. This is why ICP can usually achieve satisfactory results within 10-20 iterations.' },

  { type: 'space' },

  // =========================================================================
  // 8. Full Algorithm Pseudocode
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-完整伪代码', zh: '完整伪代码', en: 'Complete Pseudocode' },

  { type: 'paragraph', zh: '下面给出了 ICP 算法的完整伪代码。', en: 'Below is the complete pseudocode for the ICP algorithm. While the specific implementation of each step may vary, this framework covers the core ICP pipeline. Note that lines 5-8 show the core "match-optimize" alternating loop.' },

  { type: 'code-block', language: 'text', code: `ICP(P, X):
  Input: source cloud P, target cloud X
  Output: rotation R, translation t

  R = I, t = 0
  error_prev = +inf

  for iter = 1 to max_iter:
    P_sampled = selectSubset(P)
    Q = empty list
    for each p in P_sampled:
      q = nearestNeighbor(R p + t, X)
      if distance(p, q) < d_max:
        Q.append(q)
    weights = computeWeights(P_sampled, Q)
    R_new, t_new = minimize(P_sampled, Q, weights)
    R = R_new * R
    t = R_new * t + t_new
    error = computeError(P_sampled, Q)
    if |error - error_prev| < epsilon: break
    error_prev = error
  return R, t` },

{ type: 'paragraph', zh: '注意变换以组合方式更新。', en: 'The pseudocode clearly shows how the five steps of ICP work together in an outer loop. Note that the transformation is updated in a compositional manner: the new rotation R_new is left-multiplied with the current rotation (because R_new is an increment in the current coordinate frame), and the translation is also updated incrementally. This update scheme ensures that each iteration builds upon the previous one.' },

  // =========================================================================
  // 9. Interactive 3D
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-交互式三维演示', zh: '交互式三维演示', en: 'Interactive 3D Demo' },

  { type: 'paragraph', zh: '下面的 3D 场景展示了 ICP 的逐步执行过程。', en: 'The 3D scene below demonstrates the step-by-step execution of the ICP algorithm. Red points represent the source point cloud, and blue points represent the target point cloud. Each time you click "Step," the algorithm performs one complete match-optimize iteration: green line segments connect the currently matched point pairs. You can observe that as iterations progress, the red point cloud gradually moves toward the blue point cloud, and the green match lines become shorter — indicating that the alignment error is progressively decreasing.' },

  { type: 'paragraph', zh: '使用"播放"按钮连续观察收敛过程，"重置"恢复初始位置。', en: 'Use the "Play" button to execute iterations continuously and observe the full convergence process. The "Reset" button restores the source point cloud to its initial position, allowing you to re-watch the entire registration process. The upper-left corner displays the current iteration number and mean squared error — notice how the error decreases monotonically.' },

  { type: 'canvas', id: 'ch3-visualizer', height: '480px' },

  { type: 'paragraph', zh: '观察绿色匹配线的变化模式，理解从"粗略对应"到"精确对应"的演变。', en: 'Observe the changing pattern of the green match lines carefully. In the initial iterations, the match lines are long and messy — because the source and target clouds are far apart, and the nearest neighbor relationships are crude. As iterations progress, the match lines become shorter and more organized — the nearest neighbor relationships increasingly approach the true correspondences. This evolution from "rough correspondence" to "precise correspondence" is a direct visualization of ICP\'s alternating optimization strategy.' },

  // =========================================================================
  ];

export const html = `
<div lang="zh" class="lang-content">${buildContent(zhBlocks, 'zh')}
</div>
<div lang="en" class="lang-content" style="display:none">${buildContent(enBlocks, 'en')}
</div>
<div class="control-panel">
  <span><span data-i18n="label-iter">迭代: </span><strong id="ch3-iter-disp">0</strong></span>
  <span><span data-i18n="label-error">误差: </span><strong id="ch3-error-disp">—</strong></span>
  <button id="ch3-reset" data-i18n="btn-reset">重置</button>
  <button id="ch3-step" data-i18n="btn-step">单步</button>
  <button id="ch3-play" data-i18n="btn-play">播放</button>
  <label data-i18n="label-threshold">阈值：</label>
  <input type="range" id="ch3-threshold" min="0.1" max="2.0" value="1.0" step="0.05">
  <label><input type="checkbox" id="ch3-show-kdtree"> <span data-i18n="label-kdtree">KD-Tree</span></label>
</div>
<pre id="ch3-rt-display" style="font-family:monospace;font-size:12px;color:var(--text-secondary);margin-top:8px;"></pre>
`;

let ch3Viz = null;
let ch3Engine = null;
let ch3Src = null;
let ch3Tgt = null;
let ch3Playing = false;
let ch3Timer = null;

export function init() {
  if (ch3Viz) { ch3Viz.dispose(); ch3Viz = null; }
  if (ch3Timer) { clearInterval(ch3Timer); ch3Timer = null; }
  ch3Playing = false;

  Promise.all([
    import('../viz/scene.js').then(m => m.IcpVisualizer),
    import('../icp/base.js').then(m => m.IcpBase),
    import('../data/models.js').then(m => ({ gB: m.generateBunny, tP: m.transformPoints })),
    import('../math/matrix.js').then(m => ({ eTM: m.eulerToMatrix })),
  ]).then(([IcpVisualizer, IcpBase, models, math]) => {
    ch3Viz = new IcpVisualizer('ch3-visualizer');
    ch3Src = models.gB(400);
    const R_init = math.eTM([35, 25, 15]);
    ch3Tgt = models.tP(ch3Src, R_init, [1.0, 0.6, 0.4], 0.02);
    ch3Engine = new IcpBase();
    ch3Engine.setData(ch3Src, ch3Tgt);
    ch3Viz.addSourcePoints(ch3Src, 0xFF6B6B, 0.07);
    ch3Viz.addTargetPoints(ch3Tgt, 0x4488ff, 0.07);

    document.getElementById('ch3-reset').addEventListener('click', ch3Reset);
    document.getElementById('ch3-step').addEventListener('click', ch3Step);
    document.getElementById('ch3-play').addEventListener('click', ch3TogglePlay);

    const thresholdSlider = document.getElementById('ch3-threshold');
    if (thresholdSlider) {
      thresholdSlider.addEventListener('input', ch3UpdateDisplay);
    }

    const kdtreeCheckbox = document.getElementById('ch3-show-kdtree');
    if (kdtreeCheckbox) {
      kdtreeCheckbox.addEventListener('change', ch3UpdateKDTree);
    }

    ch3UpdateRTDisplay();
  });
}

function _ch3IsZh() {
  const enDiv = document.querySelector('[lang="en"]');
  return !enDiv || window.getComputedStyle(enDiv).display === 'none';
}

function ch3Reset() {
  if (ch3Timer) { clearInterval(ch3Timer); ch3Timer = null; }
  ch3Playing = false;
  if (!ch3Engine) return;
  ch3Engine.reset();
  ch3Viz.clearSource();
  ch3Viz.addSourcePoints(ch3Src, 0xFF6B6B, 0.07);
  ch3Viz.clearMatchLines();
  ch3Viz.clearLines();
  const iterEl = document.getElementById('ch3-iter-disp');
  const errEl = document.getElementById('ch3-error-disp');
  if (iterEl) iterEl.textContent = '0';
  if (errEl) errEl.textContent = '—';
  const playBtn = document.getElementById('ch3-play');
  if (playBtn) playBtn.textContent = _ch3IsZh() ? '播放' : 'Play';
  ch3UpdateRTDisplay();
  ch3UpdateKDTree();
}

function ch3Step() {
  if (!ch3Engine || ch3Engine.converged) return;
  const result = ch3Engine.step();
  ch3Viz.clearSource();
  ch3Viz.addSourcePoints(ch3Engine.transformedPoints, 0xFF6B6B, 0.07);
  const iterEl = document.getElementById('ch3-iter-disp');
  const errEl = document.getElementById('ch3-error-disp');
  if (iterEl) iterEl.textContent = ch3Engine.iteration || 0;
  if (errEl) errEl.textContent = result.error ? result.error.toFixed(5) : '—';
  ch3UpdateDisplay();
}

function ch3TogglePlay() {
  const playBtn = document.getElementById('ch3-play');
  if (!playBtn) return;
  if (ch3Playing) {
    ch3Playing = false;
    if (ch3Timer) { clearInterval(ch3Timer); ch3Timer = null; }
    playBtn.textContent = _ch3IsZh() ? '播放' : 'Play';
    return;
  }
  ch3Playing = true;
  playBtn.textContent = '⏸';
  ch3Timer = setInterval(() => {
    if (!ch3Engine || ch3Engine.converged || (ch3Engine.iteration || 0) >= 50) {
      clearInterval(ch3Timer);
      ch3Timer = null;
      ch3Playing = false;
      playBtn.textContent = _ch3IsZh() ? '播放' : 'Play';
      return;
    }
    ch3Step();
  }, 600);
}

function ch3UpdateDisplay() {
  const thresholdSlider = document.getElementById('ch3-threshold');
  const threshold = thresholdSlider ? parseFloat(thresholdSlider.value) : 1.0;

  // Filter correspondences by threshold
  const pairs = [];
  const distances = [];
  for (const c of (ch3Engine.correspondences || [])) {
    if (c.distance <= threshold) {
      pairs.push([c.source, c.target]);
      distances.push(c.distance);
    }
  }

  ch3Viz.clearMatchLines();
  if (pairs.length > 0) {
    ch3Viz.addColoredMatchLines(pairs, distances, threshold);
  }

  ch3UpdateRTDisplay();
}

function ch3UpdateRTDisplay() {
  const el = document.getElementById('ch3-rt-display');
  if (!el || !ch3Engine) return;
  const R = ch3Engine.R;
  const t = ch3Engine.t;
  const fmt = (v) => v.toFixed(4);
  el.textContent =
    'R = [[' + fmt(R[0][0]) + ', ' + fmt(R[0][1]) + ', ' + fmt(R[0][2]) + '],\n' +
    '     [' + fmt(R[1][0]) + ', ' + fmt(R[1][1]) + ', ' + fmt(R[1][2]) + '],\n' +
    '     [' + fmt(R[2][0]) + ', ' + fmt(R[2][1]) + ', ' + fmt(R[2][2]) + ']]\n' +
    't = [' + fmt(t[0]) + ', ' + fmt(t[1]) + ', ' + fmt(t[2]) + ']';
}

function ch3UpdateKDTree() {
  const checkbox = document.getElementById('ch3-show-kdtree');
  const show = checkbox ? checkbox.checked : false;

  ch3Viz.clearLines();

  if (!show || !ch3Engine || !ch3Engine.kdtree || !ch3Engine.kdtree.root) return;

  const planes = [];
  collectKDTreePlanes(ch3Engine.kdtree.root, 0, 2, planes);

  const colors = [0x6C5CE7, 0x00cec9, 0xfdcb6e];
  for (const p of planes) {
    const center = [0, 0, 0];
    center[p.axis] = p.point[p.axis];
    const normal = [0, 0, 0];
    normal[p.axis] = 1;
    ch3Viz.addPlane(center, normal, 5, colors[Math.min(p.depth, 2)], 0.12);
  }
}

function collectKDTreePlanes(node, depth, maxDepth, planes) {
  if (!node || depth > maxDepth) return;
  planes.push({ point: node.point, axis: node.axis, depth });
  collectKDTreePlanes(node.left, depth + 1, maxDepth, planes);
  collectKDTreePlanes(node.right, depth + 1, maxDepth, planes);
}
