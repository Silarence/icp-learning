import { buildContent } from '../renderer.js';
import { glossary } from '../glossary.js';

// Generate glossary definition blocks from the imported glossary
const glossaryBlocks = glossary.map(entry => ({
  type: 'definition',
  term: entry.term,
  enTerm: entry.en,
  zh: entry.zh,
  en: entry.en
}));

const zhBlocks = [
  { type: 'chapter-header', number: '附录', enNumber: 'Appendix', title: '参考文献与术语表', enTitle: 'References & Glossary', subtitle: '核心论文、延伸阅读与完整术语表', enSubtitle: 'Core papers, further reading, and complete terminology glossary' },

  // =========================================================================
  // Original Paper
  // =========================================================================

  { type: 'heading', level: 2, id: 'sec-原始论文', zh: '原始论文', en: 'Original Paper' },

  { type: 'toc', items: [
    { id: 'sec-关键变体论文', zh: '关键变体论文', en: 'Key Variant Papers' },
    { id: 'sec-延伸阅读', zh: '延伸阅读', en: 'Further Reading' },
    { id: 'sec-完整术语表', zh: '完整术语表', en: 'Complete Glossary' },
  ] },

  { type: 'paragraph', zh: '迭代最近点（ICP）算法由 Besl 和 McKay 于 1992 年在 IEEE 模式分析与机器智能汇刊（TPAMI）上正式提出。这篇论文是三维点云配准领域被引用最多的文献之一，至今仍被广泛引用。论文提出了 ICP 算法的完整框架，包括五个核心步骤的定义、单调收敛性的证明、以及在不同应用场景下的实验结果。', en: 'The Iterative Closest Point (ICP) algorithm was formally introduced by Besl and McKay in 1992 in the IEEE Transactions on Pattern Analysis and Machine Intelligence (TPAMI). This paper is one of the most cited works in the field of 3D point cloud registration and remains widely referenced. It presents the complete ICP framework, including the definition of five core steps, proof of monotonic convergence, and experimental results across different application scenarios.' },

  { type: 'callout', style: 'bordered', title: '引用格式', enTitle: 'Citation', zh: 'Besl, P.J. and McKay, N.D., "A Method for Registration of 3-D Shapes", IEEE Transactions on Pattern Analysis and Machine Intelligence, Vol. 14, No. 2, pp. 239-256, 1992.', en: 'Besl, P.J. and McKay, N.D., "A Method for Registration of 3-D Shapes", IEEE Transactions on Pattern Analysis and Machine Intelligence, Vol. 14, No. 2, pp. 239-256, 1992.' },

  { type: 'paragraph', zh: '该论文的主要贡献包括：(1) 首次系统性地提出了 ICP 算法的完整框架；(2) 从数学上证明了 ICP 的单调收敛性质——每次迭代误差非增；(3) 展示了 ICP 在自由形态曲面配准中的有效性；(4) 讨论了多种点选择策略、匹配策略和权重策略对配准结果的影响。值得注意的是，Besl 和 McKay 的原始论文已经预见到了 ICP 的许多变体方向，如点选择、加权和异常值剔除等。', en: 'The main contributions of this paper include: (1) the first systematic presentation of the complete ICP framework; (2) a mathematical proof of ICP\'s monotonic convergence — the error never increases; (3) a demonstration of ICP effectiveness for free-form surface registration; (4) a discussion of how different point selection, matching, and weighting strategies affect registration results. Notably, Besl and McKay\'s original paper already anticipated many directions for ICP variants, such as point selection, weighting, and outlier rejection.' },

  // =========================================================================
  // Key Variant Papers
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-关键变体论文', zh: '关键变体论文', en: 'Key Variant Papers' },

  { type: 'paragraph', zh: '以下是 ICP 算法发展历程中最重要的几篇变体论文，每一篇都针对 ICP 的某个特定方面做出了重大改进：', en: 'Below are the most important variant papers in the development of the ICP algorithm, each making significant improvements to a specific aspect of ICP:' },

  { type: 'definition', term: 'Point-to-Plane ICP', enTerm: 'Point-to-Plane ICP', zh: 'Chen, Y. and Medioni, G., "Object Modelling by Registration of Multiple Range Images", Image and Vision Computing, Vol. 10, No. 3, pp. 145-155, 1992. 与 Besl & McKay 同年发表，提出使用点到切平面距离代替点到点距离作为误差度量，显着提高了平滑表面上的收敛速度。', en: 'Chen, Y. and Medioni, G., "Object Modelling by Registration of Multiple Range Images", Image and Vision Computing, Vol. 10, No. 3, pp. 145-155, 1992. Published the same year as Besl & McKay, proposing the use of point-to-plane distance instead of point-to-point distance as the error metric, significantly improving convergence speed on smooth surfaces.' },

  { type: 'definition', term: 'ICP 变体综述', enTerm: 'ICP Variants Survey', zh: 'Rusinkiewicz, S. and Levoy, M., "Efficient Variants of the ICP Algorithm", in Proceedings of 3DIM, pp. 145-152, 2001. 系统性地对比了 ICP 的不同变体在六个阶段（选择、匹配、加权、剔除、最小化、收敛判据）的选择对配准精度和速度的影响。提出了"投影法" (Projection-based Matching) 来加速最近邻搜索。', en: 'Rusinkiewicz, S. and Levoy, M., "Efficient Variants of the ICP Algorithm", in Proceedings of 3DIM, pp. 145-152, 2001. Systematically compares how different ICP variant choices across six stages (selection, matching, weighting, rejection, minimization, convergence) affect registration accuracy and speed. Introduced Projection-based Matching for accelerating nearest neighbor search.' },

  { type: 'definition', term: 'Generalized ICP', enTerm: 'Generalized ICP', zh: 'Segal, A., Haehnel, D. and Thrun, S., "Generalized-ICP", in Proceedings of Robotics: Science and Systems, 2009. 将 Point-to-Point 和 Point-to-Plane 统一到一个概率框架下。通过协方差矩阵建模点云的结构特性，GICP 能够自动在不同表面类型上选择最优的误差度量。', en: 'Segal, A., Haehnel, D. and Thrun, S., "Generalized-ICP", in Proceedings of Robotics: Science and Systems, 2009. Unifies Point-to-Point and Point-to-Plane under a single probabilistic framework. By modeling point cloud structural properties through covariance matrices, GICP can automatically select the optimal error metric for different surface types.' },

  { type: 'definition', term: 'Sparse ICP', enTerm: 'Sparse ICP', zh: 'Bouaziz, S., Tagliasacchi, A. and Pauly, M., "Sparse Iterative Closest Point", Computer Graphics Forum (Symposium on Geometry Processing), Vol. 32, No. 5, pp. 1-11, 2013. 提出使用稀疏性诱导范数（L1 范数）代替 L2 范数作为误差函数，大大提高了 ICP 对离群点和噪声的鲁棒性。', en: 'Bouaziz, S., Tagliasacchi, A. and Pauly, M., "Sparse Iterative Closest Point", Computer Graphics Forum (Symposium on Geometry Processing), Vol. 32, No. 5, pp. 1-11, 2013. Proposes using sparsity-inducing norms (L1 norm) instead of L2 norm as the error function, greatly improving ICP robustness against outliers and noise.' },

  { type: 'space' },

  // =========================================================================
  // Further Reading
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-延伸阅读', zh: '延伸阅读', en: 'Further Reading' },

  { type: 'paragraph', zh: '以下几本书籍提供了与 ICP 密切相关的更广泛的数学和视觉基础：', en: 'The following books provide broader mathematical and visual foundations closely related to ICP:' },

  { type: 'list', items: [
    { zh: 'Hartley, R. and Zisserman, A., "Multiple View Geometry in Computer Vision", 2nd Edition, Cambridge University Press, 2003. 计算机视觉领域的经典著作，详细介绍了多视图几何、矩阵分解和三维重建的理论基础。其中关于 SVD 分解、本质矩阵和基础矩阵的内容与 ICP 中的数学方法直接相关。', en: 'Hartley, R. and Zisserman, A., "Multiple View Geometry in Computer Vision", 2nd Edition, Cambridge University Press, 2003. A classic in computer vision, covering the theoretical foundations of multi-view geometry, matrix decomposition, and 3D reconstruction. The sections on SVD decomposition, essential matrix, and fundamental matrix are directly relevant to ICP mathematics.' },
    { zh: 'Szeliski, R., "Computer Vision: Algorithms and Applications", 2nd Edition, Springer, 2022. 全面覆盖计算机视觉各个子领域的现代教材。其中点云配准、深度估计和三维重建的章节对理解 ICP 的应用背景有很大帮助。', en: 'Szeliski, R., "Computer Vision: Algorithms and Applications", 2nd Edition, Springer, 2022. A comprehensive modern textbook covering all subfields of computer vision. The chapters on point cloud registration, depth estimation, and 3D reconstruction are particularly helpful for understanding ICP\'s application context.' },
  ] },

  { type: 'callout', style: 'info', title: '网络资源', enTitle: 'Online Resources', zh: '点云库 PCL (Point Cloud Library) 提供了工业级的 ICP 实现，包括多种变体和优化；Open3D 是一个现代的三维数据处理库，其 ICP 实现简洁高效，是学习参考的良好选择。两者的文档和源码都在 GitHub 上开源。', en: 'The Point Cloud Library (PCL) provides production-grade ICP implementations including multiple variants and optimizations; Open3D is a modern 3D data processing library whose ICP implementation is clean and efficient, making it an excellent reference for learning. Both are open source on GitHub.' },

  { type: 'space' },

  // =========================================================================
  // Glossary
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-完整术语表', zh: '完整术语表', en: 'Complete Glossary' },

  { type: 'paragraph', zh: '以下按字母顺序列出了本教程中涉及的所有核心术语及其定义。每个术语包含中文名称、英文名称和详细解释。', en: 'Below is a complete list of all core terms used in this tutorial, organized alphabetically. Each entry includes the term name and a detailed definition.' },

  // =========================================================================
  // Appendix: All glossary terms generated from glossary.js
  // =========================================================================
  ...glossaryBlocks,

  { type: 'space' },

  { type: 'paragraph', zh: '本术语表共有 28 个条目，涵盖了 ICP 算法从基础数学概念到高级变体的核心术语。建议在学习各章节时随时查阅本术语表，帮助理解和记忆专业术语。', en: 'This glossary contains 28 entries covering ICP core terminology from basic mathematical concepts to advanced variants. We recommend consulting this glossary while studying each chapter to help understand and remember specialized terminology.' },

  { type: 'space' },
];

const enBlocks = [
  { type: 'chapter-header', number: 'Appendix', enNumber: 'Appendix', title: 'References & Glossary', enTitle: 'References & Glossary', subtitle: 'Core papers, further reading, and complete terminology glossary', enSubtitle: 'Core papers, further reading, and complete terminology glossary' },

  // =========================================================================
  // Original Paper
  // =========================================================================

  { type: 'heading', level: 2, id: 'sec-原始论文', zh: '原始论文', en: 'Original Paper' },

  { type: 'toc', items: [
    { id: 'sec-关键变体论文', zh: '关键变体论文', en: 'Key Variant Papers' },
    { id: 'sec-延伸阅读', zh: '延伸阅读', en: 'Further Reading' },
    { id: 'sec-完整术语表', zh: '完整术语表', en: 'Complete Glossary' },
  ] },

  { type: 'paragraph', zh: 'ICP 算法由 Besl 和 McKay 于 1992 年正式提出。', en: 'The Iterative Closest Point (ICP) algorithm was formally introduced by Besl and McKay in 1992 in the IEEE Transactions on Pattern Analysis and Machine Intelligence (TPAMI). This paper is one of the most cited works in the field of 3D point cloud registration and remains widely referenced. It presents the complete ICP framework, including the definition of five core steps, proof of monotonic convergence, and experimental results across different application scenarios.' },

  { type: 'callout', style: 'bordered', title: '引用格式', enTitle: 'Citation', zh: 'Besl, P.J. and McKay, N.D., "A Method for Registration of 3-D Shapes", IEEE TPAMI, Vol. 14, No. 2, pp. 239-256, 1992.', en: 'Besl, P.J. and McKay, N.D., "A Method for Registration of 3-D Shapes", IEEE Transactions on Pattern Analysis and Machine Intelligence, Vol. 14, No. 2, pp. 239-256, 1992.' },

  { type: 'paragraph', zh: '该论文的主要贡献包括完整的 ICP 框架、单调收敛性证明和多种策略的讨论。', en: 'The main contributions of this paper include the complete ICP framework, a mathematical proof of ICP\'s monotonic convergence, a demonstration of its effectiveness for free-form surface registration, and a discussion of different point selection, matching, and weighting strategies.' },

  // =========================================================================
  // Key Variant Papers
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-关键变体论文', zh: '关键变体论文', en: 'Key Variant Papers' },

  { type: 'paragraph', zh: '以下是 ICP 发展历程中最重要的几篇变体论文。', en: 'Below are the most important variant papers in ICP\'s development, each making significant improvements to a specific aspect:' },

  { type: 'definition', term: 'Point-to-Plane ICP', enTerm: 'Point-to-Plane ICP', zh: 'Chen & Medioni (1992) 提出点到切平面距离作为误差度量。', en: 'Chen, Y. and Medioni, G., "Object Modelling by Registration of Multiple Range Images", Image and Vision Computing, Vol. 10, No. 3, pp. 145-155, 1992. Proposed using point-to-plane distance as the error metric, significantly improving convergence speed on smooth surfaces.' },

  { type: 'definition', term: 'ICP 变体综述', enTerm: 'ICP Variants Survey', zh: 'Rusinkiewicz & Levoy (2001) 系统性对比了 ICP 各阶段的不同选择。', en: 'Rusinkiewicz, S. and Levoy, M., "Efficient Variants of the ICP Algorithm", in Proceedings of 3DIM, pp. 145-152, 2001. Systematically compares different ICP variant choices across six stages. Introduced Projection-based Matching.' },

  { type: 'definition', term: 'Generalized ICP', enTerm: 'Generalized ICP', zh: 'Segal et al. (2009) 将 P2P 和 P2PL 统一到概率框架下。', en: 'Segal, A., Haehnel, D. and Thrun, S., "Generalized-ICP", in Proceedings of Robotics: Science and Systems, 2009. Unifies Point-to-Point and Point-to-Plane under a probabilistic framework.' },

  { type: 'definition', term: 'Sparse ICP', enTerm: 'Sparse ICP', zh: 'Bouaziz et al. (2013) 使用 L1 范数提高对离群点的鲁棒性。', en: 'Bouaziz, S., Tagliasacchi, A. and Pauly, M., "Sparse Iterative Closest Point", Computer Graphics Forum, Vol. 32, No. 5, pp. 1-11, 2013. Uses sparsity-inducing norms (L1) instead of L2 for robustness against outliers.' },

  { type: 'space' },

  // =========================================================================
  // Further Reading
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-延伸阅读', zh: '延伸阅读', en: 'Further Reading' },

  { type: 'paragraph', zh: '以下几本书籍提供了与 ICP 密切相关的更广泛的数学和视觉基础。', en: 'The following books provide broader mathematical and visual foundations closely related to ICP:' },

  { type: 'list', items: [
    { zh: 'Hartley & Zisserman, "Multiple View Geometry in Computer Vision", 2nd Edition, 2003. 多视图几何经典教材。', en: 'Hartley, R. and Zisserman, A., "Multiple View Geometry in Computer Vision", 2nd Edition, Cambridge University Press, 2003. A classic covering multi-view geometry, matrix decomposition, and 3D reconstruction.' },
    { zh: 'Szeliski, R., "Computer Vision: Algorithms and Applications", 2nd Edition, Springer, 2022. 现代计算机视觉综合教材。', en: 'Szeliski, R., "Computer Vision: Algorithms and Applications", 2nd Edition, Springer, 2022. A comprehensive modern textbook covering point cloud registration, depth estimation, and 3D reconstruction.' },
  ] },

  { type: 'callout', style: 'info', title: '网络资源', enTitle: 'Online Resources', zh: 'PCL (Point Cloud Library) 和 Open3D 提供了开源的 ICP 实现，源码在 GitHub 上。', en: 'PCL (Point Cloud Library) and Open3D provide open-source ICP implementations on GitHub, both excellent references for studying production-grade code.' },

  { type: 'space' },

  // =========================================================================
  // Glossary
  // =========================================================================
  { type: 'heading', level: 2, id: 'sec-完整术语表', zh: '完整术语表', en: 'Complete Glossary' },

  { type: 'paragraph', zh: '以下列出了本教程中涉及的所有核心术语。每个条目包含中文名称、英文名称和详细解释。', en: 'Below is the complete list of all core terms used in this tutorial. Each entry includes the term name and a detailed definition.' },

  // =========================================================================
  // All glossary terms generated from glossary.js
  // =========================================================================
  ...glossaryBlocks,

  { type: 'space' },

  { type: 'paragraph', zh: '本术语表共有 28 个条目。建议在学习各章节时随时查阅。', en: 'This glossary contains 28 entries. Consult it while studying each chapter to help understand specialized terminology.' },

  { type: 'space' },
];

export const html = `
<div lang="zh" class="lang-content">${buildContent(zhBlocks, 'zh')}</div>
<div lang="en" class="lang-content" style="display:none">${buildContent(enBlocks, 'en')}</div>
`;

export function init() {
  // No 3D visualizations needed for the references page
}
