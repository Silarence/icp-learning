import { buildContent } from '../renderer.js';

const zhBlocks = [
  { type: 'chapter-header', number: '实验', enNumber: 'Lab', title: '引导式交互实验', enTitle: 'Guided Interactive Lab', subtitle: '通过动手实验深入理解 ICP 算法', enSubtitle: 'Deepen your understanding of ICP through hands-on experiments' },

  // =========================================================================
  // Introduction
  // =========================================================================

  { type: 'heading', level: 2, id: 'sec-实验简介', zh: '实验简介', en: 'Introduction' },

  { type: 'toc', items: [
    { id: 'sec-实验-1-初始对齐对收敛的影响', zh: '实验 1：初始对齐对收敛的影响', en: 'Experiment 1: Effect of Initial Alignment on Convergence' },
    { id: 'sec-实验-2-point-to-point-与-point-to-plane-对比', zh: '实验 2：Point-to-Point 与 Point-to-Plane 对比', en: 'Experiment 2: Point-to-Point vs Point-to-Plane' },
    { id: 'sec-实验-3-噪声对配准精度的影响', zh: '实验 3：噪声对配准精度的影响', en: 'Experiment 3: Noise Robustness' },
    { id: 'sec-自由模式', zh: '自由模式', en: 'Free Mode' },
    { id: 'sec-实验报告问题', zh: '实验报告问题', en: 'Lab Report Questions' },
  ] },

  { type: 'paragraph', zh: '现在是时候亲自动手实验 ICP 算法了！在前面五章中，我们学习了 ICP 的原理、数学推导、收敛性质和各种变体。理论知识是必要的，但只有通过动手实验才能真正建立直观理解。本章提供了一系列结构化实验，每个实验聚焦于 ICP 的一个核心方面。完成这些实验后，你将能够基于实际数据的特点来选择和调优 ICP 算法。', en: 'Now it is time to experiment with ICP yourself! In the previous chapters, we learned about the principles, mathematical derivation, convergence properties, and variants of ICP. Theoretical knowledge is necessary, but only through hands-on experimentation can you build true intuition. This chapter provides a series of structured experiments, each focusing on one core aspect of ICP. After completing these experiments, you will be able to select and tune the ICP algorithm based on the characteristics of your data.' },

  { type: 'paragraph', zh: '每个实验包含以下部分：(1) 一个明确的科学问题；(2) 详细的实验步骤；(3) 记录数据的表格空间；(4) 引导性的分析问题。在完成所有实验后，你还可以进入自由模式，不受约束地探索 ICP 的各种参数组合。', en: 'Each experiment includes: (1) a clear scientific question; (2) detailed experimental procedures; (3) space for recording data; (4) guided analysis questions. After completing all experiments, you can enter free mode to explore various ICP parameter combinations without constraints.' },

  { type: 'callout', style: 'bordered', title: '如何使用本实验', enTitle: 'How to Use This Lab', zh: '建议按照实验 1→2→3 的顺序进行，每个实验约需 10-15 分钟。使用下方的控制面板来选择模型、调整参数、运行 ICP。观察 3D 场景中源点云（红色）逐渐向目标点云（蓝色）靠拢的过程，同时关注误差曲线图的变化。在每个实验结束后，尝试回答分析问题。', en: 'We recommend following the order Experiment 1 → 2 → 3, each taking about 10-15 minutes. Use the control panel below to select models, adjust parameters, and run ICP. Observe in the 3D scene how the source cloud (red) gradually aligns with the target cloud (blue), while monitoring the error chart. After each experiment, try to answer the analysis questions.' },

  { type: 'space' },

  // =========================================================================
  // Experiment 1: Effect of Initial Alignment
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-实验-1-初始对齐对收敛的影响', zh: '实验 1：初始对齐对收敛的影响', en: 'Experiment 1: Effect of Initial Alignment on Convergence' },

  { type: 'paragraph', zh: '研究问题：初始旋转角度如何影响 ICP 的收敛结果？在什么角度下 ICP 开始失效？', en: 'Research Question: How does the initial rotation angle affect ICP convergence? At what angle does ICP begin to fail?' },

  { type: 'heading', level: 3, zh: '背景', en: 'Background' },

  { type: 'paragraph', zh: 'ICP 是一个迭代下降算法，它从初始猜测出发，逐步优化变换参数。初始猜测的质量对最终结果至关重要——一个糟糕的初始猜测可能将算法引向错误的局部最小值，即使数据本身质量很高。这个实验将系统地探索初始旋转角度与收敛结果之间的关系。', en: 'ICP is an iterative descent algorithm that starts from an initial guess and progressively optimizes the transformation parameters. The quality of the initial guess is critical to the final result — a poor initial guess can lead the algorithm to a wrong local minimum, even when the data quality is high. This experiment systematically explores the relationship between initial rotation angle and convergence outcome.' },

  { type: 'heading', level: 3, zh: '步骤', en: 'Procedure' },

  { type: 'list', items: [
    { zh: '选择模型为"Bunny（兔子）"，保持变体为"Point-to-Plane"。', en: 'Select the "Bunny" model and keep the variant set to "Point-to-Plane".' },
    { zh: '设置初始角度为 10°，点击"运行 ICP"，记录最终误差和迭代次数。', en: 'Set the initial angle to 10°, click "Run ICP", and record the final error and iteration count.' },
    { zh: '分别以 20°、30°、45°、60°、90° 重复上述步骤。', en: 'Repeat at 20°, 30°, 45°, 60°, and 90° initial angles.' },
    { zh: '注意观察每次运行时 ICP 是否收敛到了正确的配准（视觉上源点云与目标点云是否对齐）。', en: 'Note whether ICP converges to the correct alignment each time (visually check if the source and target clouds align).' },
  ] },

  { type: 'table',
    headers: ['初始角度', '最终误差', '迭代次数', '是否正确配准'],
    enHeaders: ['Initial Angle', 'Final Error', 'Iterations', 'Correct Alignment?'],
    rows: [
      [{ zh: '10°', en: '10°' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }],
      [{ zh: '20°', en: '20°' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }],
      [{ zh: '30°', en: '30°' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }],
      [{ zh: '45°', en: '45°' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }],
      [{ zh: '60°', en: '60°' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }],
      [{ zh: '90°', en: '90°' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }],
    ]
  },

  { type: 'heading', level: 3, zh: '分析问题', en: 'Analysis Questions' },

  { type: 'list', items: [
    { zh: '在哪个角度之前，ICP 始终能正确收敛？', en: 'Below what angle does ICP always converge correctly?' },
    { zh: '从哪个角度开始，ICP 出现了错误的收敛（局部最小值）？错误配准有什么规律？', en: 'At what angle does ICP start converging to wrong local minima? Is there a pattern to the incorrect registrations?' },
    { zh: '每次迭代次数有什么变化趋势？角度越大，需要更多还是更少的迭代？为什么？', en: 'How does the iteration count change? Do larger angles need more or fewer iterations? Why?' },
    { zh: '如果使用 Point-to-Point 变体重复这个实验，你认为结果会有什么不同？', en: 'If you repeated this experiment with Point-to-Point, how would you expect the results to differ?' },
  ] },

  { type: 'space' },

  // =========================================================================
  // Experiment 2: Point-to-Point vs Point-to-Plane
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-实验-2-point-to-point-与-point-to-plane-对比', zh: '实验 2：Point-to-Point 与 Point-to-Plane 对比', en: 'Experiment 2: Point-to-Point vs Point-to-Plane' },

  { type: 'paragraph', zh: '研究问题：Point-to-Plane ICP 比 Point-to-Point ICP 快多少？在什么情况下两者的差异最明显？', en: 'Research Question: How much faster is Point-to-Plane ICP compared to Point-to-Point ICP? Under what conditions is the difference most pronounced?' },

  { type: 'heading', level: 3, zh: '背景', en: 'Background' },

  { type: 'paragraph', zh: '第六章详细介绍了 Point-to-Plane ICP 的理论优势。本实验将通过实际数据来量化这种优势。你将使用相同的点云数据和相同的初始角度，分别运行两种变体，比较它们的收敛速度和最终精度。注意：这个实验中使用的错误度量统一为均方点对点距离，以便公平比较。', en: 'Chapter 6 detailed the theoretical advantages of Point-to-Plane ICP. This experiment quantifies these advantages using real data. You will run both variants with the same point cloud data and initial angle, comparing their convergence speed and final accuracy. Note: the error metric used in this experiment is uniformly the mean squared point-to-point distance, ensuring a fair comparison.' },

  { type: 'heading', level: 3, zh: '步骤', en: 'Procedure' },

  { type: 'list', items: [
    { zh: '选择模型为"Sphere（球体）"（因为球体表面平滑，法向量明确，能最大程度体现两种变体的差异）。', en: 'Select the "Sphere" model (a smooth surface with well-defined normals, maximizing the difference between variants).' },
    { zh: '设置初始角度为 30°。', en: 'Set the initial angle to 30°.' },
    { zh: '选择"Point-to-Point"变体，运行 ICP，记录迭代次数和最终误差。同时观察收敛动画——注意计数的动画帧数。', en: 'Select "Point-to-Point" variant, run ICP, and record the iteration count and final error. Also observe the animation — note the number of animation frames.' },
    { zh: '重置后选择"Point-to-Plane"变体，运行 ICP，记录同样的指标。', en: 'Reset, then select "Point-to-Plane" variant, run ICP, and record the same metrics.' },
    { zh: '将初始角度改为 10°、60° 分别重复上述对比。', en: 'Repeat the comparison at initial angles of 10° and 60° as well.' },
  ] },

  { type: 'table',
    headers: ['初始角度', '变体', '迭代次数', '最终误差', '收敛结果'],
    enHeaders: ['Initial Angle', 'Variant', 'Iterations', 'Final Error', 'Convergence'],
    rows: [
      [{ zh: '30°', en: '30°' }, { zh: 'P2P', en: 'P2P' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }],
      [{ zh: '30°', en: '30°' }, { zh: 'P2PL', en: 'P2PL' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }],
      [{ zh: '10°', en: '10°' }, { zh: 'P2P', en: 'P2P' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }],
      [{ zh: '10°', en: '10°' }, { zh: 'P2PL', en: 'P2PL' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }],
      [{ zh: '60°', en: '60°' }, { zh: 'P2P', en: 'P2P' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }],
      [{ zh: '60°', en: '60°' }, { zh: 'P2PL', en: 'P2PL' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }],
    ]
  },

  { type: 'heading', level: 3, zh: '分析问题', en: 'Analysis Questions' },

  { type: 'list', items: [
    { zh: '在相同的初始角度下，Point-to-Plane 比 Point-to-Point 快多少（迭代次数比）？这个比值在不同角度下是否一致？', en: 'At the same initial angle, how much faster is Point-to-Plane than Point-to-Point (ratio of iterations)? Is this ratio consistent across different angles?' },
    { zh: '两种变体的最终误差是否相同？如果不同，猜测原因。', en: 'Do both variants achieve the same final error? If not, speculate on the reason.' },
    { zh: '在球体模型上观察到的差异，在 Bunny 模型上是否同样明显？为什么？', en: 'Is the difference as pronounced on the Bunny model as on the Sphere? Why or why not?' },
    { zh: '这个实验的结果与第六章的理论分析是否一致？', en: 'Do the results of this experiment align with the theoretical analysis in Chapter 6?' },
  ] },

  { type: 'space' },

  // =========================================================================
  // Experiment 3: Noise Robustness
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-实验-3-噪声对配准精度的影响', zh: '实验 3：噪声对配准精度的影响', en: 'Experiment 3: Noise Robustness' },

  { type: 'paragraph', zh: '研究问题：噪声水平如何影响 ICP 的配准精度？不同变体对噪声的敏感度有何差异？', en: 'Research Question: How does the noise level affect ICP registration accuracy? How do different variants differ in their sensitivity to noise?' },

  { type: 'heading', level: 3, zh: '背景', en: 'Background' },

  { type: 'paragraph', zh: '真实世界中的点云数据总是含有噪声的——无论是 LiDAR、深度相机还是摄影测量重建的数据。噪声会扭曲点的真实位置，使配准问题变得更加困难。这个实验将帮助理解 ICP 在不同噪声水平下的表现，以及如何根据噪声水平选择合适的变体。', en: 'Real-world point cloud data always contains noise — whether from LiDAR, depth cameras, or photogrammetric reconstruction. Noise distorts the true positions of points, making the registration problem more challenging. This experiment will help you understand ICP performance at different noise levels and how to choose the appropriate variant based on noise level.' },

  { type: 'heading', level: 3, zh: '步骤', en: 'Procedure' },

  { type: 'list', items: [
    { zh: '选择模型为"Bunny（兔子）"，变体为"Point-to-Plane"，初始角度设为 20°。', en: 'Select the "Bunny" model, variant "Point-to-Plane", initial angle 20°.' },
    { zh: '将噪声滑块设置为 0（无噪声），运行 ICP，记录最终误差。', en: 'Set noise slider to 0 (no noise), run ICP, record the final error.' },
    { zh: '分别将噪声设置为 0.02、0.05、0.10、0.20，重复上述步骤。注意每次运行前需要点击"重置"。', en: 'Set noise to 0.02, 0.05, 0.10, and 0.20 respectively, repeating the procedure. Remember to click "Reset" before each run.' },
    { zh: '将变体切换为"Point-to-Point"，重复上述所有噪声水平的实验。', en: 'Switch to "Point-to-Point" variant and repeat all noise level experiments.' },
  ] },

  { type: 'table',
    headers: ['噪声水平', 'P2P 最终误差', 'P2PL 最终误差', 'P2P 迭代次数', 'P2PL 迭代次数'],
    enHeaders: ['Noise Level', 'P2P Final Error', 'P2PL Final Error', 'P2P Iterations', 'P2PL Iterations'],
    rows: [
      [{ zh: '0', en: '0' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }],
      [{ zh: '0.02', en: '0.02' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }],
      [{ zh: '0.05', en: '0.05' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }],
      [{ zh: '0.10', en: '0.10' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }],
      [{ zh: '0.20', en: '0.20' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }],
    ]
  },

  { type: 'heading', level: 3, zh: '分析问题', en: 'Analysis Questions' },

  { type: 'list', items: [
    { zh: '随着噪声增加，最终误差如何变化？是线性增长还是指数增长？', en: 'As noise increases, how does the final error change? Linear growth or exponential?' },
    { zh: 'Point-to-Point 和 Point-to-Plane 哪个对噪声更敏感？为什么？', en: 'Which variant is more sensitive to noise? Why?' },
    { zh: '在高噪声水平下（0.20），两种变体的迭代次数有何变化？噪声是否影响了收敛速度？', en: 'At high noise levels (0.20), how do iteration counts change for both variants? Does noise affect convergence speed?' },
    { zh: '如果你有一个噪声很大但几何结构简单的点云（如平面），你会选择哪种策略来获得最佳配准结果？', en: 'If you have a noisy point cloud with simple geometry (like a plane), what strategy would you choose for the best registration result?' },
  ] },

  { type: 'space' },

  // =========================================================================
  // Free Mode
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-自由模式', zh: '自由模式', en: 'Free Mode' },

  { type: 'paragraph', zh: '完成了上述三个结构化实验后，你已经对 ICP 的核心特性有了深入的理解。现在，你可以使用相同的控制面板进行自由探索。以下是几个值得进一步探索的方向：', en: 'After completing the three structured experiments above, you have developed a deep understanding of ICP\'s core characteristics. Now, you can use the same control panel for free exploration. Here are some directions worth exploring further:' },

  { type: 'list', items: [
    { zh: '在 Bunny 模型上，使用不同的角度和噪声组合，探索 ICP 的"收敛边界"——在什么参数组合下 ICP 开始失败？', en: 'On the Bunny model, try different angle and noise combinations to explore ICP\'s "convergence boundary" — at what parameter combinations does ICP start to fail?' },
    { zh: '使用 Helix（螺旋线）模型——这是一个非刚性形状，ICP 能成功配准它吗？为什么？', en: 'Use the Helix model — this is a non-rigid shape. Can ICP successfully register it? Why or why not?' },
    { zh: '观察匹配线的可视化（如果已实现），了解 ICP 在每次迭代中建立了什么样的对应关系。', en: 'Observe the match line visualization (if implemented), understanding what kind of correspondences ICP establishes in each iteration.' },
    { zh: '同时调整角度和噪声，探索它们对收敛结果的交互效应。', en: 'Adjust both angle and noise simultaneously to explore their interaction effects on convergence.' },
    { zh: '尝试用 Generalize ICP（如果可用）与 Point-to-Plane 比较在高噪声下的表现差异。', en: 'Try GICP (if available) and compare its performance with Point-to-Plane under high noise.' },
  ] },

  { type: 'paragraph', zh: '在探索过程中，建议你记录下有趣的发现和问题，为后续的深入学习提供方向。', en: 'During exploration, we recommend recording interesting findings and questions to guide your further study.' },

  { type: 'space' },

  // =========================================================================
  // Exercises
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-实验报告问题', zh: '实验报告问题', en: 'Lab Report Questions' },

  { type: 'paragraph', zh: '请根据你在三个实验中的观察，回答以下综合性问题。这些问题旨在帮助你整合实验发现，建立系统的理解。', en: 'Based on your observations across the three experiments, answer the following comprehensive questions. These questions are designed to help you integrate your experimental findings and build a systematic understanding.' },

  { type: 'exercise', id: 'ch7-ex1',
    question: '综合实验 1 和实验 2 的结果：(a) 在为 ICP 选择初始变换时，你认为角度和变体哪个因素更重要？(b) 如果你的数据初始角度很大（如 60°）且计算资源有限（只能运行 20 次迭代），你会选择哪种变体和什么策略？为什么？',
    enQuestion: 'Synthesizing results from Experiments 1 and 2: (a) When choosing an initial transformation for ICP, which factor do you think is more important — the angle or the variant? (b) If your data has a large initial angle (60°) and limited computational resources (only 20 iterations allowed), which variant and strategy would you choose and why?',
    hint: '考虑使用多分辨率策略，并结合适当的变体。',
    enHint: 'Consider using a multi-resolution strategy combined with an appropriate variant.',
    answer: '(a) 角度更重要——如果初始角度过大（超过 45°），即使使用 Point-to-Plane 也可能失败；在小角度下，变体的选择主要影响收敛速度而非成功率。(b) 建议使用 Point-to-Plane + 降采样：先用体素滤波到 10% 的点数，在大角度下运行 15 次迭代进行粗配准，然后再用全分辨率运行 10 次迭代精细调整。充分利用 Point-to-Plane 的快速收敛特性和降采样带来的计算加速。',
    enAnswer: '(a) Angle is more important — if the initial angle is too large (>45°), even Point-to-Plane may fail; at small angles, the variant mainly affects convergence speed rather than success rate. (b) Recommend Point-to-Plane + downsampling: voxel filter to 10% points, run 15 iterations at large angle for coarse registration, then 10 iterations at full resolution for refinement. This leverages Point-to-Plane\'s fast convergence and the computational acceleration from downsampling.' },

  { type: 'exercise', id: 'ch7-ex2',
    question: '综合实验 3 的结果和第五章的收敛理论：(a) 噪声如何影响收敛因子 ρ？给出你的推理。(b) 如果数据噪声很大，你认为使用"粗糙"的收敛判据（如误差变化量阈值设为 1e-3 而不是 1e-6）是明智的吗？为什么？(c) 设计一个自适应的噪声处理策略——当算法检测到噪声水平高时，自动调整某些参数。',
    enQuestion: 'Synthesizing Experiment 3 results and Chapter 5\'s convergence theory: (a) How does noise affect the convergence factor ρ? Provide your reasoning. (b) For noisy data, is using a "coarse" convergence criterion (error delta threshold 1e-3 instead of 1e-6) wise? Why? (c) Design an adaptive noise handling strategy that automatically adjusts parameters when high noise is detected.',
    hint: '(a) 噪声改变了误差面的形状——它在误差面上增加了"纹路"，使得收敛路径更加曲折。(b) 噪声限制了可以达到的最高精度——追求过低的误差阈值没有意义。(c) 考虑使用噪声水平估计来自动调整阈值、迭代上限和变体选择。',
    enHint: '(a) Noise changes the error surface shape — it adds "texture" to the surface, making the convergence path more tortuous. (b) Noise limits the maximum achievable precision — pursuing an overly low error threshold is meaningless. (c) Consider using noise level estimation to automatically adjust thresholds, iteration limits, and variant selection.',
    answer: '(a) 噪声会增加收敛因子 ρ（使收敛变慢），因为噪声在误差面上引入了随机起伏，ICP 在"下降"过程中会因为这些起伏而偏离最优路径。高噪声水平下，ρ 可能从 0.7 增加到 0.9 以上。(b) 是的——噪声限制了可达精度。如果数据本身有 0.05 的噪声水平，设定 1e-6 的误差阈值是浪费计算资源，因为算法永远无法达到那么低的误差。更合理的做法是将阈值设为与噪声水平相当的数值（如 1e-3 或 1e-2）。(c) 自适应策略：首先在第一次迭代中估计噪声水平（如通过匹配误差的分布），然后自动选择 (1) 收敛阈值 = 10 × 估计噪声水平；(2) 最大迭代次数 = 50 + 50 × (噪声水平)；(3) 如果噪声超过 0.1，自动切换到 Point-to-Plane 并启用鲁棒核函数。',
    enAnswer: '(a) Noise increases the convergence factor ρ (slowing convergence) because it introduces random undulations in the error surface, causing ICP to deviate from the optimal path during descent. At high noise, ρ may increase from 0.7 to above 0.9. (b) Yes — noise limits achievable precision. If the data has 0.05 noise, setting a 1e-6 error threshold wastes computation because the algorithm can never reach that level. A reasonable approach sets the threshold comparable to the noise level (e.g., 1e-3 or 1e-2). (c) Adaptive strategy: estimate noise level from matching error distribution in the first iteration, then automatically select: (1) convergence threshold = 10 × estimated noise level; (2) max iterations = 50 + 50 × noise level; (3) if noise > 0.1, switch to Point-to-Plane and enable a robust kernel.' },
];

const enBlocks = [
  { type: 'chapter-header', number: 'Lab', enNumber: 'Lab', title: 'Guided Interactive Lab', enTitle: 'Guided Interactive Lab', subtitle: 'Deepen your understanding of ICP through hands-on experiments', enSubtitle: 'Deepen your understanding of ICP through hands-on experiments' },

  // =========================================================================
  // Introduction
  // =========================================================================

  { type: 'heading', level: 2, id: 'sec-实验简介', zh: '实验简介', en: 'Introduction' },

  { type: 'toc', items: [
    { id: 'sec-实验-1-初始对齐的影响', zh: '实验 1：初始对齐的影响', en: 'Experiment 1: Effect of Initial Alignment on Convergence' },
    { id: 'sec-实验-2-p2p-与-p2pl-对比', zh: '实验 2：P2P 与 P2PL 对比', en: 'Experiment 2: Point-to-Point vs Point-to-Plane' },
    { id: 'sec-实验-3-噪声鲁棒性', zh: '实验 3：噪声鲁棒性', en: 'Experiment 3: Noise Robustness' },
    { id: 'sec-自由模式', zh: '自由模式', en: 'Free Mode' },
    { id: 'sec-实验报告问题', zh: '实验报告问题', en: 'Lab Report Questions' },
  ] },

  { type: 'paragraph', zh: '现在是时候亲自动手实验 ICP 算法了！', en: 'Now it is time to experiment with ICP yourself! In the previous chapters, we learned about the principles, mathematical derivation, convergence properties, and variants of ICP. Only through hands-on experimentation can you build true intuition. This chapter provides a series of structured experiments, each focusing on one core aspect of ICP.' },

  { type: 'paragraph', zh: '每个实验包含明确的问题、步骤、记录表格和分析问题。完成所有实验后可进入自由模式。', en: 'Each experiment includes a clear research question, detailed procedures, data recording tables, and analysis questions. After completing all experiments, you can enter free mode for unrestricted exploration.' },

  { type: 'callout', style: 'bordered', title: '如何使用本实验', enTitle: 'How to Use This Lab', zh: '按顺序做实验 1→2→3，每个需 10-15 分钟。观察 3D 场景和误差曲线。', en: 'Follow experiments 1→2→3, each taking 10-15 minutes. Observe the 3D scene and error chart. Answer the analysis questions after each experiment.' },

  { type: 'space' },

  // =========================================================================
  // Experiment 1: Effect of Initial Alignment
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-实验-1-初始对齐的影响', zh: '实验 1：初始对齐的影响', en: 'Experiment 1: Effect of Initial Alignment on Convergence' },

  { type: 'paragraph', zh: '研究问题：初始旋转角度如何影响 ICP 的收敛结果？', en: 'Research Question: How does the initial rotation angle affect ICP convergence? At what angle does ICP begin to fail?' },

  { type: 'heading', level: 3, zh: '背景', en: 'Background' },

  { type: 'paragraph', zh: '初始猜测的质量对 ICP 最终结果至关重要。本实验探索初始旋转角度与收敛结果之间的关系。', en: 'The quality of the initial guess is critical to ICP\'s final result. This experiment systematically explores the relationship between initial rotation angle and convergence outcome.' },

  { type: 'heading', level: 3, zh: '步骤', en: 'Procedure' },

  { type: 'list', items: [
    { zh: '选择 Bunny 模型，Point-to-Plane 变体。', en: 'Select the Bunny model, Point-to-Plane variant.' },
    { zh: '在 10°、20°、30°、45°、60°、90° 下分别运行 ICP，记录最终误差和迭代次数。', en: 'Run ICP at 10°, 20°, 30°, 45°, 60°, and 90° initial angles, recording final error and iteration counts.' },
    { zh: '注意每次运行时 ICP 是否正确收敛（视觉检查对齐质量）。', en: 'Note whether ICP converges correctly each time (visual check of alignment quality).' },
  ] },

  { type: 'table',
    headers: ['初始角度', '最终误差', '迭代次数', '是否正确配准'],
    enHeaders: ['Initial Angle', 'Final Error', 'Iterations', 'Correct Alignment?'],
    rows: [
      [{ zh: '10°', en: '10°' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }],
      [{ zh: '20°', en: '20°' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }],
      [{ zh: '30°', en: '30°' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }],
      [{ zh: '45°', en: '45°' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }],
      [{ zh: '60°', en: '60°' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }],
      [{ zh: '90°', en: '90°' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }],
    ]
  },

  { type: 'heading', level: 3, zh: '分析问题', en: 'Analysis Questions' },

  { type: 'list', items: [
    { zh: '在哪个角度之前 ICP 始终能正确收敛？', en: 'Below what angle does ICP always converge correctly?' },
    { zh: '哪个角度开始出现错误的局部最小值？', en: 'At what angle do wrong local minima start appearing?' },
    { zh: '角度越大，迭代次数如何变化？', en: 'How does the iteration count change with larger angles?' },
    { zh: '如果用 Point-to-Point 重复，结果会有何不同？', en: 'How would the results differ with Point-to-Point?' },
  ] },

  { type: 'space' },

  // =========================================================================
  // Experiment 2: Point-to-Point vs Point-to-Plane
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-实验-2-p2p-与-p2pl-对比', zh: '实验 2：P2P 与 P2PL 对比', en: 'Experiment 2: Point-to-Point vs Point-to-Plane' },

  { type: 'paragraph', zh: '研究问题：Point-to-Plane 比 Point-to-Point 快多少？', en: 'Research Question: How much faster is Point-to-Plane compared to Point-to-Point? Under what conditions is the difference most pronounced?' },

  { type: 'heading', level: 3, zh: '背景', en: 'Background' },

  { type: 'paragraph', zh: '本实验量化 Point-to-Plane 的理论优势。使用 Sphere 模型（平滑表面，法向量明确），在相同条件下运行两种变体。', en: 'This experiment quantifies the theoretical advantages of Point-to-Plane. Use the Sphere model (smooth surface with clear normals), and run both variants under identical conditions.' },

  { type: 'heading', level: 3, zh: '步骤', en: 'Procedure' },

  { type: 'list', items: [
    { zh: '选择 Sphere 模型，设初始角 30°。', en: 'Select Sphere model, set initial angle to 30°.' },
    { zh: '用 Point-to-Point 运行并记录。', en: 'Run with Point-to-Point and record.' },
    { zh: '重置后用 Point-to-Plane 运行并记录。', en: 'Reset, run with Point-to-Plane and record.' },
    { zh: '在 10° 和 60° 下重复对比。', en: 'Repeat the comparison at 10° and 60°.' },
  ] },

  { type: 'table',
    headers: ['初始角度', '变体', '迭代次数', '最终误差', '收敛结果'],
    enHeaders: ['Initial Angle', 'Variant', 'Iterations', 'Final Error', 'Convergence'],
    rows: [
      [{ zh: '30°', en: '30°' }, { zh: 'P2P', en: 'P2P' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }],
      [{ zh: '30°', en: '30°' }, { zh: 'P2PL', en: 'P2PL' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }],
      [{ zh: '10°', en: '10°' }, { zh: 'P2P', en: 'P2P' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }],
      [{ zh: '10°', en: '10°' }, { zh: 'P2PL', en: 'P2PL' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }],
      [{ zh: '60°', en: '60°' }, { zh: 'P2P', en: 'P2P' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }],
      [{ zh: '60°', en: '60°' }, { zh: 'P2PL', en: 'P2PL' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }],
    ]
  },

  { type: 'heading', level: 3, zh: '分析问题', en: 'Analysis Questions' },

  { type: 'list', items: [
    { zh: 'Point-to-Plane 比 Point-to-Point 快多少（迭代次数比）？', en: 'How much faster is Point-to-Plane than Point-to-Point (iteration ratio)?' },
    { zh: '两者的最终误差是否相同？', en: 'Do both achieve the same final error?' },
    { zh: '在 Bunny 上差异是否同样明显？为什么？', en: 'Is the difference as pronounced on Bunny? Why or why not?' },
    { zh: '结果是否与第六章的理论一致？', en: 'Do results align with Chapter 6 theory?' },
  ] },

  { type: 'space' },

  // =========================================================================
  // Experiment 3: Noise Robustness
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-实验-3-噪声鲁棒性', zh: '实验 3：噪声鲁棒性', en: 'Experiment 3: Noise Robustness' },

  { type: 'paragraph', zh: '研究问题：噪声水平如何影响 ICP 的配准精度？', en: 'Research Question: How does noise level affect ICP registration accuracy? How do different variants differ in noise sensitivity?' },

  { type: 'heading', level: 3, zh: '背景', en: 'Background' },

  { type: 'paragraph', zh: '真实数据总含有噪声。本实验帮助理解 ICP 在不同噪声水平下的表现。', en: 'Real data always contains noise. This experiment helps understand ICP performance across different noise levels.' },

  { type: 'heading', level: 3, zh: '步骤', en: 'Procedure' },

  { type: 'list', items: [
    { zh: '选择 Bunny 模型，Point-to-Plane，初始角 20°。', en: 'Select Bunny model, Point-to-Plane, initial angle 20°.' },
    { zh: '在噪声 0、0.02、0.05、0.10、0.20 下运行并记录。', en: 'Run at noise levels 0, 0.02, 0.05, 0.10, 0.20 and record.' },
    { zh: '切换到 Point-to-Point，重复所有噪声水平。', en: 'Switch to Point-to-Point, repeat all noise levels.' },
  ] },

  { type: 'table',
    headers: ['噪声水平', 'P2P 最终误差', 'P2PL 最终误差', 'P2P 迭代次数', 'P2PL 迭代次数'],
    enHeaders: ['Noise Level', 'P2P Final Error', 'P2PL Final Error', 'P2P Iterations', 'P2PL Iterations'],
    rows: [
      [{ zh: '0', en: '0' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }],
      [{ zh: '0.02', en: '0.02' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }],
      [{ zh: '0.05', en: '0.05' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }],
      [{ zh: '0.10', en: '0.10' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }],
      [{ zh: '0.20', en: '0.20' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }, { zh: '—', en: '—' }],
    ]
  },

  { type: 'heading', level: 3, zh: '分析问题', en: 'Analysis Questions' },

  { type: 'list', items: [
    { zh: '最终误差随噪声如何变化？线性还是指数？', en: 'How does final error change with noise? Linear or exponential?' },
    { zh: '哪种变体对噪声更敏感？为什么？', en: 'Which variant is more noise-sensitive? Why?' },
    { zh: '高噪声下迭代次数有何变化？', en: 'How do iteration counts change at high noise?' },
    { zh: '高噪声+简单几何数据的最佳策略是什么？', en: 'Best strategy for high noise + simple geometry?' },
  ] },

  { type: 'space' },

  // =========================================================================
  // Free Mode
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-自由模式', zh: '自由模式', en: 'Free Mode' },

  { type: 'paragraph', zh: '完成上述实验后，使用控制面板进行自由探索。建议方向：', en: 'After completing the experiments, use the control panel for free exploration. Suggested directions:' },

  { type: 'list', items: [
    { zh: '探索 Bunny 模型上 ICP 的"收敛边界"。', en: 'Explore ICP\'s "convergence boundary" on the Bunny model.' },
    { zh: 'Helix 模型——非刚性形状，ICP 能成功吗？', en: 'Helix model — can ICP succeed on this non-rigid shape?' },
    { zh: '观察匹配线的可视化，了解对应关系。', en: 'Observe match line visualizations to understand correspondences.' },
    { zh: '探索角度和噪声的交互效应。', en: 'Explore interaction effects between angle and noise.' },
    { zh: '比较 GICP（如果可用）与 Point-to-Plane 在高噪声下的表现。', en: 'Compare GICP (if available) vs Point-to-Plane under high noise.' },
  ] },

  { type: 'space' },

  // =========================================================================
  // Exercises (Lab Report Questions)
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-实验报告问题', zh: '实验报告问题', en: 'Lab Report Questions' },

  { type: 'exercise', id: 'ch7-ex1',
    question: '综合实验 1 和 2：(a) 初始角度和变体哪个因素更重要？(b) 大角度（60°）+ 20 次迭代限制下的策略？',
    enQuestion: 'Synthesizing Experiments 1 and 2: (a) Which factor is more important — angle or variant? (b) Strategy with 60° initial angle and only 20 iterations allowed?',
    hint: '考虑多分辨率策略。',
    enHint: 'Consider multi-resolution strategy.',
    answer: '(a) 角度更重要。大角度即使 P2PL 也可能失败。(b) P2PL + 体素降采样到 10%，15 次粗配准 + 10 次精配准。',
    enAnswer: '(a) Angle is more critical. At large angles even P2PL can fail. (b) Point-to-Plane + voxel downsample to 10%, 15 coarse iterations + 10 fine iterations.' },

  { type: 'exercise', id: 'ch7-ex2',
    question: '综合实验 3 和收敛理论：(a) 噪声如何影响收敛因子 ρ？(b) 高噪声下使用粗收敛判据是否明智？(c) 设计自适应噪声处理策略。',
    enQuestion: 'Synthesizing Experiment 3 and convergence theory: (a) How does noise affect ρ? (b) Is coarse convergence criterion wise for noisy data? (c) Design an adaptive noise handling strategy.',
    hint: '噪声增加了误差面的"起伏"，限制了可达精度。',
    enHint: 'Noise adds "undulations" to the error surface and limits achievable precision.',
    answer: '(a) ρ 增大（收敛变慢），高噪声下 ρ 可能从 0.7 升到 0.9+。(b) 明智——噪声限制了可达精度。(c) 自动估计噪声水平，调整阈值、迭代上限和变体选择。',
    enAnswer: '(a) ρ increases (slower convergence), potentially from 0.7 to 0.9+ at high noise. (b) Yes — noise limits achievable precision, so loose thresholds save computation. (c) Auto-estimate noise, adjust threshold (= 10x noise), max iterations, and switch to robust variant if noise > 0.1.' },
];

export const html = `
<div lang="zh" class="lang-content">${buildContent(zhBlocks, 'zh')}
</div>
<div lang="en" class="lang-content" style="display:none">${buildContent(enBlocks, 'en')}
</div>

<div class="canvas-container" id="ch7-visualizer" style="height:480px"></div>

<div id="ch7-split-view" style="display:none;">
  <div class="split-view" style="display:grid;grid-template-columns:1fr 1fr;gap:16px;">
    <div>
      <div class="canvas-container" id="ch7-left" style="height:400px;"></div>
      <div style="text-align:center;font-size:13px;color:var(--text-secondary);">Point-to-Point ICP</div>
    </div>
    <div>
      <div class="canvas-container" id="ch7-right" style="height:400px;"></div>
      <div style="text-align:center;font-size:13px;color:var(--text-secondary);">Point-to-Plane ICP</div>
    </div>
  </div>
</div>

<div class="control-panel" style="flex-wrap:wrap;">
  <label data-i18n="label-mode">模式：</label>
  <select id="ch7-mode">
    <option value="single" data-i18n="label-single">单视图</option>
    <option value="split" data-i18n="label-split">并排对比</option>
  </select>
  <label data-i18n="label-model">点云：</label>
  <select id="ch7-model">
    <option value="bunny">🐰 Bunny</option>
    <option value="helix">🌀 Helix</option>
    <option value="sphere">⚪ Sphere</option>
  </select>
  <label data-i18n="label-variant">变体：</label>
  <select id="ch7-variant">
    <option value="point">Point-to-Point</option>
    <option value="plane">Point-to-Plane</option>
  </select>
  <label data-i18n="label-noise">噪声：</label>
  <input type="range" id="ch7-noise" min="0" max="0.3" step="0.01" value="0.02">
  <span id="ch7-noise-disp">0.02</span>
  <label data-i18n="label-angle">角度：</label>
  <input type="range" id="ch7-angle" min="0" max="90" value="30">
  <span id="ch7-angle-disp">30°</span>
  <button id="ch7-run" data-i18n="btn-run">运行 ICP</button>
  <button id="ch7-reset" class="secondary" data-i18n="btn-reset">重置</button>
</div>

<div class="split-view" style="display:grid;grid-template-columns:1fr 1fr;gap:16px;">
  <div class="info-card bordered" style="padding:16px;font-size:14px;">
    <strong data-i18n="lab-results">结果</strong>
    <div id="ch7-results" style="margin-top:8px;font-family:var(--font-mono);font-size:13px;line-height:1.6;">
      <div data-i18n="lab-ready">等待运行...</div>
    </div>
  </div>
  <div class="canvas-container" id="ch7-chart" style="height:200px;border:1px solid var(--border);border-radius:var(--radius);"></div>
</div>
`;

let ch7Viz = null;
let ch7Chart = null;
let ch7Left = null, ch7Right = null;

export function init() {
  if (ch7Viz) { ch7Viz.dispose(); ch7Viz = null; }
  if (ch7Chart) { ch7Chart.dispose(); ch7Chart = null; }
  if (ch7Left) { ch7Left.dispose(); ch7Left = null; }
  if (ch7Right) { ch7Right.dispose(); ch7Right = null; }

  document.getElementById('ch7-noise').addEventListener('input', function() {
    document.getElementById('ch7-noise-disp').textContent = parseFloat(this.value).toFixed(2);
  });
  document.getElementById('ch7-angle').addEventListener('input', function() {
    document.getElementById('ch7-angle-disp').textContent = this.value + '°';
  });
  document.getElementById('ch7-run').addEventListener('click', labRun);
  document.getElementById('ch7-reset').addEventListener('click', labReset);
  document.getElementById('ch7-model').addEventListener('change', labReset);

  // Mode switching
  document.getElementById('ch7-mode').addEventListener('change', function() {
    const isSplit = this.value === 'split';
    document.getElementById('ch7-visualizer').style.display = isSplit ? 'none' : '';
    document.getElementById('ch7-split-view').style.display = isSplit ? '' : 'none';
  });

  import('../viz/scene.js').then(({ IcpVisualizer }) => {
    ch7Viz = new IcpVisualizer('ch7-visualizer');
    if (document.getElementById('ch7-left')) {
      ch7Left = new IcpVisualizer('ch7-left');
      ch7Right = new IcpVisualizer('ch7-right');
    }
  });
  import('../viz/chart.js').then(({ ErrorChart }) => {
    ch7Chart = new ErrorChart('ch7-chart');
  });

  labReset();
}

function labReset() {
  if (!ch7Viz) return;
  const model = document.getElementById('ch7-model').value;
  import('../icp/base.js').then(({ IcpBase }) => {
    import('../icp/point-to-plane.js').then(({ IcpPointToPlane }) => {
      import('../data/models.js').then(({ generateBunny, generateHelix, generateSphere, transformPoints }) => {
        import('../math/matrix.js').then(({ eulerToMatrix }) => {
          const angle = parseFloat(document.getElementById('ch7-angle').value);
          const noise = parseFloat(document.getElementById('ch7-noise').value);
          let src;
          switch(model) {
            case 'helix': src = generateHelix(400); break;
            case 'sphere': src = generateSphere(400, 1.5); break;
            default: src = generateBunny(400);
          }
          const R_gt = eulerToMatrix([30, 20, 15]);
          const tgt = transformPoints(src, R_gt, [1.0, 0.6, 0.4], noise);
          ch7Viz.clearSource();
          ch7Viz.addSourcePoints(src, 0xFF6B6B, 0.07);
          ch7Viz.addTargetPoints(tgt, 0x4488ff, 0.07);
          ch7Viz.clearMatchLines();
          if (ch7Left && ch7Right) {
            ch7Left.clearAll();
            ch7Left.addSourcePoints(src, 0xFF6B6B, 0.07);
            ch7Left.addTargetPoints(tgt, 0x4488ff, 0.07);
            ch7Right.clearAll();
            ch7Right.addSourcePoints(src, 0xFF6B6B, 0.07);
            ch7Right.addTargetPoints(tgt, 0x4488ff, 0.07);
          }
          if (ch7Chart) {
            ch7Chart.clear();
            // Reset chart to single dataset
            const chart = ch7Chart.chart;
            if (chart) {
              while (chart.data.datasets.length > 1) {
                chart.data.datasets.pop();
              }
              chart.data.datasets[0].label = 'Error';
              chart.data.datasets[0].borderColor = '#6C5CE7';
              chart.data.datasets[0].pointBackgroundColor = '#6C5CE7';
              chart.data.datasets[0].backgroundColor = 'rgba(108, 92, 231, 0.1)';
            }
          }
          document.getElementById('ch7-results').innerHTML = '<div data-i18n="lab-ready">等待运行...</div>';
        });
      });
    });
  });
}

function labRun() {
  if (!ch7Viz) return;
  const mode = document.getElementById('ch7-mode').value;
  const variant = document.getElementById('ch7-variant').value;
  const angle = parseFloat(document.getElementById('ch7-angle').value);
  const noise = parseFloat(document.getElementById('ch7-noise').value);
  const model = document.getElementById('ch7-model').value;

  import('../icp/base.js').then(({ IcpBase }) => {
    import('../icp/point-to-plane.js').then(({ IcpPointToPlane }) => {
      import('../data/models.js').then(({ generateBunny, generateHelix, generateSphere, transformPoints }) => {
        import('../math/matrix.js').then(({ eulerToMatrix }) => {
          let src;
          switch(model) {
            case 'helix': src = generateHelix(400); break;
            case 'sphere': src = generateSphere(400, 1.5); break;
            default: src = generateBunny(400);
          }
          const R_gt = eulerToMatrix([30, 20, 15]);
          const tgt = transformPoints(src, R_gt, [1.0, 0.6, 0.4], noise);
          const R_init = eulerToMatrix([angle, angle * 0.5, 0]);

          if (mode === 'split' && ch7Left && ch7Right) {
            runSplitMode(IcpBase, IcpPointToPlane, src, tgt, R_init, noise, model, angle);
          } else {
            runSingleMode(variant, IcpBase, IcpPointToPlane, src, tgt, R_init, noise, model, angle);
          }
        });
      });
    });
  });
}

function runSingleMode(variant, IcpBase, IcpPointToPlane, src, tgt, R_init, noise, model, angle) {
  const engine = variant === 'point' ? new IcpBase() : new IcpPointToPlane();
  engine.setData(src, tgt);
  engine.setInitialTransform(R_init, [0.5, 0.3, 0.1]);

  ch7Viz.clearSource();
  ch7Viz.addSourcePoints(src, 0xFF6B6B, 0.07);
  ch7Viz.clearMatchLines();
  if (ch7Chart) ch7Chart.clear();

  const steps = engine.iterate(50);
  const history = engine.getErrorHistory();
  if (ch7Chart) {
    history.forEach((e, i) => ch7Chart.update(history.slice(0, i + 1)));
  }

  let i = 0;
  const timer = setInterval(() => {
    if (i >= steps.length) {
      clearInterval(timer);
      const last = steps[steps.length - 1];
      const variantName = variant === 'point' ? 'Point-to-Point' : 'Point-to-Plane';
      document.getElementById('ch7-results').innerHTML =
        `变体: ${variantName}<br>` +
        `迭代: ${last.iteration}<br>` +
        `最终误差: ${last.error.toFixed(6)}<br>` +
        `是否收敛: ${last.converged ? '是' : '否'}<br>` +
        `模型: ${model}<br>` +
        `噪声: ${noise.toFixed(2)}<br>` +
        `初始角度: ${angle}°`;
      return;
    }
    const h = engine.history[i];
    if (h) {
      ch7Viz.clearSource();
      ch7Viz.addSourcePoints(
        src.map(p => [
          h.R[0][0]*p[0] + h.R[0][1]*p[1] + h.R[0][2]*p[2] + h.t[0],
          h.R[1][0]*p[0] + h.R[1][1]*p[1] + h.R[1][2]*p[2] + h.t[1],
          h.R[2][0]*p[0] + h.R[2][1]*p[1] + h.R[2][2]*p[2] + h.t[2]
        ]), 0xFF6B6B, 0.07);
    }
    i++;
  }, 200);
}

function runSplitMode(IcpBase, IcpPointToPlane, src, tgt, R_init, noise, model, angle) {
  const engineLeft = new IcpBase();
  engineLeft.setData(src, tgt);
  engineLeft.setInitialTransform(R_init, [0.5, 0.3, 0.1]);

  const engineRight = new IcpPointToPlane();
  engineRight.setData(src, tgt);
  engineRight.setInitialTransform(R_init, [0.5, 0.3, 0.1]);

  ch7Left.clearAll();
  ch7Left.addSourcePoints(src, 0xFF6B6B, 0.07);
  ch7Left.addTargetPoints(tgt, 0x4488ff, 0.07);

  ch7Right.clearAll();
  ch7Right.addSourcePoints(src, 0xFF6B6B, 0.07);
  ch7Right.addTargetPoints(tgt, 0x4488ff, 0.07);

  if (ch7Chart) ch7Chart.clear();

  const stepsLeft = engineLeft.iterate(50);
  const stepsRight = engineRight.iterate(50);
  const historyLeft = engineLeft.getErrorHistory();
  const historyRight = engineRight.getErrorHistory();

  if (ch7Chart) {
    const chart = ch7Chart.chart;
    chart.data.datasets[0].label = 'Point-to-Point';
    chart.data.datasets[0].borderColor = '#6C5CE7';
    chart.data.datasets[0].pointBackgroundColor = '#6C5CE7';
    chart.data.datasets[0].backgroundColor = 'rgba(108,92,231,0.1)';
    // Add second dataset for Point-to-Plane comparison
    chart.data.datasets.push({
      label: 'Point-to-Plane',
      data: [],
      borderColor: '#ff6b6b',
      backgroundColor: 'rgba(255,107,107,0.1)',
      borderWidth: 2,
      pointRadius: 3,
      pointBackgroundColor: '#ff6b6b',
      fill: true,
      tension: 0.3
    });
  }

  let i = 0;
  const timer = setInterval(() => {
    const doneLeft = i >= stepsLeft.length;
    const doneRight = i >= stepsRight.length;

    if (doneLeft && doneRight) {
      clearInterval(timer);
      const lastLeft = stepsLeft[stepsLeft.length - 1];
      const lastRight = stepsRight[stepsRight.length - 1];
      document.getElementById('ch7-results').innerHTML =
        `<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
          <div>
            <strong>Point-to-Point</strong><br>
            迭代: ${lastLeft.iteration}<br>
            最终误差: ${lastLeft.error.toFixed(6)}<br>
            是否收敛: ${lastLeft.converged ? '是' : '否'}
          </div>
          <div>
            <strong>Point-to-Plane</strong><br>
            迭代: ${lastRight.iteration}<br>
            最终误差: ${lastRight.error.toFixed(6)}<br>
            是否收敛: ${lastRight.converged ? '是' : '否'}
          </div>
        </div>
        <div style="margin-top:8px;">
          模型: ${model} | 噪声: ${noise.toFixed(2)} | 初始角度: ${angle}°
        </div>`;
      return;
    }

    if (!doneLeft) {
      const h = engineLeft.history[i];
      if (h) {
        ch7Left.clearSource();
        ch7Left.addSourcePoints(
          src.map(p => [
            h.R[0][0]*p[0] + h.R[0][1]*p[1] + h.R[0][2]*p[2] + h.t[0],
            h.R[1][0]*p[0] + h.R[1][1]*p[1] + h.R[1][2]*p[2] + h.t[1],
            h.R[2][0]*p[0] + h.R[2][1]*p[1] + h.R[2][2]*p[2] + h.t[2]
          ]), 0xFF6B6B, 0.07);
      }
    }

    if (!doneRight) {
      const h = engineRight.history[i];
      if (h) {
        ch7Right.clearSource();
        ch7Right.addSourcePoints(
          src.map(p => [
            h.R[0][0]*p[0] + h.R[0][1]*p[1] + h.R[0][2]*p[2] + h.t[0],
            h.R[1][0]*p[0] + h.R[1][1]*p[1] + h.R[1][2]*p[2] + h.t[1],
            h.R[2][0]*p[0] + h.R[2][1]*p[1] + h.R[2][2]*p[2] + h.t[2]
          ]), 0xFF6B6B, 0.07);
      }
    }

    if (ch7Chart) {
      const chart = ch7Chart.chart;
      const labels = [];
      const dataLeft = [];
      const dataRight = [];
      const maxLen = Math.max(historyLeft.length, historyRight.length);
      for (let j = 0; j <= i && j < maxLen; j++) {
        labels.push(j);
        dataLeft.push(j < historyLeft.length ? historyLeft[j].error : null);
        dataRight.push(j < historyRight.length ? historyRight[j].error : null);
      }
      chart.data.labels = labels;
      chart.data.datasets[0].data = dataLeft;
      if (chart.data.datasets.length > 1) {
        chart.data.datasets[1].data = dataRight;
      }
      chart.update('none');
    }

    i++;
  }, 200);
}
