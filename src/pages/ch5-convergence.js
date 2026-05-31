import { buildContent } from '../renderer.js';

const zhBlocks = [
  { type: 'chapter-header', number: '第五章', enNumber: 'Chapter 5', title: '收敛性分析', enTitle: 'Convergence Analysis', subtitle: 'ICP 为什么收敛？收敛到何处？如何加速？', enSubtitle: 'Why does ICP converge? Where does it converge? How to accelerate it?' },

  // =========================================================================
  // 1. Monotonic Convergence  { type: 'heading', level: 2, id: 'sec-单调收敛证明', zh: '单调收敛证明', en: 'Monotonic Convergence Proof' },

  { type: 'toc', items: [
    { id: 'sec-收敛速度', zh: '收敛速度', en: 'Rate of Convergence' },
    { id: 'sec-局部最小值与全局最小值', zh: '局部最小值与全局最小值', en: 'Local vs Global Minima' },
    { id: 'sec-实用的收敛判据', zh: '实用的收敛判据', en: 'Practical Convergence Criteria' },
    { id: 'sec-交互式演示-收敛路径可视化', zh: '交互式演示：收敛路径可视化', en: 'Interactive Demo: Visualizing the Convergence Path' },
    { id: 'sec-练习', zh: '练习', en: 'Exercises' },
  ] },

  { type: 'paragraph', zh: 'ICP 算法最优雅的性质之一就是它的单调收敛性。Besl 和 McKay 在 1992 年的原始论文中给出了一个简洁而有力的证明：ICP 算法在每次迭代中产生的误差序列是单调非增的，并且这个序列必然收敛到一个局部最小值。这个保证使得 ICP 成为一个可靠和可预测的配准算法。', en: 'One of the most elegant properties of the ICP algorithm is its monotonic convergence. In their seminal 1992 paper, Besl and McKay provided a concise yet powerful proof: the error sequence produced by ICP across iterations is monotonically non-increasing, and this sequence is guaranteed to converge to a local minimum. This guarantee makes ICP a reliable and predictable registration algorithm.' },

  { type: 'paragraph', zh: '证明的核心基于 ICP 两个步骤的交替性质。设 e_k 表示第 k 次迭代结束时的配准误差（即变换后的源点云与目标点云之间的均方距离）。我们考虑从 e_k 到 e_{k+1} 的转变过程：', en: 'The core of the proof relies on the alternating nature of ICP\'s two steps. Let e_k denote the registration error at the end of iteration k (i.e., the mean squared distance between the transformed source cloud and the target cloud). Let us trace the transition from e_k to e_{k+1}:' },

  { type: 'paragraph', zh: '第一步：匹配步骤。在第 k 次迭代结束时，我们有一个变换估计 (R_k, t_k)。在进入第 k+1 次迭代的匹配步骤时，我们为每个变换后的源点找到目标点云中的最近邻点。这个匹配步骤本身会保持误差不变——它只是建立对应关系，并不会改变点的位置。但是，如果匹配步骤找到了新的对应点（特别是当源点云移动后，某些点可能找到比之前更近的目标点），那么这些新的对应关系可能会使当前变换下的误差与之前相同或更小。换句话说，匹配步骤"重新评估"了在当前变换下，用新的对应关系计算出的误差。', en: 'Step one: the matching step. At the end of iteration k, we have a transformation estimate (R_k, t_k). When entering the matching step of iteration k+1, we find for each transformed source point its nearest neighbor in the target cloud. This matching step itself does not change the point positions — it only establishes correspondences. However, if the matching step finds new correspondences (particularly after the source cloud has moved, some points may find closer target points than before), then these new correspondences may yield an error that is the same as or smaller than before when computed under the current transformation. In other words, the matching step "re-evaluates" what error the current transformation would produce under the updated correspondences.' },

  { type: 'paragraph', zh: '第二步：最小化步骤。给定匹配步骤输出的对应关系 {(p_i, q_i)}，最小化步骤求解最优变换 (R_{k+1}, t_{k+1})，使配准误差达到最小。由构造方式可知，这个新变换的误差必然小于或等于匹配步骤输入的误差——因为如果找不到更好的变换，保持上一轮的变换不变至少不会使误差增加。', en: 'Step two: the minimization step. Given the correspondences {(p_i, q_i)} output by the matching step, the minimization step solves for the optimal transformation (R_{k+1}, t_{k+1}) that minimizes the registration error. By construction, the error of this new transformation must be less than or equal to the error that was input to the matching step — because if no better transformation can be found, simply keeping the previous transformation would not increase the error.' },

  { type: 'paragraph', zh: '将两个步骤结合起来：匹配步骤弱减小（或保持）误差，最小化步骤严格减小（或保持）误差。因此 e_{k+1} ≤ e_k，即误差序列单调非增。由于配准误差以零为下界（两片点云完全重合时误差为零），这个单调递减的有界序列必然收敛。', en: 'Combining the two steps: the matching step weakly decreases (or maintains) the error, and the minimization step strictly decreases (or maintains) the error. Therefore e_{k+1} ≤ e_k, meaning the error sequence is monotonically non-increasing. Since the registration error is bounded below by zero (when the two point clouds coincide perfectly), this monotonically decreasing bounded sequence must converge.' },

  { type: 'formula', latex: 'e_{k+1} \\le e_k, \\quad \\lim_{k \\to \\infty} e_k = e^{*} \\ge 0' },

  { type: 'notation', symbols: [
    { symbol: 'e_k', zh: '第 k 次迭代的配准误差', en: 'Registration error at iteration k' },
    { symbol: 'e_{k+1}', zh: '第 k+1 次迭代的配准误差', en: 'Registration error at iteration k+1' },
    { symbol: '≤', zh: '小于或等于——误差不会增加', en: 'Less than or equal — error does not increase' },
    { symbol: 'lim_{k→∞} e_k', zh: '无穷迭代后的误差极限值', en: 'Error limit as iterations → ∞' },
    { symbol: 'e*', zh: '收敛后的最终误差', en: 'Final error after convergence' },
    { symbol: '≥ 0', zh: '误差始终非负(0=完美对齐)', en: 'Error is always ≥ 0 (0 = perfect)' },
  ] },

  { type: 'callout', style: 'success', title: '证明的精髓', enTitle: 'Essence of the Proof', zh: 'ICP 的收敛性证明依赖于一个简单而强大的观察：交替执行的每一步都不会使情况变得更糟。匹配步骤要么找到更好的对应（降低误差），要么保持现有对应不变；最小化步骤要么找到更优的变换（降低误差），要么保持现有变换不变。这种"不会更差"的性质保证了单调收敛。', en: 'ICP\'s convergence proof relies on a simple yet powerful observation: neither of the alternating steps can make things worse. The matching step either finds better correspondences (reducing error) or keeps the existing ones; the minimization step either finds a better transformation (reducing error) or keeps the existing one. This "can\'t get worse" property guarantees monotonic convergence.' },

  { type: 'space' },

  // =========================================================================
  // 2. Rate of Convergence
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-收敛速度', zh: '收敛速度', en: 'Rate of Convergence' },

  { type: 'paragraph', zh: '知道了 ICP 会收敛只是一个开始——在实际应用中，我们更关心它收敛得有多快。收敛速度决定了我们需要运行多少次迭代才能达到满意的配准精度，这直接影响计算效率。', en: 'Knowing that ICP converges is just the beginning — in practice, we care more about how fast it converges. The convergence rate determines how many iterations we need to run to achieve satisfactory registration accuracy, which directly impacts computational efficiency.' },

  { type: 'heading', level: 3, zh: '线性收敛阶段', en: 'Linear Convergence Phase' },

  { type: 'paragraph', zh: '在大部分迭代过程中，ICP 表现出线性收敛的特性。这意味着误差近似以恒定的比例因子逐次减小：', en: 'During most of the iteration process, ICP exhibits linear convergence. This means the error decreases approximately by a constant factor from one iteration to the next:' },

  { type: 'formula', latex: 'e_{k+1} \\approx \\rho \\cdot e_k, \\quad 0 < \\rho < 1' },

  { type: 'paragraph', zh: '其中 ρ 是收敛因子，决定了每次迭代误差降低的比例。ρ 越接近 0，收敛越快；ρ 越接近 1，收敛越慢。ρ 的具体数值取决于多个因素：点云的几何形状、初始对齐的质量、噪声水平、以及匹配的准确性。对于典型的良性场景（良好初始化、丰富几何特征），ρ 通常在 0.3 到 0.7 之间，这意味着大约 10-20 次迭代就可以将误差降低到初始值的千分之一以下。', en: 'where ρ is the convergence factor, determining the fraction by which error is reduced each iteration. The closer ρ is to 0, the faster the convergence; the closer ρ is to 1, the slower the convergence. The precise value of ρ depends on multiple factors: the geometric shape of the point clouds, the quality of initial alignment, noise level, and matching accuracy. For typical benign scenarios (good initialization, rich geometric features), ρ is usually between 0.3 and 0.7, meaning about 10-20 iterations suffice to reduce the error to below one-thousandth of its initial value.' },

  { type: 'paragraph', zh: '收敛因子 ρ 与数据本身有深刻的关系。如果点云的表面曲率丰富（如兔子的耳朵、鼻子等部位），匹配步骤能提供强烈的约束，ρ 就会很小，收敛很快。相反，如果点云是平坦的表面（如一面墙），匹配步骤无法提供足够的方向约束，ρ 接近 1，收敛极慢——这就是"滑动"问题（sliding problem）。', en: 'The convergence factor ρ has a deep relationship with the data itself. If the point cloud surface has rich curvature (such as the ears and nose of a bunny), the matching step provides strong constraints, ρ is small, and convergence is fast. Conversely, if the point cloud is a flat surface (like a wall), the matching step cannot provide sufficient directional constraints, ρ is close to 1, and convergence is extremely slow — this is the "sliding problem."' },

  { type: 'heading', level: 3, zh: '局部二次收敛', en: 'Local Quadratic Convergence' },

  { type: 'paragraph', zh: '当 ICP 接近收敛时（即变换已经非常接近真实值），收敛速度可能会从线性提升到二次收敛。这意味着误差以平方速度减小：', en: 'When ICP approaches convergence (i.e., the transformation is already very close to the true value), the convergence rate may improve from linear to quadratic. This means the error decreases at a squared rate:' },

  { type: 'formula', latex: 'e_{k+1} \\approx C \\cdot e_k^2' },

  { type: 'paragraph', zh: '二次收敛的发生是有条件的：要求点云在收敛邻域内局部可微，且最近邻对应关系在变换的微小变化下保持稳定。在二次收敛阶段，一旦误差降低到某个阈值以下（比如 1e-4），只需要额外几次迭代就能达到机器精度。这对于高精度配准应用（如医学图像导航）至关重要，但对于大多数视觉应用来说，这种超高精度是不必要的。', en: 'Quadratic convergence occurs under specific conditions: the point cloud surface must be locally differentiable in the convergence neighborhood, and the nearest-neighbor correspondences must remain stable under small changes in the transformation. During the quadratic phase, once the error falls below a certain threshold (say 1e-4), only a few additional iterations are needed to reach machine precision. This is critical for high-precision registration applications (such as medical image navigation), though such extreme precision is unnecessary for most visual applications.' },

  { type: 'definition', term: '收敛因子 ρ', enTerm: 'Convergence Factor ρ', zh: '衡量 ICP 每次迭代误差降低比例的指标。ρ 越接近 0，收敛越快。ρ 由点云的几何特征和初始对齐质量共同决定。', en: 'A metric measuring the fraction by which ICP error is reduced each iteration. The closer ρ is to 0, the faster the convergence. ρ is determined jointly by the geometric features of the point cloud and the quality of initial alignment.' },

  { type: 'space' },

  // =========================================================================
  // 3. Local vs Global Minima
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-局部最小值与全局最小值', zh: '局部最小值与全局最小值', en: 'Local vs Global Minima' },

  { type: 'paragraph', zh: '理解 ICP 的收敛性保证有一个至关重要的限定条件：ICP 保证收敛到误差函数的**局部**最小值，而非**全局**最小值。这一点区别在实际应用中至关重要——一个收敛的 ICP 可能给出了一个完全错误的配准结果，而算法本身不会意识到这个错误。', en: 'There is a crucial qualifier to understanding ICP\'s convergence guarantee: ICP is guaranteed to converge to a **local** minimum of the error function, not the **global** minimum. This distinction is critical in practice — a converged ICP may produce a completely wrong registration, and the algorithm itself will not be aware of this error.' },

  { type: 'paragraph', zh: '为了理解为什么 ICP 只能找到局部最小值，我们需要考察误差函数的形状。配准误差作为一个关于变换参数（旋转和平移）的函数，是一个高度非凸的函数。这意味着它有很多"山谷"和"山峰"——多个局部最小值散布在整个参数空间中。ICP 的交替策略（匹配-最小化-匹配-最小化）本质上是一个迭代下降方法，它沿着误差面"向下"走，直到陷入最近的"山谷"底部。它并不会去探索参数空间的其他区域。', en: 'To understand why ICP can only find local minima, we need to examine the shape of the error function. The registration error, as a function of transformation parameters (rotation and translation), is a highly non-convex function. This means it has many "valleys" and "peaks" — multiple local minima scattered throughout the parameter space. ICP\'s alternating strategy (match-minimize-match-minimize) is essentially an iterative descent method: it walks "downhill" along the error surface until it falls into the nearest "valley" bottom. It does not explore other regions of the parameter space.' },

  { type: 'heading', level: 3, zh: 'ICP 何时陷入局部最小值？', en: 'When Does ICP Fall into Local Minima?' },

  { type: 'paragraph', zh: '以下几种典型情况会使 ICP 陷入局部最小值：', en: 'The following typical scenarios cause ICP to fall into local minima:' },

  { type: 'list', items: [
    { zh: '初始旋转过大：当源点云与目标点云之间的初始旋转角度超过 30°-40° 时，最近的"山谷"可能通向错误的局部最小值。例如，一个左右对称的物体可能被配准到镜像位置。', en: 'Large initial rotation: When the initial rotation between source and target point clouds exceeds 30°-40°, the nearest "valley" may lead to a wrong local minimum. For example, a left-right symmetric object might be registered to its mirror position.' },
    { zh: '对称性误导：如果物体具有对称性（如球体、圆柱体、旋转体），ICP 可能收敛到多个等价的局部最小值中的一个——虽然从误差角度看这些最小值同样"好"，但实际配准结果却是错误的。', en: 'Symmetry traps: If the object has symmetry (such as a sphere, cylinder, or rotational solid), ICP may converge to one of several equally valid local minima — while these minima are equally "good" from the error perspective, the actual registration result is incorrect.' },
    { zh: '重叠率过低：当两片点云只有很小一部分重叠时（例如低于 30%），非重叠区域的点会形成"虚假"的对应关系，将变换拉向错误的方向。', en: 'Low overlap: When the two point clouds have only a small overlap region (say below 30%), points in non-overlapping regions create "spurious" correspondences that pull the transformation in the wrong direction.' },
    { zh: '噪声和离群点过多：严重的噪声可能改变误差面的形状，使得全局最小值的位置发生偏移，或者使得原本清晰的局部最小值变得模糊和误导。', en: 'Excessive noise and outliers: Severe noise can alter the shape of the error surface, shifting the location of the global minimum, or making previously well-defined local minima fuzzy and misleading.' },
  ] },

  { type: 'heading', level: 3, zh: '多分辨率策略', en: 'Multi-Resolution Strategy' },

  { type: 'paragraph', zh: '避免陷入局部最小值的最有效策略之一是采用多分辨率（粗到精）的方法。这个策略模仿了人类视觉中的"先粗后精"处理方式：', en: 'One of the most effective strategies for avoiding local minima is the multi-resolution (coarse-to-fine) approach. This strategy mimics the "coarse-to-fine" processing in human vision:' },

  { type: 'list', items: [
    { zh: '第一步（粗配准）：对点云进行大幅降采样（例如只保留 5%-10% 的点），在低分辨率下运行 ICP。低分辨率下，误差面更加平滑，局部最小值更少——相当于你看一幅模糊的图片，只能看到大致的轮廓。', en: 'Step one (coarse registration): Heavily downsample the point clouds (e.g., keep only 5%-10% of points), and run ICP at low resolution. At low resolution, the error surface is smoother with fewer local minima — like looking at a blurry image where only the rough outline is visible.' },
    { zh: '第二步（逐步细化）：将粗配准的结果作为初始值，逐步增加点云的分辨率（每次增加采样率），在新的分辨率下继续优化。每一步都在前一步的基础上进行精细调整。', en: 'Step two (progressive refinement): Use the coarse registration result as initialization, gradually increase point cloud resolution (increase sampling rate each time), and continue optimization at each new resolution level. Each step performs fine-tuning on the basis of the previous step.' },
    { zh: '第三步（精配准）：在全分辨率下进行最终的 ICP 迭代，确保达到最高精度。', en: 'Step three (fine registration): Perform the final ICP iterations at full resolution to ensure the highest precision.' },
  ] },

  { type: 'paragraph', zh: '多分辨率策略非常有效，因为它利用了不同尺度下的误差面特性：低分辨率下全局结构清晰但细节模糊，高分辨率下细节精确但易受局部最小值影响。两者结合，既保证了找到好的初始方向，又保证了最终配准的精度。在实际应用中，3-4 个分辨率层级通常就足够了。', en: 'The multi-resolution strategy is highly effective because it leverages the characteristics of the error surface at different scales: at low resolution the global structure is clear but details are fuzzy, while at high resolution the details are precise but the surface is prone to local minima. Combining both approaches ensures both a good initial direction and high final accuracy. In practice, 3-4 resolution levels are usually sufficient.' },

  { type: 'callout', style: 'bordered', title: '交互演示', enTitle: 'Interactive Demo', zh: '在下面的 3D 场景中，你可以使用角度滑块设置不同的初始旋转角度，然后运行 ICP。观察当初始角度过大时，ICP 如何"自信地"收敛到一个完全错误的配准结果——这就是局部最小值问题最直观的展示。', en: 'In the 3D scene below, use the angle slider to set different initial rotation angles and run ICP. Observe how ICP "confidently" converges to a completely wrong registration when the initial angle is too large — this is the most intuitive demonstration of the local minimum problem.' },

  { type: 'space' },

  // =========================================================================
  // 4. Practical Convergence Criteria
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-实用的收敛判据', zh: '实用的收敛判据', en: 'Practical Convergence Criteria' },

  { type: 'paragraph', zh: '在实际工程中，我们不能无限地运行 ICP 迭代——我们需要一个明确的停止条件，在配准精度和计算时间之间取得平衡。以下是几种常用的收敛判据。', en: 'In real-world engineering, we cannot run ICP iterations indefinitely — we need a clear stopping criterion that balances registration accuracy against computation time. Here are several commonly used convergence criteria.' },

  { type: 'heading', level: 3, zh: '最大迭代次数', en: 'Maximum Iteration Count' },

  { type: 'paragraph', zh: '最简单直接的方法：设置一个硬性的迭代次数上限。对于大多数应用场景，20-50 次迭代就足够了。这个数字并非随意选取——基于前述的线性收敛分析，20 次迭代足以将误差降低数个数量级。如果 50 次迭代后仍然没有收敛，问题通常不在于 ICP 不够努力，而在于初始配准太差或数据质量太差。', en: 'The simplest and most direct method: set a hard upper bound on the number of iterations. For most application scenarios, 20-50 iterations are sufficient. This number is not arbitrary — based on the linear convergence analysis above, 20 iterations suffice to reduce error by several orders of magnitude. If convergence has not been achieved after 50 iterations, the problem is usually not that ICP did not try hard enough, but rather that the initial alignment is too poor or the data quality is too low.' },

  { type: 'heading', level: 3, zh: '误差变化量阈值', en: 'Error Delta Threshold' },

  { type: 'paragraph', zh: '当相邻两次迭代之间的误差变化量小于某个阈值时，可以认为算法已经收敛。标准阈值通常选择 1e-6：', en: 'When the change in error between two consecutive iterations falls below a certain threshold, the algorithm can be considered converged. A standard threshold is typically 1e-6:' },

  { type: 'formula', latex: '|e_{k} - e_{k-1}| < \\varepsilon, \\quad \\varepsilon = 10^{-6}' },

  { type: 'paragraph', zh: '这个判据的优点是自适应——如果收敛很快（误差迅速下降），它会在达到稳定后及时停止。缺点是在某些情况下（如非常缓慢的线性收敛），误差变化量可能长期徘徊在阈值附近，导致迭代次数过多。一个实用的改进是同时使用最大迭代次数和误差变化量阈值：只要满足任一条件即停止。', en: 'The advantage of this criterion is that it is adaptive — if convergence is fast (error drops quickly), it stops promptly after reaching stability. The disadvantage is that in some cases (such as very slow linear convergence), the error change may hover around the threshold for many iterations. A practical improvement is to use both the maximum iteration count and the error delta threshold: stop when either condition is met.' },

  { type: 'heading', level: 3, zh: '变换变化量阈值', en: 'Transformation Delta Threshold' },

  { type: 'paragraph', zh: '另一种常用的收敛判据是基于变换参数的变化量。当旋转矩阵和平移向量的变化量都小于各自的阈值时，认为算法收敛。例如，旋转角度的变化小于 0.001 弧度且平移变化小于 0.001 个单位距离。变换变化量阈值比误差变化量阈值更直接地反映了"算法是否还在移动"这一信息。在某些应用中（如机器人导航），我们更关心变换的稳定性而非误差的数值。', en: 'Another commonly used convergence criterion is based on changes in the transformation parameters. When both the rotation matrix and translation vector changes fall below their respective thresholds, the algorithm is considered converged. For example, rotation angle change below 0.001 radians and translation change below 0.001 unit distance. The transformation delta threshold more directly reflects whether "the algorithm is still moving." In some applications (such as robot navigation), we care more about transformation stability than the numerical value of the error.' },

  { type: 'heading', level: 3, zh: '震荡检测', en: 'Oscillation Detection' },

  { type: 'paragraph', zh: '在某些情况下，ICP 可能不会单调收敛，而是在某个局部区域附近震荡。这通常发生在噪声较大或几何结构退化的数据上。震荡的特征是误差序列在相邻迭代中反复升高和降低，或者变换参数在某个平均值附近来回摆动。检测震荡的一种简单方法是查看过去 N 次迭代中误差的标准差——如果标准差很小但误差没有持续下降，说明算法陷入了震荡。此时应该强制停止并返回当前或最近的最佳结果。', en: 'In some cases, ICP may not converge monotonically but instead oscillate around a local region. This typically happens with noisy data or degenerate geometric structures. Oscillation is characterized by the error sequence repeatedly increasing and decreasing across adjacent iterations, or transformation parameters swinging back and forth around a mean value. A simple way to detect oscillation is to examine the standard deviation of the error over the past N iterations — if the standard deviation is small but the error is not consistently decreasing, the algorithm is oscillating. In this case, iteration should be forcibly stopped and the current or best-so-far result should be returned.' },

  { type: 'space' },

// 6. Exercises
  


  // =========================================================================
  // 5. Interactive 3D
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-交互式演示-收敛路径可视化', zh: '交互式演示：收敛路径可视化', en: 'Interactive Demo: Visualizing the Convergence Path' },

  { type: 'paragraph', zh: '下方的 3D 场景展示了 ICP 的收敛过程。红色点表示源点云（正在移动），蓝色点表示目标点云（固定不动）。你可以通过角度滑块设置初始旋转偏差，然后点击"运行 ICP"观察源点云如何逐步向目标点云靠拢。右侧的误差曲线图展示了误差随迭代次数的变化——你应该能观察到单调递减的特征。', en: 'The 3D scene below visualizes the ICP convergence process. Red points represent the source cloud (being moved), and blue points represent the target cloud (fixed). Use the angle slider to set the initial rotation offset, then click "Run ICP" to observe how the source cloud gradually aligns with the target cloud. The error chart on the right shows how the error changes with each iteration — you should observe the characteristic monotonic decrease.' },

  { type: 'paragraph', zh: '尝试不同的初始角度（从 10° 到 90°），观察收敛路径的变化。特别注意：当初始角度较大时，ICP 可能收敛到错误的局部最小值——源点云与目标点云在视觉上明显没有对齐，但算法却"认为"已经收敛了。这就是局部最小值问题最直观的体现。', en: 'Try different initial angles (from 10° to 90°) and observe how the convergence path changes. Pay special attention: when the initial angle is large, ICP may converge to a wrong local minimum — the source and target clouds are visibly misaligned, but the algorithm "thinks" it has converged. This is the most intuitive demonstration of the local minimum problem.' },

  { type: 'heading', level: 2, id: 'sec-练习', zh: '练习', en: 'Exercises' },

  { type: 'exercise', id: 'ch5-ex1',
    question: '给定以下误差历史序列：e = [0.500, 0.350, 0.245, 0.172, 0.120, 0.084, 0.059, 0.041, 0.029, 0.020]。(a) 估计收敛因子 ρ 的值（提示：计算 e_{k+1}/e_k 的平均值）。(b) 根据估计的 ρ，预测第 20 次迭代后的误差值。(c) 如果要使误差降低到 1e-6，大约需要多少次迭代？',
    enQuestion: 'Given the following error history: e = [0.500, 0.350, 0.245, 0.172, 0.120, 0.084, 0.059, 0.041, 0.029, 0.020]. (a) Estimate the convergence factor ρ (hint: compute the average of e_{k+1}/e_k). (b) Using your estimated ρ, predict the error after 20 iterations. (c) How many iterations would be needed to reduce the error to 1e-6?',
    hint: '(a) 计算相邻误差的比值：0.350/0.500=0.700, 0.245/0.350=0.700, 以此类推。取平均值。(b) 使用公式 e_k = e_0 * ρ^k。(c) 解方程 e_0 * ρ^n = 1e-6。',
    enHint: '(a) Compute successive ratios: 0.350/0.500=0.700, 0.245/0.350=0.700, etc. Take the average. (b) Use e_k = e_0 * ρ^k. (c) Solve e_0 * ρ^n = 1e-6.',
    answer: '(a) ρ ≈ 0.700（每次迭代误差降低约 30%）。(b) e_20 ≈ 0.500 * 0.700^20 ≈ 0.500 * 0.0008 ≈ 4.0 × 10^{-4}。(c) 解 0.500 × 0.700^n = 1e-6 → n = ln(2e-6)/ln(0.700) ≈ 36.8，因此约需 37 次迭代。',
    enAnswer: '(a) ρ ≈ 0.700 (error reduces by about 30% per iteration). (b) e_20 ≈ 0.500 × 0.700^20 ≈ 0.500 × 0.0008 ≈ 4.0 × 10^{-4}. (c) Solve 0.500 × 0.700^n = 1e-6 → n = ln(2e-6)/ln(0.700) ≈ 36.8, so about 37 iterations are needed.' },

  { type: 'exercise', id: 'ch5-ex2',
    question: '你正在配准两个部分重叠的唐代陶俑点云（重叠率约 40%）。初始配准误差很大，ICP 直接运行失败了。请设计一种粗到精（coarse-to-fine）的策略来解决这个问题。在方案中说明：(a) 你会使用几个分辨率层级？每个层级保留多少百分比的点？(b) 在每个层级上使用什么收敛判据？(c) 如何判断粗配准的结果是否足够好以进入下一级？(d) 如果粗配准也失败了，你有什么备选方案？',
    enQuestion: 'You are registering two partially overlapping point clouds of a Tang Dynasty pottery figurine (about 40% overlap). ICP fails when run directly from a poor initial alignment. Design a coarse-to-fine strategy to solve this problem. In your plan, describe: (a) How many resolution levels would you use? What percentage of points would you keep at each level? (b) What convergence criteria would you use at each level? (c) How would you determine if the coarse registration is good enough to proceed to the next level? (d) What fallback plan would you have if even the coarse registration fails?',
    hint: '考虑降采样时不仅要降低点的数量，还要考虑使用体素滤波（voxel grid filter）来保证点云的均匀分布。粗配准时可以使用更宽松的收敛判据。备选方案可以考虑 RANSAC 或特征匹配。',
    enHint: 'When downsampling, consider not just reducing point count, but also using a voxel grid filter to ensure uniform point distribution. Use looser convergence criteria at coarse levels. For fallback, consider RANSAC or feature-based matching.',
    answer: '(a) 建议使用 3 个层级：粗层级保留 5%（体素滤波），中层保留 20%，精层级 100%。(b) 粗层级用 15 次迭代上限、误差变化量 1e-3；中层 25 次、1e-4；精层级 40 次、1e-6。(c) 粗配准后检查源点云与目标点云质心距离是否明显缩小，以及视觉上是否有明显重叠。(d) 备选方案：使用 FPFH 特征 + RANSAC 进行全局配准，获得初始变换后再使用本方案。',
    enAnswer: '(a) Three levels recommended: coarse level at 5% (voxel grid filtered), medium at 20%, fine at 100%. (b) Coarse: 15 max iterations, 1e-3 error delta; Medium: 25 iterations, 1e-4; Fine: 40 iterations, 1e-6. (c) After coarse registration, check if the centroid distance between source and target has significantly decreased, and whether there is visually apparent overlap. (d) Fallback: use FPFH features + RANSAC for global registration, then apply this pipeline from the resulting initial transformation.' },
  { type: 'canvas', id: 'ch5-visualizer', height: '480px' },
// =========================================================================


  // =========================================================================


  { type: 'space' },

  // =========================================================================
  ];

const enBlocks = [
  { type: 'chapter-header', number: 'Chapter 5', enNumber: 'Chapter 5', title: 'Convergence Analysis', enTitle: 'Convergence Analysis', subtitle: 'Why does ICP converge? Where does it converge? How to accelerate it?', enSubtitle: 'Why does ICP converge? Where does it converge? How to accelerate it?' },

  // =========================================================================
  // 1. Monotonic Convergence
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-练习', zh: '练习', en: 'Exercises' },

  { type: 'exercise', id: 'ch5-ex1',
    question: '给定误差序列 e = [0.500, 0.350, 0.245, 0.172, 0.120]，估计收敛因子 ρ。',
    enQuestion: 'Given the error history e = [0.500, 0.350, 0.245, 0.172, 0.120, 0.084, 0.059, 0.041, 0.029, 0.020], (a) estimate the convergence factor ρ; (b) predict the error after 20 iterations; (c) estimate iterations needed to reach 1e-6.',
    hint: '相邻误差比值取平均。',
    enHint: 'Average successive error ratios.',
    answer: 'ρ ≈ 0.700。e_20 ≈ 4.0 × 10^{-4}。约需 37 次迭代。',
    enAnswer: '(a) ρ ≈ 0.700 (error reduces by about 30% per iteration). (b) e_20 ≈ 0.500 × 0.700^20 ≈ 4.0 × 10^{-4}. (c) About 37 iterations needed to reach 1e-6.' },

  { type: 'exercise', id: 'ch5-ex2',
    question: '设计一个粗到精策略来解决两个部分重叠陶俑点云的 ICP 配准问题。',
    enQuestion: 'Design a coarse-to-fine strategy for registering two partially overlapping point clouds of a pottery figurine. Describe: (a) resolution levels and sampling percentages; (b) convergence criteria per level; (c) how to decide if coarse result is good enough; (d) fallback plan if coarse registration fails.',
    hint: '用体素滤波保证均匀分布。备选方案用 RANSAC。',
    enHint: 'Use voxel grid filter for uniform distribution. RANSAC as fallback.',
    answer: '三个层级：5%（体素滤波）、20%、100%。备选方案：FPFH + RANSAC 全局配准。',
    enAnswer: '(a) Three levels: 5% (voxel grid), 20%, 100%. (b) Coarse: 15 max iterations, 1e-3 delta; Medium: 25, 1e-4; Fine: 40, 1e-6. (c) Check centroid distance and visual overlap. (d) Fallback: FPFH features + RANSAC for global registration.' },


  // =========================================================================

  { type: 'heading', level: 2, id: 'sec-单调收敛证明', zh: '单调收敛证明', en: 'Monotonic Convergence Proof' },

  { type: 'toc', items: [
    { id: 'sec-收敛速度', zh: '收敛速度', en: 'Rate of Convergence' },
    { id: 'sec-局部最小值与全局最小值', zh: '局部最小值与全局最小值', en: 'Local vs Global Minima' },
    { id: 'sec-实用的收敛判据', zh: '实用的收敛判据', en: 'Practical Convergence Criteria' },
    { id: 'sec-交互式演示-收敛路径可视化', zh: '交互式演示：收敛路径可视化', en: 'Interactive Demo: Visualizing the Convergence Path' },
    { id: 'sec-练习', zh: '练习', en: 'Exercises' },
  ] },

  { type: 'paragraph', zh: 'ICP 算法最优雅的性质之一就是它的单调收敛性。', en: 'One of the most elegant properties of the ICP algorithm is its monotonic convergence. In their seminal 1992 paper, Besl and McKay provided a concise yet powerful proof: the error sequence produced by ICP across iterations is monotonically non-increasing, and this sequence is guaranteed to converge to a local minimum. This guarantee makes ICP a reliable and predictable registration algorithm.' },

  { type: 'paragraph', zh: '证明的核心基于 ICP 两个步骤的交替性质。', en: 'The core of the proof relies on the alternating nature of ICP\'s two steps. Let e_k denote the registration error at the end of iteration k. We trace the transition from e_k to e_{k+1}.' },

  { type: 'paragraph', zh: '第一步：匹配步骤保持或降低误差。', en: 'Step one: the matching step. At the end of iteration k, we have a transformation estimate (R_k, t_k). When entering the matching step of iteration k+1, we find for each transformed source point its nearest neighbor in the target cloud. If the matching step finds new correspondences (particularly after the source cloud has moved), these new correspondences may yield an error that is the same as or smaller than before under the current transformation.' },

  { type: 'paragraph', zh: '第二步：最小化步骤保持或降低误差。', en: 'Step two: the minimization step. Given the correspondences output by the matching step, the minimization step solves for the optimal transformation (R_{k+1}, t_{k+1}) that minimizes the registration error. By construction, the error of this new transformation must be less than or equal to the error that was input to the matching step.' },

  { type: 'paragraph', zh: '因此误差序列单调非增，且以零为下界，必然收敛。', en: 'Combining the two steps: the matching step weakly decreases the error, and the minimization step strictly decreases the error. Therefore e_{k+1} ≤ e_k, meaning the error sequence is monotonically non-increasing. Since the registration error is bounded below by zero, this monotonically decreasing bounded sequence must converge.' },

  { type: 'formula', latex: 'e_{k+1} \\le e_k, \\quad \\lim_{k \\to \\infty} e_k = e^{*} \\ge 0' },

  { type: 'notation', symbols: [
    { symbol: 'e_k', zh: '第 k 次迭代的配准误差', en: 'Registration error at iteration k' },
    { symbol: 'e_{k+1}', zh: '第 k+1 次迭代的配准误差', en: 'Registration error at iteration k+1' },
    { symbol: '≤', zh: '小于或等于——误差不会增加', en: 'Less than or equal — error does not increase' },
    { symbol: 'lim_{k→∞} e_k', zh: '无穷迭代后的误差极限值', en: 'Error limit as iterations → ∞' },
    { symbol: 'e*', zh: '收敛后的最终误差', en: 'Final error after convergence' },
    { symbol: '≥ 0', zh: '误差始终非负(0=完美对齐)', en: 'Error is always ≥ 0 (0 = perfect)' },
  ] },

  { type: 'callout', style: 'success', title: '证明的精髓', enTitle: 'Essence of the Proof', zh: 'ICP 的收敛性证明依赖于一个简单而强大的观察：交替执行的每一步都不会使情况变得更糟。', en: 'ICP\'s convergence proof relies on a simple yet powerful observation: neither of the alternating steps can make things worse. The matching step either finds better correspondences (reducing error) or keeps the existing ones; the minimization step either finds a better transformation (reducing error) or keeps the existing one. This "can\'t get worse" property guarantees monotonic convergence.' },

  { type: 'space' },

  // =========================================================================
  // 2. Rate of Convergence
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-收敛速度', zh: '收敛速度', en: 'Rate of Convergence' },

  { type: 'paragraph', zh: '知道了 ICP 会收敛只是一个开始——我们更关心它收敛得有多快。', en: 'Knowing that ICP converges is just the beginning — in practice, we care more about how fast it converges. The convergence rate determines how many iterations we need to run to achieve satisfactory registration accuracy.' },

  { type: 'heading', level: 3, zh: '线性收敛阶段', en: 'Linear Convergence Phase' },

  { type: 'paragraph', zh: '在大部分迭代过程中，ICP 表现出线性收敛的特性。', en: 'During most of the iteration process, ICP exhibits linear convergence. This means the error decreases approximately by a constant factor from one iteration to the next:' },

  { type: 'formula', latex: 'e_{k+1} \\approx \\rho \\cdot e_k, \\quad 0 < \\rho < 1' },

  { type: 'paragraph', zh: 'ρ 是收敛因子。越接近 0 收敛越快；越接近 1 收敛越慢。', en: 'where ρ is the convergence factor. The closer ρ is to 0, the faster the convergence; the closer ρ is to 1, the slower the convergence. For typical benign scenarios (good initialization, rich geometric features), ρ is usually between 0.3 and 0.7, meaning about 10-20 iterations suffice to reduce the error to below one-thousandth of its initial value.' },

  { type: 'paragraph', zh: 'ρ 与数据几何有关：曲率丰富的表面 ρ 小，平坦表面 ρ 接近 1。', en: 'The convergence factor ρ has a deep relationship with the data geometry. If the point cloud surface has rich curvature, ρ is small and convergence is fast. Conversely, if the surface is flat, the matching step cannot provide sufficient directional constraints, ρ is close to 1, and convergence is extremely slow — this is the "sliding problem."' },

  { type: 'heading', level: 3, zh: '局部二次收敛', en: 'Local Quadratic Convergence' },

  { type: 'paragraph', zh: '接近收敛时，收敛速度可能提升到二次。', en: 'When ICP approaches convergence, the convergence rate may improve from linear to quadratic. This means the error decreases at a squared rate:' },

  { type: 'formula', latex: 'e_{k+1} \\approx C \\cdot e_k^2' },

  { type: 'paragraph', zh: '二次收敛要求点云在收敛邻域内局部可微，且最近邻对应关系在微小变化下保持稳定。在这个阶段，一旦误差降到阈值以下，只需额外几次迭代就能达到机器精度。', en: 'Quadratic convergence requires the point cloud surface to be locally differentiable in the convergence neighborhood, and nearest-neighbor correspondences to remain stable under small transformation changes. During this phase, once the error falls below a threshold, only a few additional iterations are needed to reach machine precision.' },

  { type: 'definition', term: '收敛因子 ρ', enTerm: 'Convergence Factor ρ', zh: '衡量 ICP 每次迭代误差降低比例的指标。', en: 'A metric measuring the fraction by which ICP error is reduced each iteration. The closer ρ is to 0, the faster the convergence. ρ is determined by the geometric features of the point cloud and the quality of initial alignment.' },

  { type: 'space' },

  // =========================================================================
  // 3. Local vs Global Minima
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-局部最小值与全局最小值', zh: '局部最小值与全局最小值', en: 'Local vs Global Minima' },

  { type: 'paragraph', zh: 'ICP 保证收敛到局部最小值，而非全局最小值。', en: 'There is a crucial qualifier to ICP\'s convergence guarantee: ICP is guaranteed to converge to a **local** minimum of the error function, not the **global** minimum. This distinction is critical in practice — a converged ICP may produce a completely wrong registration, and the algorithm itself will not be aware of this error.' },

  { type: 'paragraph', zh: '配准误差作为变换参数的函数是高度非凸的。ICP 沿着误差面下降，只能到达最近的局部最小值。', en: 'The registration error, as a function of transformation parameters, is a highly non-convex function. This means it has many "valleys" and "peaks." ICP\'s alternating strategy is essentially an iterative descent method: it walks "downhill" along the error surface until it falls into the nearest "valley" bottom. It does not explore other regions of the parameter space.' },

  { type: 'heading', level: 3, zh: 'ICP 何时陷入局部最小值？', en: 'When Does ICP Fall into Local Minima?' },

  { type: 'paragraph', zh: '以下几种典型情况会使 ICP 陷入局部最小值：', en: 'The following typical scenarios cause ICP to fall into local minima:' },

  { type: 'list', items: [
    { zh: '初始旋转过大（超过 30°-40°），最近的"山谷"通向错误的方向。', en: 'Large initial rotation: When the initial rotation exceeds 30°-40°, the nearest "valley" may lead to a wrong local minimum.' },
    { zh: '对称性误导：球体、圆柱体等对称物体有多个等价的局部最小值。', en: 'Symmetry traps: Symmetric objects like spheres and cylinders have multiple equally valid local minima, most of which give incorrect registrations.' },
    { zh: '重叠率过低（低于 30%）：非重叠区域的点形成虚假对应关系。', en: 'Low overlap: When overlap is below 30%, points in non-overlapping regions create spurious correspondences that pull the transformation in the wrong direction.' },
    { zh: '噪声和离群点过多：改变误差面形状，使全局最小值偏移。', en: 'Excessive noise and outliers: These alter the error surface shape and shift the location of the global minimum.' },
  ] },

  { type: 'heading', level: 3, zh: '多分辨率策略', en: 'Multi-Resolution Strategy' },

  { type: 'paragraph', zh: '避免局部最小值的最有效策略之一是多分辨率（粗到精）方法。', en: 'One of the most effective strategies for avoiding local minima is the multi-resolution (coarse-to-fine) approach. This strategy mimics the "coarse-to-fine" processing in human vision.' },

  { type: 'list', items: [
    { zh: '粗配准：大幅降采样（保留 5%-10%），低分辨率下误差面更平滑。', en: 'Coarse registration: Heavily downsample (keep 5%-10%). At low resolution, the error surface is smoother with fewer local minima.' },
    { zh: '逐步细化：将粗配准结果作为初始值，逐步增加分辨率。', en: 'Progressive refinement: Use the coarse result as initialization and gradually increase resolution.' },
    { zh: '精配准：在全分辨率下进行最终 ICP 迭代，确保最高精度。', en: 'Fine registration: Perform final ICP iterations at full resolution for highest precision.' },
  ] },

  { type: 'paragraph', zh: '3-4 个分辨率层级通常就足够。低分辨率下全局结构清晰，高分辨率下细节精确。', en: '3-4 resolution levels are usually sufficient. At low resolution the global structure is clear, while at high resolution the details are precise. Combining both ensures both a good initial direction and high final accuracy.' },

  { type: 'callout', style: 'bordered', title: '交互演示', enTitle: 'Interactive Demo', zh: '在下面的 3D 场景中，你可以使用角度滑块设置不同的初始旋转角度，然后运行 ICP。', en: 'In the 3D scene below, use the angle slider to set different initial rotation angles and run ICP. Observe how ICP "confidently" converges to a completely wrong registration when the initial angle is too large.' },

  { type: 'space' },

  // =========================================================================
  // 4. Practical Convergence Criteria
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-实用的收敛判据', zh: '实用的收敛判据', en: 'Practical Convergence Criteria' },

  { type: 'paragraph', zh: '我们需要明确的停止条件来平衡精度与效率。', en: 'We need clear stopping criteria to balance accuracy against efficiency. Here are several commonly used convergence criteria.' },

  { type: 'heading', level: 3, zh: '最大迭代次数', en: 'Maximum Iteration Count' },

  { type: 'paragraph', zh: '20-50 次迭代通常足够了。基于线性收敛分析，20 次可降低误差数个数量级。', en: '20-50 iterations are sufficient for most applications. Based on the linear convergence analysis, 20 iterations reduce error by several orders of magnitude. If convergence has not been achieved after 50 iterations, the problem is usually poor initial alignment or data quality.' },

  { type: 'heading', level: 3, zh: '误差变化量阈值', en: 'Error Delta Threshold' },

  { type: 'paragraph', zh: '当相邻两次迭代的误差变化小于阈值时判定收敛。标准阈值：1e-6。', en: 'When the change in error between two consecutive iterations falls below a threshold, the algorithm is considered converged. Standard threshold: 1e-6.' },

  { type: 'formula', latex: '|e_{k} - e_{k-1}| < \\varepsilon, \\quad \\varepsilon = 10^{-6}' },

  { type: 'paragraph', zh: '自适应的优点，但极慢收敛时可能触发过多迭代。建议与最大迭代次数联合使用。', en: 'This criterion is adaptive but can cause excessive iterations during very slow convergence. It is best used jointly with a maximum iteration count.' },

  { type: 'heading', level: 3, zh: '变换变化量阈值', en: 'Transformation Delta Threshold' },

  { type: 'paragraph', zh: '基于旋转和平移参数的变化量判定收敛。例如旋转变化 < 0.001 弧度且平移变化 < 0.001。', en: 'Another criterion based on changes in transformation parameters, e.g., rotation change < 0.001 radians and translation change < 0.001 units. This more directly reflects whether the algorithm is still moving.' },

  { type: 'heading', level: 3, zh: '震荡检测', en: 'Oscillation Detection' },

  { type: 'paragraph', zh: '当 ICP 在局部区域震荡时（噪声大或几何退化的数据），应强制停止。检测方法：检查过去 N 次迭代中误差的标准差。', en: 'When ICP oscillates around a local region (with noisy or degenerate data), forced stopping is needed. Detection: check the standard deviation of the error over the past N iterations. If it is small but the error is not consistently decreasing, the algorithm is oscillating.' },

  { type: 'space' },

  // =========================================================================
  // 5. Interactive 3D
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-交互式演示-收敛路径可视化', zh: '交互式演示：收敛路径可视化', en: 'Interactive Demo: Visualizing the Convergence Path' },

  { type: 'paragraph', zh: '下方的 3D 场景展示了 ICP 的收敛过程。', en: 'The 3D scene below visualizes the ICP convergence process. Red points represent the source cloud (being moved), and blue points represent the target cloud (fixed). Use the angle slider to set the initial rotation offset, then click "Run ICP" to observe the convergence. The error chart shows the monotonic decrease in error across iterations.' },

  { type: 'paragraph', zh: '尝试不同初始角度，观察何时 ICP 会收敛到错误的局部最小值。', en: 'Try different initial angles and observe when ICP converges to a wrong local minimum — the source and target clouds are visibly misaligned, yet the algorithm reports convergence.' },

  { type: 'canvas', id: 'ch5-visualizer', height: '480px' },

  { type: 'space' },

  // =========================================================================
  ];

export const html = `
<div lang="zh" class="lang-content">${buildContent(zhBlocks, 'zh')}
</div>
<div lang="en" class="lang-content" style="display:none">${buildContent(enBlocks, 'en')}
</div>
<div class="control-panel">
  <label data-i18n="label-angle">角度：</label>
  <input type="range" id="ch5-angle" min="5" max="90" value="30">
  <span id="ch5-angle-display">30°</span>
  <button onclick="window._ch5Run()" data-i18n="btn-run">运行 ICP</button>
  <button class="secondary" onclick="window._ch5Reset()" data-i18n="btn-reset">重置</button>
  <span><span data-i18n="label-error">误差: </span><strong id="ch5-error">—</strong></span>
  <span><span data-i18n="label-iter">迭代: </span><strong id="ch5-iter">0</strong></span>
</div>
<canvas id="ch5-chart" style="width:100%;height:150px;border-radius:12px;background:var(--bg-primary);margin-top:12px;"></canvas>
`;

let ch5Viz = null;
let ch5ChartCanvas = null;
let ch5ChartCtx = null;
let ch5Src = null;
let ch5Tgt = null;

function drawErrorChart(errors) {
  if (!ch5ChartCanvas) {
    ch5ChartCanvas = document.getElementById('ch5-chart');
    if (!ch5ChartCanvas) return;
    ch5ChartCtx = ch5ChartCanvas.getContext('2d');
  }
  const ctx = ch5ChartCtx;
  const W = ch5ChartCanvas.width = ch5ChartCanvas.clientWidth;
  const H = ch5ChartCanvas.height = ch5ChartCanvas.clientHeight;
  const pad = 40;
  ctx.clearRect(0, 0, W, H);
  if (!errors || errors.length < 2) return;

  const maxE = Math.max(...errors, 0.01);
  ctx.strokeStyle = '#6C5CE7';
  ctx.lineWidth = 2;
  ctx.beginPath();
  errors.forEach((e, i) => {
    const x = pad + (i / (errors.length - 1)) * (W - 2 * pad);
    const y = pad + (1 - e / maxE) * (H - 2 * pad);
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  });
  ctx.stroke();

  ctx.fillStyle = '#8888aa';
  ctx.font = '11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('0', pad, H - 5);
  ctx.fillText(errors.length - 1, W - pad, H - 5);
  ctx.textAlign = 'left';
  ctx.fillText(maxE.toFixed(3), pad + 4, pad + 10);
  ctx.fillText('0', pad + 4, H - pad + 4);
  ctx.fillStyle = '#8888aa33';
  ctx.fillText('Iteration', W / 2, H - 5);
  ctx.fillText('Error', 8, H / 2 + 4);
}

export function init() {
  if (ch5Viz) { ch5Viz.dispose(); ch5Viz = null; }

  Promise.all([
    import('../viz/scene.js').then(m => m.IcpVisualizer),
    import('../data/models.js').then(m => ({ gS: m.generateSphere, gB: m.generateBunny, tP: m.transformPoints })),
    import('../math/matrix.js').then(m => ({ eTM: m.eulerToMatrix, aT: m.applyTransform })),
    import('../icp/base.js').then(m => ({ IcpB: m.IcpBase })),
  ]).then(([IcpVisualizer, models, math, icp]) => {
    ch5Viz = new IcpVisualizer('ch5-visualizer');
    ch5Src = models.gS(400, 1.5);
    ch5Tgt = models.tP(ch5Src, math.eTM([30, 20, 10]), [0.5, 0.3, 0.2], 0.01);
    ch5Viz.addSourcePoints(ch5Src, 0xFF6B6B, 0.07);
    ch5Viz.addTargetPoints(ch5Tgt, 0x4488ff, 0.07);

    document.getElementById('ch5-angle').addEventListener('input', function () {
      document.getElementById('ch5-angle-display').textContent = this.value + '°';
    });

    window._ch5Run = () => {
      const angle = parseFloat(document.getElementById('ch5-angle').value);
      const R_init = math.eTM([angle, angle * 0.7, angle * 0.4]);
      const t_init = [0.8, 0.5, 0.3];
      const engine = new icp.IcpB();
      engine.setData(ch5Src, ch5Tgt);
      engine.setInitialTransform(R_init, t_init);
      ch5Viz.clearAll();
      ch5Viz.addSourcePoints(engine.transformedPoints, 0xFF6B6B, 0.07);
      ch5Viz.addTargetPoints(ch5Tgt, 0x4488ff, 0.07);

      const steps = engine.iterate(40);
      const trajectory = [t_init.map(x => x)];
      let i = 0;
      const timer = setInterval(() => {
        if (i >= steps.length) {
          clearInterval(timer);
          const last = steps[steps.length - 1];
          document.getElementById('ch5-error').textContent = last.error.toFixed(5);
          document.getElementById('ch5-iter').textContent = last.iteration;
          return;
        }
        const h = engine.history[i];
        if (h) {
          const transformed = math.aT(ch5Src, h.R, h.t);
          ch5Viz.clearSource();
          ch5Viz.clearMatchLines();
          ch5Viz.addSourcePoints(transformed, 0xFF6B6B, 0.07);
          const pairs = h.correspondences ? h.correspondences.map(c => [c.source, c.target]) : [];
          ch5Viz.addMatchLines(pairs, 0x88ff88, 0.2);
          trajectory.push([h.t[0], h.t[1], h.t[2]]);
          ch5Viz.clearTrajectory();
          ch5Viz.addTrajectory(trajectory, 0xffaa00);
          drawErrorChart(engine.getErrorHistory().map(e => e.error));
          document.getElementById('ch5-error').textContent = h.error.toFixed(5);
          document.getElementById('ch5-iter').textContent = h.iteration;
        }
        i++;
      }, 300);
    };

    window._ch5Reset = () => {
      ch5Viz.clearAll();
      ch5Viz.addSourcePoints(ch5Src, 0xFF6B6B, 0.07);
      ch5Viz.addTargetPoints(ch5Tgt, 0x4488ff, 0.07);
      document.getElementById('ch5-error').textContent = '—';
      document.getElementById('ch5-iter').textContent = '0';
      drawErrorChart([]);
    };

    drawErrorChart([]);
  });
}
