import { buildContent } from '../renderer.js';

const zhBlocks = [
  { type: 'chapter-header', number: '第二章', enNumber: 'Chapter 2', title: '旋转表示', enTitle: 'Rotation Representations', subtitle: '欧拉角、轴角与四元数——旋转的多种面孔', enSubtitle: 'Euler angles, axis-angle, and quaternions — the many faces of rotation' },


  { type: 'paragraph', zh: '在第一章中，我们学习了旋转矩阵如何描述三维空间中的旋转。但旋转矩阵并非唯一的旋转表示方法——实际上，它有 9 个参数（3×3 矩阵），却只描述了 3 个自由度。这种冗余性促使人们寻找更紧凑、更高效的旋转表示方式。本章将系统介绍四种主要的旋转表示方法：欧拉角、轴角表示、四元数和旋转矩阵，并比较它们的优缺点。这些表示方法在 ICP 的发展和实现中扮演着不同的角色。', en: 'In Chapter 1, we learned how rotation matrices describe rotations in 3D space. But rotation matrices are not the only way to represent rotations — in fact, they use 9 parameters (a 3×3 matrix) to describe only 3 degrees of freedom. This redundancy has motivated the search for more compact and efficient representations. This chapter systematically introduces four major rotation representations: Euler angles, axis-angle, quaternions, and rotation matrices, comparing their strengths and weaknesses. Each of these representations plays a different role in the development and implementation of ICP.' },

  { type: 'toc', items: [
    { id: 'sec-欧拉角-直观但不完美', zh: '欧拉角——直观但不完美', en: 'Euler Angles — Intuitive but Imperfect' },
    { id: 'sec-轴角表示-绕任意轴旋转', zh: '轴角表示——绕任意轴旋转', en: 'Axis-Angle Representation — Rotating Around an Arbitrary Axis' },
    { id: 'sec-四元数-icp-的利器', zh: '四元数——ICP 的利器', en: 'Quaternions — The Tool of Choice for ICP' },
    { id: 'sec-旋转矩阵-回顾与深化', zh: '旋转矩阵——回顾与深化', en: 'Rotation Matrices — Review and Deeper Insights' },
    { id: 'sec-交互式三维可视化', zh: '交互式三维可视化', en: 'Interactive 3D Visualization' },
    { id: 'sec-练习', zh: '练习', en: 'Exercises' },
  ] },

  { type: 'heading', level: 2, id: 'sec-欧拉角-直观但不完美', zh: '欧拉角——直观但不完美', en: 'Euler Angles — Intuitive but Imperfect' },

  { type: 'paragraph', zh: '欧拉角是最直观的旋转表示方法。它的思想很简单：任何三维旋转都可以分解为绕三个坐标轴的依次旋转，每次旋转一个角度。这三个角度通常称为横滚 (roll)、俯仰 (pitch) 和偏航 (yaw)——术语来自航空领域。', en: 'Euler angles are the most intuitive representation of rotation. The idea is simple: any 3D rotation can be decomposed into sequential rotations around three coordinate axes, one angle at a time. These three angles are commonly called roll, pitch, and yaw — terms borrowed from aviation.' },

  { type: 'paragraph', zh: '具体来说：横滚角 α 绕 X 轴旋转（像飞机倾斜机翼），俯仰角 β 绕 Y 轴旋转（像飞机抬头低头），偏航角 γ 绕 Z 轴旋转（像飞机左右转向）。复合旋转矩阵可以写作三个基本旋转矩阵的乘积：', en: 'Specifically: the roll angle α rotates around the X axis (like a banking airplane), the pitch angle β rotates around the Y axis (like a plane pitching up or down), and the yaw angle γ rotates around the Z axis (like a plane turning left or right). The composite rotation matrix can be written as the product of three elementary rotation matrices:' },

  { type: 'formula', latex: 'R = R_z(\\gamma) \\, R_y(\\beta) \\, R_x(\\alpha)' },

  { type: 'paragraph', zh: '其中每个基本旋转矩阵都是简单的形式：绕 X 轴旋转时，只有 Y-Z 平面的分量发生变化；绕 Y 轴旋转时，X-Z 平面变化；绕 Z 轴旋转时，X-Y 平面变化。这种逐次分解的方式使得欧拉角非常容易理解和调试。', en: 'where each elementary rotation matrix has a simple form: when rotating around the X axis, only the Y-Z plane components change; around the Y axis, the X-Z plane changes; around the Z axis, the X-Y plane changes. This sequential decomposition makes Euler angles very easy to understand and debug.' },

  { type: 'paragraph', zh: '三个基本旋转矩阵的具体形式如下。绕 X 轴旋转 α 角时，X 坐标不变，Y-Z 平面内的点按标准旋转公式变换：R_x(α) 的第一行是 (1, 0, 0)，右下角是一个 2×2 的旋转子矩阵。绕 Y 轴旋转 β 角时，Y 坐标不变；绕 Z 轴旋转 γ 角时，Z 坐标不变。这些矩阵可以直接相乘得到复合旋转。', en: 'The three elementary rotation matrices have the following explicit forms. When rotating by angle α around the X axis, the X coordinate stays fixed while the Y-Z plane undergoes a standard 2D rotation: the first row of R_x(α) is (1, 0, 0) with a 2×2 rotation submatrix in the lower right. Around the Y axis, the Y coordinate stays fixed; around the Z axis, the Z coordinate stays fixed. These matrices can be multiplied directly to obtain the composite rotation.' },

  { type: 'formula', latex: 'R_x(\\alpha) = \\begin{bmatrix} 1 & 0 & 0 \\\\ 0 & \\cos\\alpha & -\\sin\\alpha \\\\ 0 & \\sin\\alpha & \\cos\\alpha \\end{bmatrix},\\quad R_y(\\beta) = \\begin{bmatrix} \\cos\\beta & 0 & \\sin\\beta \\\\ 0 & 1 & 0 \\\\ -\\sin\\beta & 0 & \\cos\\beta \\end{bmatrix},\\quad R_z(\\gamma) = \\begin{bmatrix} \\cos\\gamma & -\\sin\\gamma & 0 \\\\ \\sin\\gamma & \\cos\\gamma & 0 \\\\ 0 & 0 & 1 \\end{bmatrix}' },

  { type: 'heading', level: 3, zh: '万向锁——欧拉角的致命缺陷', en: 'Gimbal Lock — The Fatal Flaw of Euler Angles' },

  { type: 'paragraph', zh: '欧拉角有一个著名的缺陷：万向锁 (gimbal lock)。当俯仰角 β 达到 ±90° 时，横滚和偏航的旋转轴会重合，导致失去一个自由度。想象一架飞机垂直向上抬头：此时"横滚"和"偏航"都对应绕垂直轴的旋转，你无法区分它们。', en: 'Euler angles have a famous flaw: gimbal lock. When the pitch angle β reaches ±90°, the roll and yaw rotation axes coincide, causing the loss of one degree of freedom. Imagine an airplane pointing straight up: at this moment, "roll" and "yaw" both correspond to rotation around the vertical axis, and you cannot distinguish between them.' },

  { type: 'paragraph', zh: '更正式地说，当 sin(β) = ±1 时，绕 X 轴和绕 Z 轴的旋转在效果上变得不可区分。这意味着你无法用欧拉角在万向锁附近平滑地插值旋转——两个非常接近的旋转方向可能需要完全不同的欧拉角参数。对于 ICP 这类迭代优化算法来说，这是一个严重的问题：梯度信息可能变得不稳定，收敛路径会受到奇点的干扰。', en: 'More formally, when sin(β) = ±1, rotations around the X and Z axes become effectively indistinguishable. This means you cannot smoothly interpolate rotations near gimbal lock with Euler angles — two very close orientations may require dramatically different Euler angle parameters. For iterative optimization algorithms like ICP, this is a serious problem: gradient information can become unstable, and the convergence path can be disrupted by singularities.' },

  { type: 'callout', style: 'warning', title: '万向锁的实际影响', enTitle: 'Practical Impact of Gimbal Lock', zh: '万向锁不仅是理论问题。在 Apollo 登月任务中，导航计算机使用欧拉角表示姿态，任务规划中特别设计了避免万向锁的飞行程序。在机器人学和计算机视觉中，任何使用欧拉角的优化算法都会在万向锁附近遇到数值不稳定问题——这正是 ICP 论文选择四元数的原因之一。', en: 'Gimbal lock is not just a theoretical curiosity. During the Apollo lunar missions, the navigation computer used Euler angles for attitude representation, and the mission trajectory was specifically designed to avoid gimbal lock. In robotics and computer vision, any optimization algorithm using Euler angles encounters numerical instability near gimbal lock — this is one reason the ICP paper chose quaternions.' },

  { type: 'heading', level: 2, id: 'sec-轴角表示-绕任意轴旋转', zh: '轴角表示——绕任意轴旋转', en: 'Axis-Angle Representation — Rotating Around an Arbitrary Axis' },

  { type: 'definition', term: '欧拉角 (Euler Angles)', enTerm: 'Euler Angles', zh: '将三维旋转分解为绕三个坐标轴的依次旋转的表示方法。三个角度称为横滚、俯仰和偏航。优点是非常直观，缺点是存在万向锁问题。', en: 'A representation that decomposes a 3D rotation into sequential rotations around three coordinate axes. The three angles are called roll, pitch, and yaw. The advantage is intuitiveness; the disadvantage is the gimbal lock problem.' },

  { type: 'paragraph', zh: '轴角表示的核心思想来自欧拉旋转定理：三维空间中任意旋转都可以表示为绕某个单位轴 u 旋转角度 θ。这个表示使用四个参数：轴的方向 (u_x, u_y, u_z) 和旋转角 θ，满足 ||u|| = 1 的约束（所以实际上是 3 个自由度）。', en: 'The core idea of the axis-angle representation comes from Euler\'s rotation theorem: any rotation in 3D space can be expressed as a rotation by angle θ around some unit axis u. This representation uses four parameters: the axis direction (u_x, u_y, u_z) and the rotation angle θ, with the constraint ||u|| = 1 (so effectively 3 degrees of freedom).' },

  { type: 'formula', latex: 'R(\\mathbf{u}, \\theta) = I + \\sin\\theta\\,[\\mathbf{u}]_\\times + (1-\\cos\\theta)\\,[\\mathbf{u}]_\\times^2' },

  { type: 'paragraph', zh: '这就是罗德里格斯旋转公式 (Rodrigues\' rotation formula)，其中 [u]_× 是由向量 u 定义的叉积矩阵。这个公式将轴角表示转换为旋转矩阵。轴角表示比欧拉角更简洁，没有万向锁问题，因为它同时描述了一次绕任意轴的旋转，而不是分解为三个依次的旋转。', en: 'This is Rodrigues\' rotation formula, where [u]_× is the cross-product matrix defined by vector u. This formula converts the axis-angle representation to a rotation matrix. The axis-angle representation is more concise than Euler angles and has no gimbal lock, because it describes a single rotation around an arbitrary axis rather than decomposing it into three sequential rotations.' },

  { type: 'paragraph', zh: '然而，轴角表示也有局限：两个旋转的合成（组合）不方便——你需要先将两个轴角都转换为矩阵，相乘，再转回来。此外，当旋转角 θ 接近 0 时，旋转轴变得不确定，导致数值不稳定性。', en: 'However, the axis-angle representation has limitations: composing two rotations is inconvenient — you need to convert both to matrices, multiply, and convert back. Additionally, when the rotation angle θ is near 0, the rotation axis becomes ill-defined, leading to numerical instability.' },

  { type: 'paragraph', zh: '值得注意的是，轴角表示与李代数 so(3) 有着紧密的联系。如果将轴角写为向量形式 ω = θ·u（称为旋转向量），则罗德里格斯公式实际上就是李群 SO(3) 上的指数映射 exp(ω)。这个视角在视觉 SLAM 和机器人状态估计中非常重要，但在经典 ICP 论文中并未采用。', en: 'It is worth noting that the axis-angle representation is closely related to the Lie algebra so(3). By writing the axis-angle as a vector ω = θ·u (called the rotation vector), Rodrigues\' formula is essentially the exponential map exp(ω) on the Lie group SO(3). This perspective is crucial in visual SLAM and robot state estimation, though it was not used in the classic ICP paper.' },

  { type: 'definition', term: '轴角表示 (Axis-Angle)', enTerm: 'Axis-Angle', zh: '用旋转轴 u 和旋转角 θ 表示旋转的方法。罗德里格斯公式将其转换为旋转矩阵。无万向锁问题，但合成旋转不方便。', en: 'A representation of rotation using a rotation axis u and a rotation angle θ. Rodrigues\' formula converts it to a rotation matrix. No gimbal lock, but composing rotations is inconvenient.' },

  { type: 'heading', level: 2, id: 'sec-四元数-icp-的利器', zh: '四元数——ICP 的利器', en: 'Quaternions — The Tool of Choice for ICP' },

  { type: 'paragraph', zh: '四元数由爱尔兰数学家威廉·哈密顿 (William Rowan Hamilton) 于 1843 年发现。传说中，他当时正在都柏林的运河边散步，当灵感到来时，他激动地将基本公式 i² = j² = k² = ijk = -1 刻在了布鲁姆桥 (Broom Bridge) 的石头上。四元数是复数的扩展，由一个实部和三个虚部组成：', en: 'Quaternions were discovered by Irish mathematician William Rowan Hamilton in 1843. Legend has it that he was walking along the Royal Canal in Dublin when the inspiration struck, and he carved the fundamental formula i² = j² = k² = ijk = -1 into the stone of Broom Bridge. Quaternions are an extension of complex numbers, consisting of one real part and three imaginary parts:' },

  { type: 'formula', latex: 'q = q_w + q_x i + q_y j + q_z k \\quad \\text{其中} \\quad i^2 = j^2 = k^2 = ijk = -1' },

  { type: 'paragraph', zh: '对于旋转表示，我们使用单位四元数，即满足 ||q|| = √(q_w² + q_x² + q_y² + q_z²) = 1 的四元数。一个单位四元数与一个旋转一一对应：', en: 'For rotation representation, we use unit quaternions, satisfying ||q|| = √(q_w² + q_x² + q_y² + q_z²) = 1. A unit quaternion has a one-to-one correspondence with a rotation:' },

  { type: 'formula', latex: 'q = \\left(\\cos\\frac{\\theta}{2},\\; \\mathbf{u}\\sin\\frac{\\theta}{2}\\right)' },

  { type: 'paragraph', zh: '其中 θ 是旋转角度，u 是单位旋转轴。注意到半角的出现——这意味着用四元数表示一个 θ 角度的旋转时，角度是以 θ/2 的形式进入公式的。这也是为什么 q 和 -q 表示同一个旋转：因为 (cos((θ+2π)/2), u·sin((θ+2π)/2)) = (-cos(θ/2), -u·sin(θ/2)) = -q。', en: 'where θ is the rotation angle and u is the unit rotation axis. Note the half-angle — this means when a rotation by angle θ is represented as a quaternion, the angle enters the formula as θ/2. This is also why q and -q represent the same rotation: because (cos((θ+2π)/2), u·sin((θ+2π)/2)) = (-cos(θ/2), -u·sin(θ/2)) = -q.' },

  { type: 'paragraph', zh: '四元数的乘法规则由其虚数单位 i, j, k 的乘法表定义：i² = j² = k² = ijk = -1，以及 i·j = k, j·k = i, k·i = j（反交换：j·i = -k, 等等）。两个四元数 q₁ 和 q₂ 的乘积 q₁q₂ 可以通过分配律展开计算，结果仍然是一个四元数。在 ICP 中，这种乘法性质使得我们可以将旋转合成表示为简单的四元数乘法，而不是三个矩阵的乘积。', en: 'The multiplication rule for quaternions is defined by the multiplication table of the imaginary units i, j, k: i² = j² = k² = ijk = -1, and i·j = k, j·k = i, k·i = j (anti-commutative: j·i = -k, etc.). The product q₁q₂ of two quaternions can be computed by expanding via the distributive law, and the result is still a quaternion. In ICP, this multiplicative property allows us to express rotation composition as simple quaternion multiplication, rather than the product of three matrices.' },

  { type: 'paragraph', zh: '要用四元数对一个三维向量 v 应用旋转，我们先将 v 表示为纯四元数 (0, v_x, v_y, v_z)，然后计算 q·v·q*，其中 q* 是 q 的共轭（虚部取反）。结果仍然是一个纯四元数，其虚部就是旋转后的向量。这个操作简洁优雅，只需要四元数乘法和共轭运算，不需要构造 3×3 矩阵。', en: 'To apply a rotation to a 3D vector v using a quaternion, we first represent v as a pure quaternion (0, v_x, v_y, v_z), then compute q·v·q*, where q* is the conjugate of q (the imaginary parts are negated). The result is still a pure quaternion, and its imaginary part gives the rotated vector. This operation is elegant and concise, requiring only quaternion multiplication and conjugation — no need to construct a 3×3 matrix.' },

  { type: 'heading', level: 3, zh: '为什么 ICP 论文使用四元数？', en: 'Why Does the ICP Paper Use Quaternions?' },

  { type: 'paragraph', zh: 'Besl 和 McKay 在 1992 年的经典 ICP 论文中选择了四元数来表示旋转，这并非偶然。四元数在 ICP 的上下文中具有多个关键优势：', en: 'The choice of quaternions in Besl and McKay\'s classic 1992 ICP paper was no accident. Quaternions offer several key advantages in the context of ICP:' },

  { type: 'list', items: [
    { zh: '紧凑性：仅需 4 个参数（相比旋转矩阵的 9 个），约束简单（||q|| = 1）。', en: 'Compactness: only 4 parameters (compared to 9 for rotation matrices), with a simple constraint (||q|| = 1).' },
    { zh: '无奇异点：不像欧拉角有万向锁问题，四元数在所有方向上都表现良好。', en: 'No singularities: unlike Euler angles with gimbal lock, quaternions behave well in all orientations.' },
    { zh: '合成方便：两个旋转的四元数乘积 q₁q₂ 对应于依次应用这两个旋转。', en: 'Easy composition: the quaternion product q₁q₂ corresponds to applying both rotations sequentially.' },
    { zh: '可微性与优化友好：ICP 中需要求解一个四元数形式的优化问题，目标函数可以写成四元数的二次型，其最优解可以通过求解一个 4×4 矩阵的最大特征值对应的特征向量得到。', en: 'Differentiability and optimization-friendly: the ICP optimization problem can be formulated as a quadratic form in quaternions, and the optimal solution is obtained as the eigenvector corresponding to the largest eigenvalue of a 4×4 matrix.' },
    { zh: '平滑插值：四元数支持球面线性插值 (SLERP)，可以在两个旋转之间平滑过渡。', en: 'Smooth interpolation: quaternions support spherical linear interpolation (SLERP), enabling smooth transitions between rotations.' },
  ] },

  { type: 'paragraph', zh: '具体来说，ICP 中的四元数方法将最优旋转问题转化为最大化 qᵀAq 的问题，其中 A 是一个 4×4 的对称矩阵。最大特征值对应的单位特征向量就是最优旋转四元数。这种方法的计算效率很高，并且数值稳定性好。', en: 'Specifically, the quaternion method in ICP transforms the optimal rotation problem into maximizing qᵀAq, where A is a 4×4 symmetric matrix. The unit eigenvector corresponding to the largest eigenvalue is the optimal rotation quaternion. This approach is computationally efficient and numerically stable.' },

  { type: 'definition', term: '四元数 (Quaternion)', enTerm: 'Quaternion', zh: '四维超复数，由一个实部和三个虚部组成。单位四元数可以简洁、无奇异地表示三维空间中的旋转。', en: 'A four-dimensional hypercomplex number consisting of one real part and three imaginary parts. Unit quaternions provide a compact, singularity-free representation of 3D rotations.' },

  { type: 'heading', level: 2, id: 'sec-旋转矩阵-回顾与深化', zh: '旋转矩阵——回顾与深化', en: 'Rotation Matrices — Review and Deeper Insights' },

  { type: 'paragraph', zh: '作为对比，我们再次回顾旋转矩阵。旋转矩阵用 9 个参数描述 3 个自由度，冗余度最高，但也是最直观的线性代数表示：将一个点从一个坐标系变换到另一个坐标系就是简单的矩阵乘法。', en: 'For comparison, let us revisit rotation matrices. Rotation matrices use 9 parameters to describe 3 degrees of freedom — the most redundant representation — but they are also the most intuitive linear algebra representation: transforming a point from one coordinate system to another is simply matrix multiplication.' },

  { type: 'paragraph', zh: '旋转矩阵的优势在于直接在点云上操作非常方便——R p 就是旋转后的点坐标。同时，多个旋转矩阵的乘积对应于旋转的合成。在数值计算中，旋转矩阵的存储和计算都很高效，现代硬件对矩阵乘法有很好的优化支持。', en: 'The advantage of rotation matrices lies in their direct applicability to point clouds — R p gives the rotated point coordinates directly. Moreover, the product of multiple rotation matrices corresponds to the composition of rotations. In numerical computation, rotation matrices are efficiently stored and computed, with modern hardware offering excellent optimization support for matrix multiplication.' },

  { type: 'paragraph', zh: '然而，旋转矩阵的正交性约束 RᵀR = I 和 det(R) = 1 在优化中很难显式施加。每次迭代更新后，得到的矩阵可能不再是一个合法的旋转矩阵，需要重新正交化（通常通过 SVD 或 QR 分解）。这种额外的投影步骤增加了计算的复杂性。', en: 'However, the orthogonality constraint RᵀR = I and det(R) = 1 is difficult to enforce explicitly during optimization. After each iterative update, the resulting matrix may no longer be a valid rotation matrix and must be re-orthogonalized (typically via SVD or QR decomposition). This additional projection step increases computational complexity.' },

  { type: 'paragraph', zh: '尽管如此，旋转矩阵在现代 ICP 实现中仍然非常流行。PCL (Point Cloud Library) 和 Open3D 等主流库同时支持旋转矩阵和四元数接口。如果你使用 Eigen、NumPy 或 MATLAB 等线性代数库，矩阵操作的优化非常成熟，旋转矩阵的 9 个参数带来的额外计算开销几乎可以忽略不计。关键是要选择一种与你整体代码架构最匹配的表示方式。', en: 'Despite this, rotation matrices remain very popular in modern ICP implementations. Major libraries like PCL (Point Cloud Library) and Open3D support both rotation matrix and quaternion interfaces. If you use linear algebra libraries such as Eigen, NumPy, or MATLAB, matrix operations are highly optimized, and the additional computational cost of the 9-parameter rotation matrix is almost negligible. The key is to choose a representation that best matches your overall code architecture.' },

  { type: 'paragraph', zh: '下表总结了四种旋转表示方法的关键特性，帮助你在不同的应用场景中做出合适的选择。', en: 'The following table summarizes the key characteristics of the four rotation representations, helping you choose the right one for different application scenarios.' },

  { type: 'table', headers: ['表示方法', '参数数量', '万向锁?', '合成旋转?', 'ICP 使用?'],
    enHeaders: ['Method', 'Parameters', 'Gimbal Lock?', 'Compose?', 'Used in ICP?'],
    rows: [
      [{ zh: '欧拉角', en: 'Euler Angles' }, { zh: '3', en: '3' }, { zh: '是', en: 'Yes' }, { zh: '复杂', en: 'Complex' }, { zh: '否', en: 'No' }],
      [{ zh: '轴角', en: 'Axis-Angle' }, { zh: '4(约束1)', en: '4 (1 constr.)' }, { zh: '否', en: 'No' }, { zh: '中等', en: 'Medium' }, { zh: '否', en: 'No' }],
      [{ zh: '四元数', en: 'Quaternion' }, { zh: '4(约束1)', en: '4 (1 constr.)' }, { zh: '否', en: 'No' }, { zh: '容易', en: 'Easy' }, { zh: '是(原论文)', en: 'Yes (original)' }],
      [{ zh: '旋转矩阵', en: 'Rotation Matrix' }, { zh: '9', en: '9' }, { zh: '否', en: 'No' }, { zh: '容易', en: 'Easy' }, { zh: '是(现代实现)', en: 'Yes (modern)' }],
    ]
  },

  { type: 'paragraph', zh: '从上表可以看出，四元数和旋转矩阵是 ICP 中最常用的两种旋转表示。四元数在优化中的优势在于其简洁的约束和良好的数值特性；旋转矩阵的优势在于其直观性和与现代线性代数库的兼容性。现代 ICP 实现（如 PCL、Open3D）通常两种都支持。', en: 'From the table, quaternions and rotation matrices are the two most commonly used rotation representations in ICP. Quaternions offer advantages in optimization due to their simple constraint and good numerical properties; rotation matrices offer advantages in intuitiveness and compatibility with modern linear algebra libraries. Modern ICP implementations (such as PCL, Open3D) typically support both.' },

  { type: 'paragraph', zh: '在实际应用中，选择哪种表示往往取决于具体的求解方法。基于 SVD 的 ICP 直接输出旋转矩阵，无需额外转换。基于四元数的 ICP 则在每次迭代中求解一个 4×4 特征值问题。两种方法在数学上是等价的——SVD 和四元数特征值分解都能找到相同的最优旋转，只是计算路径不同。理解这些表示方法之间的转换关系，对于调试和改进 ICP 实现非常有帮助。', en: 'In practice, the choice of representation often depends on the specific solution method. SVD-based ICP directly outputs a rotation matrix without requiring any conversion. Quaternion-based ICP solves a 4×4 eigenvalue problem in each iteration. The two approaches are mathematically equivalent — both SVD and quaternion eigenvalue decomposition find the same optimal rotation, just via different computational paths. Understanding the conversion between these representations is invaluable for debugging and improving ICP implementations.' },

  { type: 'callout', style: 'info', title: '选择哪种表示？', enTitle: 'Which Representation to Choose?', zh: '如果你正在从头实现 ICP，建议从旋转矩阵开始——它最容易理解和调试。当需要处理大量旋转合成或平滑插值时，切换到四元数。避免在优化循环中使用欧拉角——万向锁会在你意想不到的时候出现。', en: 'If you are implementing ICP from scratch, start with rotation matrices — they are the easiest to understand and debug. When you need to handle many rotation compositions or smooth interpolations, switch to quaternions. Avoid using Euler angles in optimization loops — gimbal lock will appear when you least expect it.' },

  { type: 'space' },

  { type: 'heading', level: 2, id: 'sec-交互式三维可视化', zh: '交互式三维可视化', en: 'Interactive 3D Visualization' },

  { type: 'paragraph', zh: '下面的 3D 场景与第一章类似，但增加了两个重要的功能：第一，控制面板下方会实时显示当前旋转对应的四元数值。第二，新增了一个"万向锁演示"按钮——点击后会将俯仰角设为 90°，让你直观感受万向锁的效果（此时调节横滚和偏航滑块，你会发现它们产生相同的旋转效果）。', en: 'The 3D scene below is similar to Chapter 1, but with two important additions. First, the current quaternion values corresponding to the rotation are displayed in real time below the control panel. Second, a "Gimbal Lock Demo" button has been added — clicking it sets the pitch to 90°, allowing you to experience gimbal lock firsthand (adjusting roll and yaw sliders will produce identical rotational effects).' },

  { type: 'heading', level: 2, id: 'sec-练习', zh: '练习', en: 'Exercises' },

  { type: 'exercise', id: 'ch2-ex1', question: '已知一个旋转矩阵 R = [[0, -1, 0], [1, 0, 0], [0, 0, 1]]。请判断它是否是一个合法的旋转矩阵，如果是，请描述它对应的旋转（绕哪个轴、转了多少度）。', enQuestion: 'Given a rotation matrix R = [[0, -1, 0], [1, 0, 0], [0, 0, 1]]. Determine if it is a valid rotation matrix. If so, describe the corresponding rotation (around which axis and by how many degrees).', hint: '检查 det(R) 是否等于 1，以及 RᵀR 是否等于 I。注意最后一列和最后一行——Z 轴方向不变。', enHint: 'Check if det(R) = 1 and RᵀR = I. Note the last column and last row — the Z axis is unchanged.', answer: '验证：RᵀR = I 且 det(R) = 1，是合法旋转矩阵。左上角的 2×2 子矩阵 [[0, -1], [1, 0]] 对应绕 Z 轴旋转 90°（cos90°=0, sin90°=1）。同时，Z 轴方向不变（第三列 [0,0,1] 和第三行 [0,0,1] 不变）。所以 R 是绕 Z 轴旋转 90°。', enAnswer: 'Verification: RᵀR = I and det(R) = 1, so it is a valid rotation matrix. The upper-left 2×2 submatrix [[0, -1], [1, 0]] corresponds to a 90° rotation around the Z axis (cos90°=0, sin90°=1). Also, the Z direction is unchanged (third column [0,0,1] and third row [0,0,1] unchanged). Therefore, R is a 90° rotation around the Z axis.' },

  { type: 'exercise', id: 'ch2-ex2', question: '用自己的话解释万向锁是什么。为什么在 ICP 中应该避免使用欧拉角来表示旋转？给出至少两个理由。', enQuestion: 'Explain what gimbal lock is in your own words. Why should Euler angles be avoided for representing rotations in ICP? Give at least two reasons.', hint: '回顾"俯仰角达到 ±90°"时发生了什么。再想想 ICP 是一个迭代优化算法。', enHint: 'Recall what happens when the pitch angle reaches ±90°. Then consider that ICP is an iterative optimization algorithm.', answer: '万向锁发生在欧拉角的俯仰角达到 ±90° 时，此时横滚轴和偏航轴重合，失去一个旋转自由度。在 ICP 中应避免使用欧拉角，因为：(1) 万向锁导致梯度信息不稳定，ICP 的迭代优化可能无法正确收敛；(2) 欧拉角不支持平滑插值，两个相近的旋转可能需要完全不同的参数值，使得优化路径不连续。', enAnswer: 'Gimbal lock occurs when the pitch angle of Euler angles reaches ±90°, causing the roll and yaw axes to coincide and losing one rotational degree of freedom. Euler angles should be avoided in ICP because: (1) gimbal lock causes unstable gradient information, potentially preventing correct convergence of ICP\'s iterative optimization; (2) Euler angles do not support smooth interpolation — two similar rotations may require completely different parameter values, making the optimization path discontinuous.' },
  { type: 'canvas', id: 'ch2-visualizer', height: '480px' },

  { type: 'paragraph', zh: '试着这样操作：先将 Y 轴（俯仰）调到 90°，然后用 X 轴（横滚）和 Z 轴（偏航）分别旋转——你会发现两个滑块都在控制同一方向的旋转。这就是万向锁！按"重置"按钮可恢复正常状态。', en: 'Try this: first set the Y axis (pitch) to 90°, then adjust the X axis (roll) and Z axis (yaw) separately — you will notice both sliders control rotation in the same direction. That is gimbal lock in action! Click the "Reset" button to return to normal.' },

  { type: 'paragraph', zh: '同时请注意观察右下角显示的四元数数值。当旋转角度变化时，q_w（实部）和 q_x, q_y, q_z（虚部）会连续平滑地变化——即使在万向锁点附近也不会出现奇点现象。对比欧拉角在俯仰 90° 时的突变行为，四元数的这一特性使其成为 ICP 等迭代算法的理想选择。', en: 'Also observe the quaternion values displayed in the lower right corner. As the rotation angles change, q_w (the real part) and q_x, q_y, q_z (the imaginary parts) vary continuously and smoothly — even near the gimbal lock point, there are no singularities. Compare this with the abrupt behavior of Euler angles near pitch 90°, and you will understand why quaternions are the preferred choice for iterative algorithms like ICP.' },

  { type: 'space' },

];

const enBlocks = [
  { type: 'chapter-header', number: 'Chapter 2', enNumber: 'Chapter 2', title: 'Rotation Representations', enTitle: 'Rotation Representations', subtitle: 'Euler angles, axis-angle, and quaternions — the many faces of rotation', enSubtitle: 'Euler angles, axis-angle, and quaternions — the many faces of rotation' },


  { type: 'paragraph', zh: '在第一章中，我们学习了旋转矩阵如何描述三维空间中的旋转。', en: 'In Chapter 1, we learned how rotation matrices describe rotations in 3D space. But rotation matrices are not the only way to represent rotations — in fact, they use 9 parameters (a 3×3 matrix) to describe only 3 degrees of freedom. This redundancy has motivated the search for more compact and efficient representations. This chapter systematically introduces four major rotation representations: Euler angles, axis-angle, quaternions, and rotation matrices, comparing their strengths and weaknesses. Each of these representations plays a different role in the development and implementation of ICP.' },

  { type: 'toc', items: [
    { id: 'sec-欧拉角', zh: '欧拉角', en: 'Euler Angles — Intuitive but Imperfect' },
    { id: 'sec-轴角表示', zh: '轴角表示', en: 'Axis-Angle Representation — Rotating Around an Arbitrary Axis' },
    { id: 'sec-四元数', zh: '四元数', en: 'Quaternions — The Tool of Choice for ICP' },
    { id: 'sec-旋转矩阵-回顾', zh: '旋转矩阵——回顾', en: 'Rotation Matrices — Review and Deeper Insights' },
    { id: 'sec-交互式三维可视化', zh: '交互式三维可视化', en: 'Interactive 3D Visualization' },
    { id: 'sec-练习', zh: '练习', en: 'Exercises' },
  ] },

  { type: 'heading', level: 2, id: 'sec-欧拉角', zh: '欧拉角', en: 'Euler Angles — Intuitive but Imperfect' },

  { type: 'paragraph', zh: '欧拉角是最直观的旋转表示方法。', en: 'Euler angles are the most intuitive representation of rotation. The idea is simple: any 3D rotation can be decomposed into sequential rotations around three coordinate axes, one angle at a time. These three angles are commonly called roll, pitch, and yaw — terms borrowed from aviation.' },

  { type: 'paragraph', zh: '横滚角绕 X 轴，俯仰角绕 Y 轴，偏航角绕 Z 轴。', en: 'Specifically: the roll angle α rotates around the X axis (like a banking airplane), the pitch angle β rotates around the Y axis (like a plane pitching up or down), and the yaw angle γ rotates around the Z axis (like a plane turning left or right). The composite rotation matrix can be written as the product of three elementary rotation matrices:' },

  { type: 'formula', latex: 'R = R_z(\\gamma) \\, R_y(\\beta) \\, R_x(\\alpha)' },

  { type: 'paragraph', zh: '这种逐次分解使得欧拉角容易理解和调试。', en: 'where each elementary rotation matrix has a simple form: when rotating around the X axis, only the Y-Z plane components change; around the Y axis, the X-Z plane changes; around the Z axis, the X-Y plane changes. This sequential decomposition makes Euler angles very easy to understand and debug.' },

  { type: 'paragraph', zh: '三个基本旋转矩阵的具体形式如下。绕 X 轴旋转 α 角时，X 坐标不变，Y-Z 平面内的点按标准旋转公式变换。绕 Y 轴旋转 β 角时，Y 坐标不变；绕 Z 轴旋转 γ 角时，Z 坐标不变。这些矩阵可以直接相乘得到复合旋转。', en: 'The three elementary rotation matrices have the following explicit forms. When rotating by angle α around the X axis, the X coordinate stays fixed while the Y-Z plane undergoes a standard 2D rotation. Around the Y axis, the Y coordinate stays fixed; around the Z axis, the Z coordinate stays fixed. These matrices can be multiplied directly to obtain the composite rotation.' },

  { type: 'formula', latex: 'R_x(\\alpha) = \\begin{bmatrix} 1 & 0 & 0 \\\\ 0 & \\cos\\alpha & -\\sin\\alpha \\\\ 0 & \\sin\\alpha & \\cos\\alpha \\end{bmatrix},\\quad R_y(\\beta) = \\begin{bmatrix} \\cos\\beta & 0 & \\sin\\beta \\\\ 0 & 1 & 0 \\\\ -\\sin\\beta & 0 & \\cos\\beta \\end{bmatrix},\\quad R_z(\\gamma) = \\begin{bmatrix} \\cos\\gamma & -\\sin\\gamma & 0 \\\\ \\sin\\gamma & \\cos\\gamma & 0 \\\\ 0 & 0 & 1 \\end{bmatrix}' },

  { type: 'heading', level: 3, zh: '万向锁', en: 'Gimbal Lock — The Fatal Flaw of Euler Angles' },

  { type: 'paragraph', zh: '欧拉角有一个著名缺陷：万向锁。', en: 'Euler angles have a famous flaw: gimbal lock. When the pitch angle β reaches ±90°, the roll and yaw rotation axes coincide, causing the loss of one degree of freedom. Imagine an airplane pointing straight up: at this moment, "roll" and "yaw" both correspond to rotation around the vertical axis, and you cannot distinguish between them.' },

  { type: 'paragraph', zh: '当 sin(β) = ±1 时，绕 X 轴和绕 Z 轴的旋转不可区分。', en: 'More formally, when sin(β) = ±1, rotations around the X and Z axes become effectively indistinguishable. This means you cannot smoothly interpolate rotations near gimbal lock with Euler angles — two very close orientations may require dramatically different Euler angle parameters. For iterative optimization algorithms like ICP, this is a serious problem: gradient information can become unstable, and the convergence path can be disrupted by singularities.' },

  { type: 'callout', style: 'warning', title: '万向锁的实际影响', enTitle: 'Practical Impact of Gimbal Lock', zh: '万向锁不仅是理论问题，在航天任务和机器人学中都有实际影响。', en: 'Gimbal lock is not just a theoretical curiosity. During the Apollo lunar missions, the navigation computer used Euler angles for attitude representation, and the mission trajectory was specifically designed to avoid gimbal lock. In robotics and computer vision, any optimization algorithm using Euler angles encounters numerical instability near gimbal lock — this is one reason the ICP paper chose quaternions.' },

  { type: 'heading', level: 2, id: 'sec-轴角表示', zh: '轴角表示', en: 'Axis-Angle Representation — Rotating Around an Arbitrary Axis' },

  { type: 'definition', term: '欧拉角 (Euler Angles)', enTerm: 'Euler Angles', zh: '将三维旋转分解为绕三个坐标轴的依次旋转的表示方法。', en: 'A representation that decomposes a 3D rotation into sequential rotations around three coordinate axes. The three angles are called roll, pitch, and yaw. The advantage is intuitiveness; the disadvantage is the gimbal lock problem.' },

  { type: 'paragraph', zh: '轴角表示来自欧拉旋转定理：任意旋转可表示为绕单位轴 u 旋转角度 θ。', en: 'The core idea of the axis-angle representation comes from Euler\'s rotation theorem: any rotation in 3D space can be expressed as a rotation by angle θ around some unit axis u. This representation uses four parameters: the axis direction (u_x, u_y, u_z) and the rotation angle θ, with the constraint ||u|| = 1 (so effectively 3 degrees of freedom).' },

  { type: 'formula', latex: 'R(\\mathbf{u}, \\theta) = I + \\sin\\theta\\,[\\mathbf{u}]_\\times + (1-\\cos\\theta)\\,[\\mathbf{u}]_\\times^2' },

  { type: 'paragraph', zh: '这就是罗德里格斯旋转公式。轴角表示比欧拉角更简洁，没有万向锁问题。', en: 'This is Rodrigues\' rotation formula, where [u]_× is the cross-product matrix defined by vector u. This formula converts the axis-angle representation to a rotation matrix. The axis-angle representation is more concise than Euler angles and has no gimbal lock, because it describes a single rotation around an arbitrary axis rather than decomposing it into three sequential rotations.' },

  { type: 'paragraph', zh: '但轴角表示的旋转合成不方便，小角度时轴不确定。', en: 'However, the axis-angle representation has limitations: composing two rotations is inconvenient — you need to convert both to matrices, multiply, and convert back. Additionally, when the rotation angle θ is near 0, the rotation axis becomes ill-defined, leading to numerical instability.' },

  { type: 'paragraph', zh: '轴角表示与李代数 so(3) 有着紧密的联系。旋转向量 ω = θ·u 的李群指数映射 exp(ω) 就是罗德里格斯公式。', en: 'It is worth noting that the axis-angle representation is closely related to the Lie algebra so(3). By writing the axis-angle as a vector ω = θ·u (called the rotation vector), Rodrigues\' formula is essentially the exponential map exp(ω) on the Lie group SO(3). This perspective is crucial in visual SLAM and robot state estimation, though it was not used in the classic ICP paper.' },

  { type: 'definition', term: '轴角表示 (Axis-Angle)', enTerm: 'Axis-Angle', zh: '用旋转轴 u 和旋转角 θ 表示旋转的方法。', en: 'A representation of rotation using a rotation axis u and a rotation angle θ. Rodrigues\' formula converts it to a rotation matrix. No gimbal lock, but composing rotations is inconvenient.' },

  { type: 'heading', level: 2, id: 'sec-四元数', zh: '四元数', en: 'Quaternions — The Tool of Choice for ICP' },

  { type: 'paragraph', zh: '四元数由哈密顿于 1843 年发现，是复数的扩展。', en: 'Quaternions were discovered by Irish mathematician William Rowan Hamilton in 1843. Legend has it that he was walking along the Royal Canal in Dublin when the inspiration struck, and he carved the fundamental formula i² = j² = k² = ijk = -1 into the stone of Broom Bridge. Quaternions are an extension of complex numbers, consisting of one real part and three imaginary parts:' },

  { type: 'formula', latex: 'q = q_w + q_x i + q_y j + q_z k \\quad \\text{其中} \\quad i^2 = j^2 = k^2 = ijk = -1' },

  { type: 'paragraph', zh: '单位四元数 ||q|| = 1 与旋转一一对应。', en: 'For rotation representation, we use unit quaternions, satisfying ||q|| = √(q_w² + q_x² + q_y² + q_z²) = 1. A unit quaternion has a one-to-one correspondence with a rotation:' },

  { type: 'formula', latex: 'q = \\left(\\cos\\frac{\\theta}{2},\\; \\mathbf{u}\\sin\\frac{\\theta}{2}\\right)' },

  { type: 'paragraph', zh: '其中 θ 是旋转角度，u 是单位旋转轴。q 和 -q 表示同一个旋转。', en: 'where θ is the rotation angle and u is the unit rotation axis. Note the half-angle — this means when a rotation by angle θ is represented as a quaternion, the angle enters the formula as θ/2. This is also why q and -q represent the same rotation: because (cos((θ+2π)/2), u·sin((θ+2π)/2)) = (-cos(θ/2), -u·sin(θ/2)) = -q.' },

  { type: 'paragraph', zh: '四元数的乘法由 i² = j² = k² = ijk = -1 定义，且 i·j = k 等反交换关系。两个四元数的乘积可以通过分配律展开。在 ICP 中，旋转合成可以表示为简单的四元数乘法。', en: 'The multiplication rule for quaternions is defined by the multiplication table of the imaginary units i, j, k: i² = j² = k² = ijk = -1, and i·j = k, j·k = i, k·i = j (anti-commutative: j·i = -k, etc.). The product q₁q₂ of two quaternions can be computed by expanding via the distributive law, and the result is still a quaternion. In ICP, this multiplicative property allows us to express rotation composition as simple quaternion multiplication, rather than the product of three matrices.' },

  { type: 'paragraph', zh: '要用四元数对向量 v 应用旋转，计算 q·v·q* 即可。', en: 'To apply a rotation to a 3D vector v using a quaternion, we first represent v as a pure quaternion (0, v_x, v_y, v_z), then compute q·v·q*, where q* is the conjugate of q (the imaginary parts are negated). The result is still a pure quaternion, and its imaginary part gives the rotated vector. This operation is elegant and concise, requiring only quaternion multiplication and conjugation — no need to construct a 3×3 matrix.' },

  { type: 'heading', level: 3, zh: '为什么 ICP 论文使用四元数？', en: 'Why Does the ICP Paper Use Quaternions?' },

  { type: 'paragraph', zh: 'Besl 和 McKay 在 1992 年的经典 ICP 论文中选择四元数并非偶然。', en: 'The choice of quaternions in Besl and McKay\'s classic 1992 ICP paper was no accident. Quaternions offer several key advantages in the context of ICP:' },

  { type: 'list', items: [
    { zh: '紧凑性：仅需 4 个参数，约束简单。', en: 'Compactness: only 4 parameters (compared to 9 for rotation matrices), with a simple constraint (||q|| = 1).' },
    { zh: '无奇异点：没有万向锁问题。', en: 'No singularities: unlike Euler angles with gimbal lock, quaternions behave well in all orientations.' },
    { zh: '合成方便：四元数乘积对应旋转合成。', en: 'Easy composition: the quaternion product q₁q₂ corresponds to applying both rotations sequentially.' },
    { zh: '优化友好：最优解是 4×4 矩阵的特征向量。', en: 'Optimization-friendly: the ICP optimization problem can be formulated as a quadratic form in quaternions, and the optimal solution is obtained as the eigenvector corresponding to the largest eigenvalue of a 4×4 matrix.' },
    { zh: '支持 SLERP 平滑插值。', en: 'Smooth interpolation: quaternions support spherical linear interpolation (SLERP), enabling smooth transitions between rotations.' },
  ] },

  { type: 'paragraph', zh: '具体来说，ICP 中的四元数方法将最优旋转问题转化为最大化 qᵀAq。', en: 'Specifically, the quaternion method in ICP transforms the optimal rotation problem into maximizing qᵀAq, where A is a 4×4 symmetric matrix. The unit eigenvector corresponding to the largest eigenvalue is the optimal rotation quaternion. This approach is computationally efficient and numerically stable.' },

  { type: 'definition', term: '四元数 (Quaternion)', enTerm: 'Quaternion', zh: '四维超复数，由一个实部和三个虚部组成。', en: 'A four-dimensional hypercomplex number consisting of one real part and three imaginary parts. Unit quaternions provide a compact, singularity-free representation of 3D rotations.' },

  { type: 'heading', level: 2, id: 'sec-旋转矩阵-回顾', zh: '旋转矩阵——回顾', en: 'Rotation Matrices — Review and Deeper Insights' },

  { type: 'paragraph', zh: '旋转矩阵用 9 个参数描述 3 个自由度，冗余度最高，但也最直观。', en: 'For comparison, let us revisit rotation matrices. Rotation matrices use 9 parameters to describe 3 degrees of freedom — the most redundant representation — but they are also the most intuitive linear algebra representation: transforming a point from one coordinate system to another is simply matrix multiplication.' },

  { type: 'paragraph', zh: '优势在于直接在点云上操作方便，且硬件对矩阵乘法有优化。', en: 'The advantage of rotation matrices lies in their direct applicability to point clouds — R p gives the rotated point coordinates directly. Moreover, the product of multiple rotation matrices corresponds to the composition of rotations. In numerical computation, rotation matrices are efficiently stored and computed, with modern hardware offering excellent optimization support for matrix multiplication.' },

  { type: 'paragraph', zh: '但正交性约束在优化中很难显式施加，需要额外的重新正交化步骤。', en: 'However, the orthogonality constraint RᵀR = I and det(R) = 1 is difficult to enforce explicitly during optimization. After each iterative update, the resulting matrix may no longer be a valid rotation matrix and must be re-orthogonalized (typically via SVD or QR decomposition). This additional projection step increases computational complexity.' },

  { type: 'paragraph', zh: '尽管如此，旋转矩阵在现代 ICP 实现中仍然非常流行。PCL 和 Open3D 等主流库同时支持旋转矩阵和四元数。关键是要选择一种与整体代码架构最匹配的表示方式。', en: 'Despite this, rotation matrices remain very popular in modern ICP implementations. Major libraries like PCL (Point Cloud Library) and Open3D support both rotation matrix and quaternion interfaces. If you use linear algebra libraries such as Eigen, NumPy, or MATLAB, matrix operations are highly optimized, and the additional computational cost of the 9-parameter rotation matrix is almost negligible. The key is to choose a representation that best matches your overall code architecture.' },

  { type: 'paragraph', zh: '下表总结了四种旋转表示方法的关键特性。', en: 'The following table summarizes the key characteristics of the four rotation representations, helping you choose the right one for different application scenarios.' },

  { type: 'table', headers: ['表示方法', '参数数量', '万向锁?', '合成旋转?', 'ICP 使用?'],
    enHeaders: ['Method', 'Parameters', 'Gimbal Lock?', 'Compose?', 'Used in ICP?'],
    rows: [
      [{ zh: '欧拉角', en: 'Euler Angles' }, { zh: '3', en: '3' }, { zh: '是', en: 'Yes' }, { zh: '复杂', en: 'Complex' }, { zh: '否', en: 'No' }],
      [{ zh: '轴角', en: 'Axis-Angle' }, { zh: '4(约束1)', en: '4 (1 constr.)' }, { zh: '否', en: 'No' }, { zh: '中等', en: 'Medium' }, { zh: '否', en: 'No' }],
      [{ zh: '四元数', en: 'Quaternion' }, { zh: '4(约束1)', en: '4 (1 constr.)' }, { zh: '否', en: 'No' }, { zh: '容易', en: 'Easy' }, { zh: '是(原论文)', en: 'Yes (original)' }],
      [{ zh: '旋转矩阵', en: 'Rotation Matrix' }, { zh: '9', en: '9' }, { zh: '否', en: 'No' }, { zh: '容易', en: 'Easy' }, { zh: '是(现代实现)', en: 'Yes (modern)' }],
    ]
  },

  { type: 'paragraph', zh: '四元数和旋转矩阵是 ICP 中最常用的两种旋转表示。', en: 'From the table, quaternions and rotation matrices are the two most commonly used rotation representations in ICP. Quaternions offer advantages in optimization due to their simple constraint and good numerical properties; rotation matrices offer advantages in intuitiveness and compatibility with modern linear algebra libraries. Modern ICP implementations (such as PCL, Open3D) typically support both.' },

  { type: 'paragraph', zh: '在实际应用中，选择哪种表示取决于具体的求解方法。基于 SVD 的 ICP 直接输出旋转矩阵，无需额外转换。基于四元数的 ICP 则在每次迭代中求解一个 4×4 特征值问题。两种方法在数学上是等价的。理解这些表示方法之间的转换关系，对于调试和改进 ICP 实现非常有帮助。', en: 'In practice, the choice of representation often depends on the specific solution method. SVD-based ICP directly outputs a rotation matrix without requiring any conversion. Quaternion-based ICP solves a 4×4 eigenvalue problem in each iteration. The two approaches are mathematically equivalent — both SVD and quaternion eigenvalue decomposition find the same optimal rotation, just via different computational paths. Understanding the conversion between these representations is invaluable for debugging and improving ICP implementations.' },

  { type: 'callout', style: 'info', title: '选择哪种表示？', enTitle: 'Which Representation to Choose?', zh: '如果从头实现 ICP，建议从旋转矩阵开始。避免在优化循环中使用欧拉角。', en: 'If you are implementing ICP from scratch, start with rotation matrices — they are the easiest to understand and debug. When you need to handle many rotation compositions or smooth interpolations, switch to quaternions. Avoid using Euler angles in optimization loops — gimbal lock will appear when you least expect it.' },

  { type: 'space' },

  { type: 'heading', level: 2, id: 'sec-交互式三维可视化', zh: '交互式三维可视化', en: 'Interactive 3D Visualization' },

  { type: 'paragraph', zh: '下面的 3D 场景增加了四元数实时显示和万向锁演示功能。', en: 'The 3D scene below is similar to Chapter 1, but with two important additions. First, the current quaternion values corresponding to the rotation are displayed in real time below the control panel. Second, a "Gimbal Lock Demo" button has been added — clicking it sets the pitch to 90°, allowing you to experience gimbal lock firsthand (adjusting roll and yaw sliders will produce identical rotational effects).' },

  { type: 'heading', level: 2, id: 'sec-练习', zh: '练习', en: 'Exercises' },

  { type: 'exercise', id: 'ch2-ex1', question: '已知旋转矩阵 R = [[0, -1, 0], [1, 0, 0], [0, 0, 1]]。判断它是否合法，并描述其旋转。', enQuestion: 'Given a rotation matrix R = [[0, -1, 0], [1, 0, 0], [0, 0, 1]]. Determine if it is valid and describe the rotation.', hint: '检查 det(R) 和 RᵀR。注意 Z 轴方向不变。', enHint: 'Check det(R) and RᵀR. Note the Z axis is unchanged.', answer: '合法。绕 Z 轴旋转 90°。', enAnswer: 'Valid. 90° rotation around the Z axis.' },

  { type: 'exercise', id: 'ch2-ex2', question: '用自己的话解释万向锁是什么。为什么 ICP 中应该避免使用欧拉角？', enQuestion: 'Explain what gimbal lock is in your own words. Why should Euler angles be avoided in ICP?', hint: '俯仰角 ±90° 时发生了什么？ICP 是迭代优化算法。', enHint: 'What happens when pitch reaches ±90°? ICP is an iterative optimization algorithm.', answer: '万向锁发生在俯仰角 ±90° 时，横滚轴和偏航轴重合，失去一个自由度。应避免使用欧拉角因为：(1) 万向锁导致梯度不稳定；(2) 相近旋转需要完全不同的参数，优化路径不连续。', enAnswer: 'Gimbal lock occurs when pitch reaches ±90°, causing roll and yaw axes to coincide and losing one degree of freedom. Euler angles should be avoided because: (1) gimbal lock causes unstable gradients; (2) similar rotations may require completely different parameter values, making the optimization path discontinuous.' },
  { type: 'canvas', id: 'ch2-visualizer', height: '480px' },

  { type: 'paragraph', zh: '试将 Y 轴调到 90° 体验万向锁。', en: 'Try this: first set the Y axis (pitch) to 90°, then adjust the X axis (roll) and Z axis (yaw) separately — you will notice both sliders control rotation in the same direction. That is gimbal lock in action! Click the "Reset" button to return to normal.' },

  { type: 'paragraph', zh: '同时请注意观察右下角的四元数数值。即使经过万向锁点，四元数也会连续平滑变化——这正是 ICP 选择四元数的原因之一。', en: 'Also observe the quaternion values displayed in the lower right corner. Even as you pass through the gimbal lock point, the quaternion values change continuously and smoothly — precisely one of the reasons ICP chose quaternions over Euler angles.' },

  { type: 'space' },

];

export const html = `
<div lang="zh" class="lang-content">${buildContent(zhBlocks, 'zh')}
<div class="control-panel">
  <div class="control-row">
    <label>横滚 (X)：</label>
    <input type="range" id="ch2-rx" min="-180" max="180" value="0">
    <span id="ch2-rx-value">0°</span>
  </div>
  <div class="control-row">
    <label>俯仰 (Y)：</label>
    <input type="range" id="ch2-ry" min="-180" max="180" value="0">
    <span id="ch2-ry-value">0°</span>
  </div>
  <div class="control-row">
    <label>偏航 (Z)：</label>
    <input type="range" id="ch2-rz" min="-180" max="180" value="0">
    <span id="ch2-rz-value">0°</span>
  </div>
  <div class="control-row">
    <button id="ch2-reset">重置</button>
    <button id="ch2-gimbal-demo">万向锁演示</button>
  </div>
  <div class="matrix-display">
    <div class="matrix-label">四元数 q</div>
    <pre id="ch2-quaternion" class="matrix-values">w: 1.000  x: 0.000  y: 0.000  z: 0.000</pre>
  </div>
  <div class="matrix-display">
    <div class="matrix-label">旋转矩阵 R</div>
    <pre id="ch2-matrix" class="matrix-values">1.000  0.000  0.000
0.000  1.000  0.000
0.000  0.000  1.000</pre>
  </div>
  <div class="matrix-display">
    <div class="matrix-label">轴角 (Axis-Angle)</div>
    <pre id="ch2-axis-angle" class="matrix-values">u = (1.0000, 0.0000, 0.0000),  θ = 0.0°</pre>
  </div>
</div>
</div>
<div lang="en" class="lang-content" style="display:none">${buildContent(enBlocks, 'en')}
<div class="control-panel">
  <div class="control-row">
    <label>Roll (X):</label>
    <input type="range" id="ch2-rx" min="-180" max="180" value="0">
    <span id="ch2-rx-value">0°</span>
  </div>
  <div class="control-row">
    <label>Pitch (Y):</label>
    <input type="range" id="ch2-ry" min="-180" max="180" value="0">
    <span id="ch2-ry-value">0°</span>
  </div>
  <div class="control-row">
    <label>Yaw (Z):</label>
    <input type="range" id="ch2-rz" min="-180" max="180" value="0">
    <span id="ch2-rz-value">0°</span>
  </div>
  <div class="control-row">
    <button id="ch2-reset">Reset</button>
    <button id="ch2-gimbal-demo">Gimbal Lock Demo</button>
  </div>
  <div class="matrix-display">
    <div class="matrix-label">Quaternion q</div>
    <pre id="ch2-quaternion" class="matrix-values">w: 1.000  x: 0.000  y: 0.000  z: 0.000</pre>
  </div>
  <div class="matrix-display">
    <div class="matrix-label">Rotation Matrix R</div>
    <pre id="ch2-matrix" class="matrix-values">1.000  0.000  0.000
0.000  1.000  0.000
0.000  0.000  1.000</pre>
  </div>
  <div class="matrix-display">
    <div class="matrix-label">Axis-Angle</div>
    <pre id="ch2-axis-angle" class="matrix-values">u = (1.0000, 0.0000, 0.0000),  θ = 0.0°</pre>
  </div>
</div>
</div>
`;

let ch2Viz = null;

export function init() {
  if (ch2Viz) ch2Viz.dispose();
  ch2Viz = null;

  import('../viz/scene.js').then(({ IcpVisualizer }) => {
    import('../data/models.js').then(({ generateSphere }) => {
      import('../math/matrix.js').then(({ eulerToMatrix }) => {
        import('../math/quaternion.js').then(({ matrixToQuaternion }) => {
          ch2Viz = new IcpVisualizer('ch2-visualizer');
          const src = generateSphere(400, 1.5);
          ch2Viz.addSourcePoints(src, 0xFF6B6B, 0.07);
          ch2Viz.addTargetPoints(src, 0x4488ff, 0.04);

          function formatQuaternion(q) {
            return `w: ${q[0].toFixed(4)}  x: ${q[1].toFixed(4)}  y: ${q[2].toFixed(4)}  z: ${q[3].toFixed(4)}`;
          }

          function formatMatrix(R) {
            return R.map(row =>
              row.map(v => v.toFixed(3).padStart(7)).join('  ')
            ).join('\n');
          }

          function update() {
            const rx = parseFloat(document.getElementById('ch2-rx').value);
            const ry = parseFloat(document.getElementById('ch2-ry').value);
            const rz = parseFloat(document.getElementById('ch2-rz').value);

            document.getElementById('ch2-rx-value').textContent = rx + '°';
            document.getElementById('ch2-ry-value').textContent = ry + '°';
            document.getElementById('ch2-rz-value').textContent = rz + '°';

            const R = eulerToMatrix([rx, ry, rz]);
            ch2Viz.setSourceTransform(R, [0, 0, 0]);

            // 1. Quaternion display
            const q = matrixToQuaternion(R);
            document.getElementById('ch2-quaternion').textContent = formatQuaternion(q);

            // 2. Rotation matrix display
            document.getElementById('ch2-matrix').textContent = formatMatrix(R);

            // 3. Axis-angle computation from rotation matrix
            const trace = R[0][0] + R[1][1] + R[2][2];
            const angle = Math.acos(Math.max(-1, Math.min(1, (trace - 1) / 2)));
            let axis;
            if (Math.sin(angle) < 1e-6) {
              if (angle < 1e-6) {
                axis = [1, 0, 0]; // identity rotation, arbitrary axis
              } else {
                // angle near pi — use alternative formula
                const xx = (R[0][0] + 1) / 2;
                const yy = (R[1][1] + 1) / 2;
                const zz = (R[2][2] + 1) / 2;
                axis = [Math.sqrt(Math.max(0, xx)), Math.sqrt(Math.max(0, yy)), Math.sqrt(Math.max(0, zz))];
                if (R[1][2] + R[2][1] < 0) axis[0] = -axis[0];
                if (R[0][2] + R[2][0] < 0) axis[1] = -axis[1];
                if (R[0][1] + R[1][0] < 0) axis[2] = -axis[2];
              }
            } else {
              const s = 2 * Math.sin(angle);
              axis = [
                (R[2][1] - R[1][2]) / s,
                (R[0][2] - R[2][0]) / s,
                (R[1][0] - R[0][1]) / s
              ];
            }

            const angleDeg = angle * 180 / Math.PI;
            document.getElementById('ch2-axis-angle').textContent =
              `u = (${axis.map(v => v.toFixed(4)).join(', ')}),  θ = ${angleDeg.toFixed(1)}°`;

            // 4. 3D visualization: axis line and angle arc
            ch2Viz.clearArrows();
            ch2Viz.clearLabels();
            ch2Viz.clearLines();

            if (angle > 0.01) {
              const axisLen = 2.5;
              const axisEnd = [axis[0] * axisLen, axis[1] * axisLen, axis[2] * axisLen];
              ch2Viz.addArrow([0, 0, 0], axisEnd, 0xffff00);
              ch2Viz.addLabel('axis', [axisEnd[0]*0.6, axisEnd[1]*0.6+0.2, axisEnd[2]*0.6], '#ffff00');

              // Build two orthogonal vectors in the plane perpendicular to axis
              let v1 = [1, 0, 0];
              const dotA1 = axis[0]*v1[0] + axis[1]*v1[1] + axis[2]*v1[2];
              v1 = [v1[0] - dotA1*axis[0], v1[1] - dotA1*axis[1], v1[2] - dotA1*axis[2]];
              let v1Len = Math.sqrt(v1[0]**2 + v1[1]**2 + v1[2]**2);
              if (v1Len < 0.1) {
                v1 = [0, 1, 0];
                const dotA2 = axis[0]*v1[0] + axis[1]*v1[1] + axis[2]*v1[2];
                v1 = [v1[0] - dotA2*axis[0], v1[1] - dotA2*axis[1], v1[2] - dotA2*axis[2]];
                v1Len = Math.sqrt(v1[0]**2 + v1[1]**2 + v1[2]**2);
              }
              v1 = [v1[0]/v1Len, v1[1]/v1Len, v1[2]/v1Len];
              const v2 = [
                axis[1]*v1[2] - axis[2]*v1[1],
                axis[2]*v1[0] - axis[0]*v1[2],
                axis[0]*v1[1] - axis[1]*v1[0]
              ];

              // Draw arc tracing angle θ around the axis
              const arcR = 0.8;
              const steps = 20;
              for (let t = 0; t < steps; t++) {
                const a1 = (t / steps) * angle;
                const a2 = ((t + 1) / steps) * angle;
                const p = [
                  arcR * (Math.cos(a1) * v1[0] + Math.sin(a1) * v2[0]),
                  arcR * (Math.cos(a1) * v1[1] + Math.sin(a1) * v2[1]),
                  arcR * (Math.cos(a1) * v1[2] + Math.sin(a1) * v2[2])
                ];
                const q = [
                  arcR * (Math.cos(a2) * v1[0] + Math.sin(a2) * v2[0]),
                  arcR * (Math.cos(a2) * v1[1] + Math.sin(a2) * v2[1]),
                  arcR * (Math.cos(a2) * v1[2] + Math.sin(a2) * v2[2])
                ];
                ch2Viz.addLine(p, q, 0x00ffaa);
              }

              // θ label at midpoint of arc
              const midAngle = angle / 2;
              const labelR = arcR * 1.3;
              const labelPos = [
                labelR * (Math.cos(midAngle) * v1[0] + Math.sin(midAngle) * v2[0]),
                labelR * (Math.cos(midAngle) * v1[1] + Math.sin(midAngle) * v2[1]),
                labelR * (Math.cos(midAngle) * v1[2] + Math.sin(midAngle) * v2[2])
              ];
              ch2Viz.addLabel('θ', labelPos, '#00ffaa');
            }
          }

          document.getElementById('ch2-rx').addEventListener('input', update);
          document.getElementById('ch2-ry').addEventListener('input', update);
          document.getElementById('ch2-rz').addEventListener('input', update);

          document.getElementById('ch2-reset').addEventListener('click', () => {
            document.getElementById('ch2-rx').value = 0;
            document.getElementById('ch2-ry').value = 0;
            document.getElementById('ch2-rz').value = 0;
            update();
          });

          document.getElementById('ch2-gimbal-demo').addEventListener('click', () => {
            document.getElementById('ch2-rx').value = 0;
            document.getElementById('ch2-ry').value = 90;
            document.getElementById('ch2-rz').value = 0;
            update();
          });

          update();
        });
      });
    });
  });
}
