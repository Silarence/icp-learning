import { buildContent } from '../renderer.js';

const zhBlocks = [
  { type: 'chapter-header', number: '第一章', enNumber: 'Chapter 1', title: '向量与变换', enTitle: 'Vectors & Transforms', subtitle: '从坐标系到刚体变换——ICP 的数学语言', enSubtitle: 'From coordinate systems to rigid transformations — the mathematical language of ICP' },


  { type: 'paragraph', zh: 'ICP 算法的核心是寻找两个点云之间的最优旋转和平移。要理解这个寻优过程，我们首先需要掌握描述三维空间中位置、方向和变换的数学工具。本章将系统地介绍三维坐标系、向量运算、刚体变换和旋转矩阵——这些是理解 ICP 不可或缺的基础知识。', en: 'At its core, the ICP algorithm seeks the optimal rotation and translation between two point clouds. To understand this optimization process, we first need to master the mathematical tools for describing position, direction, and transformation in three-dimensional space. This chapter provides a systematic introduction to 3D coordinate systems, vector operations, rigid transformations, and rotation matrices — the indispensable foundations for understanding ICP.' },

  { type: 'toc', items: [
    { id: 'sec-三维坐标系', zh: '三维坐标系', en: '3D Coordinate Systems' },
    { id: 'sec-向量-位置与方向', zh: '向量：位置与方向', en: 'Vectors: Position and Direction' },
    { id: 'sec-刚体变换', zh: '刚体变换', en: 'Rigid Transformations' },
    { id: 'sec-旋转矩阵', zh: '旋转矩阵', en: 'Rotation Matrices' },
    { id: 'sec-平移-向量加法', zh: '平移：向量加法', en: 'Translation: Vector Addition' },
    { id: 'sec-交互式三维可视化', zh: '交互式三维可视化', en: 'Interactive 3D Visualization' },
    { id: 'sec-练习', zh: '练习', en: 'Exercises' },
  ] },

  { type: 'heading', level: 2, id: 'sec-三维坐标系', zh: '三维坐标系', en: '3D Coordinate Systems' },

  { type: 'paragraph', zh: '三维坐标系是我们描述空间中点位置的基准框架。一个三维坐标系由三个相互垂直的轴构成——通常称为 X 轴、Y 轴和 Z 轴——以及一个原点 O。空间中任意一点的位置都可以用一个三元组 (x, y, z) 唯一确定，分别表示该点到原点沿三个轴的有向距离。', en: 'A 3D coordinate system is the reference framework we use to describe the position of points in space. A three-dimensional coordinate system consists of three mutually perpendicular axes — typically called the X, Y, and Z axes — and an origin O. The position of any point in space can be uniquely specified by a triple (x, y, z), representing the signed distances from the origin along each axis.' },

  { type: 'paragraph', zh: '在计算机图形学和三维视觉中，我们最常遇到两种坐标系：右手坐标系和左手坐标系。它们的区别在于 Z 轴的方向。在右手坐标系中，当你用右手握住 Z 轴、拇指指向 Z 轴正方向时，其他手指从 X 轴向 Y 轴弯曲；在左手坐标系中，同样的规则用左手。换句话说，右手坐标系的 X × Y = Z（叉积指向正 Z），而左手坐标系的 X × Y = -Z。', en: 'In computer graphics and 3D vision, we most commonly encounter two types of coordinate systems: right-handed and left-handed. They differ in the direction of the Z axis. In a right-handed coordinate system, if you grip the Z-axis with your right hand and your thumb points in the positive Z direction, your fingers curl from the X-axis toward the Y-axis. In a left-handed system, the same rule applies using your left hand. In other words, in a right-handed system, X × Y = Z (the cross product points toward positive Z), while in a left-handed system, X × Y = -Z.' },

  { type: 'callout', style: 'info', title: '为什么三维图形学使用右手坐标系？', enTitle: 'Why does 3D graphics use right-handed coordinates?', zh: '右手坐标系是三维图形学中的默认标准（包括 OpenGL、Three.js 等），原因主要是历史和惯例。右手系中叉积的方向遵循右手定则，这与物理学的惯例一致（如电磁学中的安培定则）。在 ICP 的上下文中，使用右手坐标系意味着我们可以用标准的叉积和旋转公式，无需额外的符号调整。', en: 'The right-handed coordinate system is the default standard in 3D graphics (including OpenGL, Three.js, etc.), mainly due to historical convention. The direction of the cross product in a right-handed system follows the right-hand rule, consistent with physics conventions (such as Ampère\'s law in electromagnetism). In the context of ICP, using a right-handed system means we can use standard cross product and rotation formulas without additional sign adjustments.' },

  { type: 'heading', level: 2, id: 'sec-向量-位置与方向', zh: '向量：位置与方向', en: 'Vectors: Position and Direction' },

  { type: 'paragraph', zh: '向量是三维几何中最基础的概念。一个向量同时具有大小（长度）和方向。在 ICP 的语境中，我们需要从两个角度来看待向量：', en: 'Vectors are the most fundamental concept in 3D geometry. A vector has both magnitude (length) and direction. In the context of ICP, we need to consider vectors from two perspectives:' },

  { type: 'list', items: [
    { zh: '位置向量：表示空间中一个点相对于原点的位置，记作 p = (x, y, z)。当我们说"点云中的一个点"时，我们实际上指的是该点的位置向量。', en: 'Position vectors: represent a point\'s location relative to the origin, denoted p = (x, y, z). When we talk about "a point in a point cloud," we are actually referring to its position vector.' },
    { zh: '方向向量：表示从一个点到另一个点的方向和距离，不具有固定起点。方向向量 v = q - p 表示从点 p 指向点 q。', en: 'Direction vectors: represent the direction and distance from one point to another, without a fixed starting point. The direction vector v = q - p points from point p to point q.' },
  ] },

  { type: 'paragraph', zh: '这种区分在 ICP 中至关重要：点云中的点是位置向量，而两个对应点之间的差异是方向向量，它告诉我们如何移动才能将源点对齐到目标点。', en: 'This distinction is crucial in ICP: points in a point cloud are position vectors, while the difference between two corresponding points is a direction vector that tells us how to move to align the source with the target.' },

  { type: 'heading', level: 3, zh: '向量加法——首尾相接', en: 'Vector Addition — Head-to-Tail Rule' },

  { type: 'paragraph', zh: '两个向量相加的几何意义是：将第二个向量的起点放在第一个向量的终点，和向量就是从第一个向量的起点指向第二个向量的终点的向量。代数上，对应分量相加即可：(a₁, a₂, a₃) + (b₁, b₂, b₃) = (a₁+b₁, a₂+b₂, a₃+b₃)。在 ICP 中，向量加法体现为平移操作：点 p 加上平移向量 t 得到新的位置 p\' = p + t。', en: 'The geometric meaning of adding two vectors is: place the tail of the second vector at the head of the first vector, and the sum is the vector from the tail of the first to the head of the second. Algebraically, we simply add corresponding components: (a₁, a₂, a₃) + (b₁, b₂, b₃) = (a₁+b₁, a₂+b₂, a₃+b₃). In ICP, vector addition manifests as translation: point p plus translation vector t gives the new position p\' = p + t.' },

  { type: 'heading', level: 3, zh: '向量减法——获取从 A 到 B 的向量', en: 'Vector Subtraction — Getting from A to B' },

  { type: 'paragraph', zh: '向量减法 v = q - p 给出了从点 p 指向点 q 的方向向量。这是 ICP 中最常用的操作之一：当我们找到点云 A 中的点 p 与点云 B 中的对应点 q 后，向量 q - p 告诉我们当前配准误差的大小和方向。所有对应点的误差向量之和，就是 ICP 要最小化的目标。', en: 'Vector subtraction v = q - p gives the direction vector from point p to point q. This is one of the most frequently used operations in ICP: after finding a correspondence between point p in cloud A and point q in cloud B, the vector q - p tells us the magnitude and direction of the current registration error. The sum of all error vectors across correspondences is what ICP aims to minimize.' },

  { type: 'heading', level: 3, zh: '点积——衡量对齐程度', en: 'Dot Product — Measuring Alignment' },

  { type: 'paragraph', zh: '两个向量的点积（又称内积）是一个标量，定义为对应分量乘积之和：a · b = a₁b₁ + a₂b₂ + a₃b₃。点积的几何意义更为直观：a · b = |a||b|cos(θ)，其中 θ 是两个向量之间的夹角。当两个向量方向相同时（θ = 0°），点积取得最大值 |a||b|；当它们垂直时（θ = 90°），点积为零；当它们方向相反时（θ = 180°），点积为负。', en: 'The dot product (also called inner product) of two vectors is a scalar defined as the sum of the products of corresponding components: a · b = a₁b₁ + a₂b₂ + a₃b₃. The geometric interpretation is more intuitive: a · b = |a||b|cos(θ), where θ is the angle between the two vectors. When two vectors point in the same direction (θ = 0°), the dot product reaches its maximum |a||b|; when they are perpendicular (θ = 90°), the dot product is zero; when they point in opposite directions (θ = 180°), the dot product is negative.' },

  { type: 'formula', latex: '\\mathbf{a} \\cdot \\mathbf{b} = |\\mathbf{a}| |\\mathbf{b}| \\cos\\theta = a_1b_1 + a_2b_2 + a_3b_3' },

  { type: 'paragraph', zh: '"两个向量有多倾向于指向同一个方向？"——这就是点积回答的问题。在 ICP 中，点积用于评估法向量的一致性：如果两个对应点的法向量点积接近 1，说明表面朝向一致，这是一个好的对应；如果接近 -1，说明表面朝向相反，可能是错误的对应。', en: '"How much do two vectors point in the same direction?" — that is the question the dot product answers. In ICP, the dot product is used to evaluate the consistency of normal vectors: if the dot product of the normals of two corresponding points is close to 1, the surface orientations agree, indicating a good correspondence; if close to -1, the surfaces face opposite directions, suggesting a potentially false correspondence.' },

  { type: 'definition', term: '点积 (Dot Product)', enTerm: 'Dot Product', zh: '两个向量对应分量乘积之和。几何意义是衡量两个向量的对齐程度，等于它们长度乘积与夹角余弦的乘积。', en: 'The sum of the products of corresponding components of two vectors. Geometrically, it measures how well two vectors are aligned, equal to the product of their lengths times the cosine of the angle between them.' },

  { type: 'heading', level: 3, zh: '叉积——垂直向量与平行四边形的面积', en: 'Cross Product — Perpendicular Vectors and Parallelogram Area' },

  { type: 'paragraph', zh: '两个向量的叉积 a × b 是一个垂直于 a 和 b 所在平面的向量。其长度等于以 a 和 b 为边的平行四边形的面积：|a × b| = |a||b|sin(θ)。方向由右手定则确定：右手四指从 a 弯向 b，拇指指向即为 a × b 的方向。', en: 'The cross product a × b is a vector perpendicular to the plane containing a and b. Its magnitude equals the area of the parallelogram spanned by a and b: |a × b| = |a||b|sin(θ). The direction follows the right-hand rule: curl the fingers of your right hand from a toward b, and your thumb points in the direction of a × b.' },

  { type: 'formula', latex: '\\mathbf{a} \\times \\mathbf{b} = \\begin{vmatrix} \\mathbf{i} & \\mathbf{j} & \\mathbf{k} \\\\ a_1 & a_2 & a_3 \\\\ b_1 & b_2 & b_3 \\end{vmatrix} = (a_2b_3 - a_3b_2,\\; a_3b_1 - a_1b_3,\\; a_1b_2 - a_2b_1)' },

  { type: 'paragraph', zh: '叉积在三维几何中有着广泛的应用：计算平面的法向量、判定三个点的朝向（顺时针或逆时针）、计算旋转轴等。在 ICP 中，叉积出现在旋转矩阵的推导中——旋转矩阵的列向量构成一组正交基，它们之间的叉积关系决定了旋转的手性。', en: 'The cross product has broad applications in 3D geometry: computing plane normals, determining the orientation of three points (clockwise or counterclockwise), calculating rotation axes, and more. In ICP, the cross product appears in the derivation of rotation matrices — the column vectors of a rotation matrix form an orthonormal basis, and their cross product relationships determine the handedness of the rotation.' },

  { type: 'definition', term: '叉积 (Cross Product)', enTerm: 'Cross Product', zh: '两个三维向量的二元运算，结果是一个垂直于两个输入向量的向量。其长度等于输入向量所张平行四边形的面积。', en: 'A binary operation on two 3D vectors that produces a vector perpendicular to both inputs. Its magnitude equals the area of the parallelogram spanned by the input vectors.' },

  { type: 'heading', level: 2, id: 'sec-刚体变换', zh: '刚体变换', en: 'Rigid Transformations' },

  { type: 'paragraph', zh: '刚体变换是三维空间中一种特殊的变换，它"保持物体的形状不变"——也就是说，变换后任意两点之间的距离保持不变，且手性（左右关系）不变。你可以把刚体变换想象成拿起一个物体，在空间中移动它：物体的形状不会被拉伸、扭曲或翻转。', en: 'A rigid transformation is a special kind of transformation in 3D space that "preserves the shape of an object" — meaning the distance between any two points remains unchanged after the transformation, and handedness (left-right relationships) is preserved. Think of a rigid transformation as picking up an object and moving it through space: the object is not stretched, twisted, or flipped.' },

  { type: 'paragraph', zh: '刚体变换由两个部分组成：', en: 'A rigid transformation consists of two components:' },

  { type: 'list', items: [
    { zh: '旋转 (Rotation)：物体绕某个轴旋转一定角度。旋转保持原点不动。', en: 'Rotation: the object spins around some axis by a certain angle. Rotation keeps the origin fixed.' },
    { zh: '平移 (Translation)：物体沿某个方向移动一定距离。平移保持朝向不变。', en: 'Translation: the object moves along some direction by a certain distance. Translation preserves orientation.' },
  ] },

  { type: 'paragraph', zh: '一个刚体变换可以用数学公式简洁地表达为：', en: 'A rigid transformation can be expressed concisely by the formula:' },

  { type: 'formula', latex: 'T(\\mathbf{p}) = R\\mathbf{p} + \\mathbf{t}' },

  { type: 'paragraph', zh: '其中 R 是一个 3×3 的旋转矩阵，t 是一个三维平移向量。对点 p 应用变换时，先旋转（Rp），再平移（+t）。先平移后旋转的结果一般是不同的（除非特殊情形），所以顺序很重要。', en: 'where R is a 3×3 rotation matrix and t is a 3D translation vector. When applying the transformation to point p, we first rotate (Rp), then translate (+t). Rotating after translating generally gives a different result (except in special cases), so the order matters.' },

  { type: 'paragraph', zh: '为什么 ICP 要寻找刚体变换？因为在实际场景中，同一物体在不同位置扫描得到的两片点云，它们之间的差异恰好就是一个刚体变换——物体本身没有变形，只是相机（或物体）的位置发生了改变。找到这个变换，就是把两片点云"对齐"起来。', en: 'Why does ICP look for a rigid transformation? Because in real-world scenarios, when the same object is scanned from different positions, the difference between the two resulting point clouds is precisely a rigid transformation — the object itself has not deformed; only the camera (or the object) has moved. Finding this transformation is what it means to "align" the two point clouds.' },

  { type: 'callout', style: 'bordered', title: '刚体变换的性质', enTitle: 'Properties of Rigid Transformations', zh: '刚体变换的核心性质是保距性：对任意两点 p 和 q，变换后的距离 |T(p) - T(q)| = |p - q|。此外，刚体变换还保持角度不变（保角性）和手性不变（无镜像反射）。满足这些性质的变换也称为等距变换 (isometry)。', en: 'The key property of a rigid transformation is distance preservation: for any two points p and q, the transformed distance |T(p) - T(q)| = |p - q|. In addition, rigid transformations preserve angles (conformality) and handedness (no mirror reflections). Transformations satisfying these properties are also called isometries.' },

  { type: 'heading', level: 2, id: 'sec-旋转矩阵', zh: '旋转矩阵', en: 'Rotation Matrices' },

  { type: 'paragraph', zh: '旋转矩阵是一个 3×3 的方阵，用它乘以一个点的坐标向量，就得到该点绕原点旋转后的新坐标。旋转矩阵 R 的每一列分别代表旋转后的 X、Y、Z 轴单位向量在原坐标系中的坐标。', en: 'A rotation matrix is a 3×3 square matrix. Multiplying it by a point\'s coordinate vector gives the new coordinates of that point after rotation around the origin. Each column of the rotation matrix R represents the coordinates of the rotated X, Y, and Z axis unit vectors in the original coordinate system.' },

  { type: 'formula', latex: 'R = \\begin{bmatrix} r_{11} & r_{12} & r_{13} \\\\ r_{21} & r_{22} & r_{23} \\\\ r_{31} & r_{32} & r_{33} \\end{bmatrix}' },

  { type: 'paragraph', zh: '旋转矩阵具有两个关键性质，这些性质是判断一个矩阵是否为有效旋转矩阵的依据：', en: 'Rotation matrices have two key properties that serve as the criteria for determining whether a matrix is a valid rotation matrix:' },

  { type: 'heading', level: 3, zh: '正交性：RᵀR = I', en: 'Orthogonality: RᵀR = I' },

  { type: 'paragraph', zh: '旋转矩阵的列向量是单位向量，且两两正交。这意味着 R 的转置等于它的逆：Rᵀ = R⁻¹。因此 RᵀR = I，其中 I 是 3×3 单位矩阵。这个性质非常有用，因为求逆在数值上不稳定，而转置很容易计算。从几何角度看，正交性保证了旋转不改变向量的长度——这正是刚体变换"保持距离不变"的要求。', en: 'The column vectors of a rotation matrix are unit vectors and mutually orthogonal. This means the transpose of R equals its inverse: Rᵀ = R⁻¹. Hence RᵀR = I, where I is the 3×3 identity matrix. This property is extremely useful because matrix inversion is numerically unstable, while transposition is trivial. Geometrically, orthogonality ensures that rotation does not change vector lengths — precisely the "distance preservation" requirement of rigid transformations.' },

  { type: 'formula', latex: 'R^T R = I \\quad \\text{即} \\quad \\begin{bmatrix} \\mathbf{r}_1^T \\\\ \\mathbf{r}_2^T \\\\ \\mathbf{r}_3^T \\end{bmatrix} \\begin{bmatrix} \\mathbf{r}_1 & \\mathbf{r}_2 & \\mathbf{r}_3 \\end{bmatrix} = I' },

  { type: 'heading', level: 3, zh: '行列式为 1：det(R) = 1', en: 'Determinant 1: det(R) = 1' },

  { type: 'paragraph', zh: '旋转矩阵的行列式等于 1。这个条件确保了旋转保持手性——即不会产生镜像反射。如果一个正交矩阵的行列式为 -1，它就是一个反射矩阵（包含镜像操作），不是合法的旋转。ICP 要求变换是纯旋转加平移，不能包含反射，因为真实世界中物体不会通过反射来移动。', en: 'The determinant of a rotation matrix equals 1. This condition ensures that rotation preserves handedness — that is, it does not produce mirror reflections. If an orthogonal matrix has determinant -1, it is a reflection matrix (containing a mirror operation), not a valid rotation. ICP requires the transformation to be a pure rotation plus translation, without reflection, because objects in the real world do not move via reflection.' },

  { type: 'callout', style: 'warning', title: 'ICP 的旋转矩阵约束', enTitle: 'Rotation Matrix Constraints in ICP', zh: '在 ICP 的求解过程中，我们得到的矩阵必须同时满足 RᵀR = I 和 det(R) = 1。当使用 SVD 分解求解最优旋转时（即经典的 Arun 方法），得到的矩阵自动满足这些条件。使用四元数表示旋转时，单位四元数的约束 ||q|| = 1 等价于 det(R) = 1。', en: 'In the ICP solution process, the matrix we obtain must satisfy both RᵀR = I and det(R) = 1. When using SVD decomposition to find the optimal rotation (the classic Arun method), the resulting matrix automatically satisfies these conditions. When using quaternions to represent rotation, the unit quaternion constraint ||q|| = 1 is equivalent to det(R) = 1.' },

  { type: 'heading', level: 2, id: 'sec-平移-向量加法', zh: '平移：向量加法', en: 'Translation: Vector Addition' },

  { type: 'paragraph', zh: '平移是最简单的空间变换：它将每个点沿着同一个方向移动相同的距离。在 ICP 的公式中，平移向量 t 表示在旋转之后需要施加的位移。完整的刚体变换写在一起就是：', en: 'Translation is the simplest spatial transformation: it moves every point by the same distance in the same direction. In the ICP formula, the translation vector t represents the displacement applied after rotation. The complete rigid transformation written together is:' },

  { type: 'formula', latex: 'T(\\mathbf{p}) = R\\mathbf{p} + \\mathbf{t} = \\begin{bmatrix} r_{11} & r_{12} & r_{13} \\\\ r_{21} & r_{22} & r_{23} \\\\ r_{31} & r_{32} & r_{33} \\end{bmatrix} \\begin{bmatrix} p_x \\\\ p_y \\\\ p_z \\end{bmatrix} + \\begin{bmatrix} t_x \\\\ t_y \\\\ t_z \\end{bmatrix}' },

  { type: 'paragraph', zh: '在 ICP 中，旋转和平移的求解是耦合的：最优旋转 R 依赖于去中心化后的点云，而最优平移 t 则可以通过两个点云的重心差减去旋转贡献来直接计算。这种解耦策略是 ICP 能够高效求解的关键。', en: 'In ICP, the solution for rotation and translation is coupled: the optimal rotation R depends on the centered point clouds, while the optimal translation t can be computed directly from the difference of the centroids minus the rotational contribution. This decoupling strategy is key to ICP\'s computational efficiency.' },

  { type: 'space' },

  { type: 'heading', level: 2, id: 'sec-交互式三维可视化', zh: '交互式三维可视化', en: 'Interactive 3D Visualization' },

  { type: 'paragraph', zh: '下面的 3D 场景展示了一个球体点云。你可以使用鼠标拖拽旋转视角、滚动缩放。控制面板中的滑块可以分别调节绕 X、Y、Z 轴的旋转角度，直观感受旋转矩阵对点云位置的影响。右侧信息面板显示当前的旋转矩阵值。', en: 'The 3D scene below shows a spherical point cloud. You can drag to rotate the view and scroll to zoom. The sliders in the control panel adjust the rotation angles around the X, Y, and Z axes, giving you an intuitive feel for how the rotation matrix affects the point cloud\'s orientation. The information panel on the right displays the current rotation matrix values.' },

  { type: 'heading', level: 2, id: 'sec-练习', zh: '练习', en: 'Exercises' },

  { type: 'exercise', id: 'ch1-ex1', question: '给定向量 a = (1, 2, 3) 和 b = (4, -1, 0)，计算：(1) a · b；(2) a × b；(3) a 和 b 之间的夹角 θ。提示：cosθ = (a·b) / (|a|·|b|)。', enQuestion: 'Given vectors a = (1, 2, 3) and b = (4, -1, 0), compute: (1) a · b; (2) a × b; (3) the angle θ between a and b. Hint: cosθ = (a·b) / (|a|·|b|).', hint: '点积是对应分量相乘后相加。叉积用行列式公式计算。夹角通过点积和向量长度计算。', enHint: 'The dot product is the sum of component-wise products. The cross product uses the determinant formula. The angle is computed from the dot product and vector lengths.', answer: '(1) a·b = 1×4 + 2×(-1) + 3×0 = 4 - 2 + 0 = 2。(2) a×b = (2×0 - 3×(-1), 3×4 - 1×0, 1×(-1) - 2×4) = (3, 12, -9)。(3) |a| = √(1+4+9) = √14 ≈ 3.742；|b| = √(16+1+0) = √17 ≈ 4.123；cosθ = 2/(3.742×4.123) ≈ 0.130；θ ≈ arccos(0.130) ≈ 82.5°。', enAnswer: '(1) a·b = 1×4 + 2×(-1) + 3×0 = 4 - 2 + 0 = 2. (2) a×b = (2×0 - 3×(-1), 3×4 - 1×0, 1×(-1) - 2×4) = (3, 12, -9). (3) |a| = √(1+4+9) = √14 ≈ 3.742; |b| = √(16+1+0) = √17 ≈ 4.123; cosθ = 2/(3.742×4.123) ≈ 0.130; θ ≈ arccos(0.130) ≈ 82.5°.' },

  { type: 'exercise', id: 'ch1-ex2', question: '以下矩阵中哪些是合法的旋转矩阵？请说明理由。(a) R₁ = [[1, 0, 0], [0, 1, 0], [0, 0, 1]] (b) R₂ = [[0, -1, 0], [1, 0, 0], [0, 0, 1]] (c) R₃ = [[1, 0, 0], [0, 1, 0], [0, 0, -1]] (d) R₄ = [[cos30°, -sin30°, 0], [sin30°, cos30°, 0], [0, 0, 1]]', enQuestion: 'Which of the following matrices are valid rotation matrices? Explain your reasoning. (a) R₁ = [[1, 0, 0], [0, 1, 0], [0, 0, 1]] (b) R₂ = [[0, -1, 0], [1, 0, 0], [0, 0, 1]] (c) R₃ = [[1, 0, 0], [0, 1, 0], [0, 0, -1]] (d) R₄ = [[cos30°, -sin30°, 0], [sin30°, cos30°, 0], [0, 0, 1]]', hint: '检查两个条件：(1) 列向量是否为单位向量且两两正交？(2) 行列式是否等于 1？', enHint: 'Check two conditions: (1) Are the column vectors unit vectors and mutually orthogonal? (2) Does the determinant equal 1?', answer: '(a) 合法：单位矩阵，RᵀR = I，det = 1。(b) 合法：绕 Z 轴旋转 90° 的矩阵，列向量正交归一，det = 1。(c) 不合法：最后一列 (0,0,-1) 使 det = -1，这是一个反射矩阵。(d) 合法：绕 Z 轴旋转 30° 的标准旋转矩阵，列向量正交归一，det = 1。', enAnswer: '(a) Valid: identity matrix, R^T R = I, det = 1. (b) Valid: 90 deg rotation around Z, orthonormal columns, det = 1. (c) Invalid: last column (0,0,-1) gives det = -1 (reflection). (d) Valid: 30 deg rotation around Z, orthonormal columns, det = 1.' },

  { type: 'canvas', id: 'ch1-visualizer', height: '480px' },

  { type: 'paragraph', zh: '试着调节不同的角度组合：单独旋转一个轴观察点云的朝向变化，再组合多个轴观察复合旋转的效果。观察旋转后的点云中任意两点之间的距离是否发生了变化——你会发现距离始终不变，这正是刚体变换的保距性。', en: 'Try different angle combinations: rotate around a single axis to observe the change in orientation, then combine multiple axes to see the effect of compound rotation. Observe whether the distance between any two points in the rotated cloud changes — you will find that distances remain constant, which is precisely the distance-preserving property of rigid transformations.' },

  { type: 'space' },
];

const enBlocks = [
  { type: 'chapter-header', number: 'Chapter 1', enNumber: 'Chapter 1', title: 'Vectors & Transforms', enTitle: 'Vectors & Transforms', subtitle: 'From coordinate systems to rigid transformations — the mathematical language of ICP', enSubtitle: 'From coordinate systems to rigid transformations — the mathematical language of ICP' },


  { type: 'paragraph', zh: 'ICP 算法的核心是寻找两个点云之间的最优旋转和平移。', en: 'At its core, the ICP algorithm seeks the optimal rotation and translation between two point clouds. To understand this optimization process, we first need to master the mathematical tools for describing position, direction, and transformation in three-dimensional space. This chapter provides a systematic introduction to 3D coordinate systems, vector operations, rigid transformations, and rotation matrices — the indispensable foundations for understanding ICP.' },

  { type: 'toc', items: [
    { id: 'sec-三维坐标系', zh: '三维坐标系', en: '3D Coordinate Systems' },
    { id: 'sec-向量-位置与方向', zh: '向量：位置与方向', en: 'Vectors: Position and Direction' },
    { id: 'sec-刚体变换', zh: '刚体变换', en: 'Rigid Transformations' },
    { id: 'sec-旋转矩阵', zh: '旋转矩阵', en: 'Rotation Matrices' },
    { id: 'sec-平移-向量加法', zh: '平移：向量加法', en: 'Translation: Vector Addition' },
    { id: 'sec-交互式三维可视化', zh: '交互式三维可视化', en: 'Interactive 3D Visualization' },
    { id: 'sec-练习', zh: '练习', en: 'Exercises' },
  ] },

  { type: 'heading', level: 2, id: 'sec-三维坐标系', zh: '三维坐标系', en: '3D Coordinate Systems' },

  { type: 'paragraph', zh: '三维坐标系是我们描述空间中点位置的基准框架。', en: 'A 3D coordinate system is the reference framework we use to describe the position of points in space. A three-dimensional coordinate system consists of three mutually perpendicular axes — typically called the X, Y, and Z axes — and an origin O. The position of any point in space can be uniquely specified by a triple (x, y, z), representing the signed distances from the origin along each axis.' },

  { type: 'paragraph', zh: '我们最常遇到右手坐标系和左手坐标系。', en: 'In computer graphics and 3D vision, we most commonly encounter two types of coordinate systems: right-handed and left-handed. They differ in the direction of the Z axis. In a right-handed coordinate system, if you grip the Z-axis with your right hand and your thumb points in the positive Z direction, your fingers curl from the X-axis toward the Y-axis. In a left-handed system, the same rule applies using your left hand. In other words, in a right-handed system, X × Y = Z (the cross product points toward positive Z), while in a left-handed system, X × Y = -Z.' },

  { type: 'callout', style: 'info', title: '为什么三维图形学使用右手坐标系？', enTitle: 'Why does 3D graphics use right-handed coordinates?', zh: '右手坐标系是三维图形学中的默认标准。', en: 'The right-handed coordinate system is the default standard in 3D graphics (including OpenGL, Three.js, etc.), mainly due to historical convention. The direction of the cross product in a right-handed system follows the right-hand rule, consistent with physics conventions (such as Ampère\'s law in electromagnetism). In the context of ICP, using a right-handed system means we can use standard cross product and rotation formulas without additional sign adjustments.' },

  { type: 'heading', level: 2, id: 'sec-向量-位置与方向', zh: '向量：位置与方向', en: 'Vectors: Position and Direction' },

  { type: 'paragraph', zh: '向量是三维几何中最基础的概念。', en: 'Vectors are the most fundamental concept in 3D geometry. A vector has both magnitude (length) and direction. In the context of ICP, we need to consider vectors from two perspectives:' },

  { type: 'list', items: [
    { zh: '位置向量：表示空间中一个点相对于原点的位置', en: 'Position vectors: represent a point\'s location relative to the origin, denoted p = (x, y, z). When we talk about "a point in a point cloud," we are actually referring to its position vector.' },
    { zh: '方向向量：表示从一个点到另一个点的方向和距离', en: 'Direction vectors: represent the direction and distance from one point to another, without a fixed starting point. The direction vector v = q - p points from point p to point q.' },
  ] },

  { type: 'paragraph', zh: '这种区分在 ICP 中至关重要。', en: 'This distinction is crucial in ICP: points in a point cloud are position vectors, while the difference between two corresponding points is a direction vector that tells us how to move to align the source with the target.' },

  { type: 'heading', level: 3, zh: '向量加法', en: 'Vector Addition — Head-to-Tail Rule' },

  { type: 'paragraph', zh: '两个向量相加，对应分量相加即可。', en: 'The geometric meaning of adding two vectors is: place the tail of the second vector at the head of the first vector, and the sum is the vector from the tail of the first to the head of the second. Algebraically, we simply add corresponding components: (a₁, a₂, a₃) + (b₁, b₂, b₃) = (a₁+b₁, a₂+b₂, a₃+b₃). In ICP, vector addition manifests as translation: point p plus translation vector t gives the new position p\' = p + t.' },

  { type: 'heading', level: 3, zh: '向量减法', en: 'Vector Subtraction — Getting from A to B' },

  { type: 'paragraph', zh: '向量减法 v = q - p 给出了从点 p 指向点 q 的方向向量。', en: 'Vector subtraction v = q - p gives the direction vector from point p to point q. This is one of the most frequently used operations in ICP: after finding a correspondence between point p in cloud A and point q in cloud B, the vector q - p tells us the magnitude and direction of the current registration error. The sum of all error vectors across correspondences is what ICP aims to minimize.' },

  { type: 'heading', level: 3, zh: '点积', en: 'Dot Product — Measuring Alignment' },

  { type: 'paragraph', zh: '点积是对应分量乘积之和，几何意义是 a · b = |a||b|cos(θ)。', en: 'The dot product (also called inner product) of two vectors is a scalar defined as the sum of the products of corresponding components: a · b = a₁b₁ + a₂b₂ + a₃b₃. The geometric interpretation is more intuitive: a · b = |a||b|cos(θ), where θ is the angle between the two vectors. When two vectors point in the same direction (θ = 0°), the dot product reaches its maximum |a||b|; when they are perpendicular (θ = 90°), the dot product is zero; when they point in opposite directions (θ = 180°), the dot product is negative.' },

  { type: 'formula', latex: '\\mathbf{a} \\cdot \\mathbf{b} = |\\mathbf{a}| |\\mathbf{b}| \\cos\\theta = a_1b_1 + a_2b_2 + a_3b_3' },

  { type: 'paragraph', zh: '点积回答"两个向量有多倾向于指向同一个方向？"', en: '"How much do two vectors point in the same direction?" — that is the question the dot product answers. In ICP, the dot product is used to evaluate the consistency of normal vectors: if the dot product of the normals of two corresponding points is close to 1, the surface orientations agree, indicating a good correspondence; if close to -1, the surfaces face opposite directions, suggesting a potentially false correspondence.' },

  { type: 'definition', term: '点积 (Dot Product)', enTerm: 'Dot Product', zh: '两个向量对应分量乘积之和，衡量两个向量的对齐程度。', en: 'The sum of the products of corresponding components of two vectors. Geometrically, it measures how well two vectors are aligned, equal to the product of their lengths times the cosine of the angle between them.' },

  { type: 'heading', level: 3, zh: '叉积', en: 'Cross Product — Perpendicular Vectors and Parallelogram Area' },

  { type: 'paragraph', zh: '叉积 a × b 是一个垂直于 a 和 b 所在平面的向量。', en: 'The cross product a × b is a vector perpendicular to the plane containing a and b. Its magnitude equals the area of the parallelogram spanned by a and b: |a × b| = |a||b|sin(θ). The direction follows the right-hand rule: curl the fingers of your right hand from a toward b, and your thumb points in the direction of a × b.' },

  { type: 'formula', latex: '\\mathbf{a} \\times \\mathbf{b} = \\begin{vmatrix} \\mathbf{i} & \\mathbf{j} & \\mathbf{k} \\\\ a_1 & a_2 & a_3 \\\\ b_1 & b_2 & b_3 \\end{vmatrix} = (a_2b_3 - a_3b_2,\\; a_3b_1 - a_1b_3,\\; a_1b_2 - a_2b_1)' },

  { type: 'paragraph', zh: '叉积在三维几何中有着广泛的应用。', en: 'The cross product has broad applications in 3D geometry: computing plane normals, determining the orientation of three points (clockwise or counterclockwise), calculating rotation axes, and more. In ICP, the cross product appears in the derivation of rotation matrices — the column vectors of a rotation matrix form an orthonormal basis, and their cross product relationships determine the handedness of the rotation.' },

  { type: 'definition', term: '叉积 (Cross Product)', enTerm: 'Cross Product', zh: '两个三维向量的二元运算，结果是一个垂直于两个输入向量的向量。', en: 'A binary operation on two 3D vectors that produces a vector perpendicular to both inputs. Its magnitude equals the area of the parallelogram spanned by the input vectors.' },

  { type: 'heading', level: 2, id: 'sec-刚体变换', zh: '刚体变换', en: 'Rigid Transformations' },

  { type: 'paragraph', zh: '刚体变换保持物体的形状不变。', en: 'A rigid transformation is a special kind of transformation in 3D space that "preserves the shape of an object" — meaning the distance between any two points remains unchanged after the transformation, and handedness (left-right relationships) is preserved. Think of a rigid transformation as picking up an object and moving it through space: the object is not stretched, twisted, or flipped.' },

  { type: 'paragraph', zh: '刚体变换由旋转和平移两部分组成。', en: 'A rigid transformation consists of two components:' },

  { type: 'list', items: [
    { zh: '旋转：物体绕某个轴旋转一定角度', en: 'Rotation: the object spins around some axis by a certain angle. Rotation keeps the origin fixed.' },
    { zh: '平移：物体沿某个方向移动一定距离', en: 'Translation: the object moves along some direction by a certain distance. Translation preserves orientation.' },
  ] },

  { type: 'paragraph', zh: '数学公式：', en: 'A rigid transformation can be expressed concisely by the formula:' },

  { type: 'formula', latex: 'T(\\mathbf{p}) = R\\mathbf{p} + \\mathbf{t}' },

  { type: 'paragraph', zh: 'R 是旋转矩阵，t 是平移向量。先旋转，再平移。', en: 'where R is a 3×3 rotation matrix and t is a 3D translation vector. When applying the transformation to point p, we first rotate (Rp), then translate (+t). Rotating after translating generally gives a different result (except in special cases), so the order matters.' },

  { type: 'paragraph', zh: 'ICP 寻找刚体变换来对齐两片看似不同位置的点云。', en: 'Why does ICP look for a rigid transformation? Because in real-world scenarios, when the same object is scanned from different positions, the difference between the two resulting point clouds is precisely a rigid transformation — the object itself has not deformed; only the camera (or the object) has moved. Finding this transformation is what it means to "align" the two point clouds.' },

  { type: 'callout', style: 'bordered', title: '刚体变换的性质', enTitle: 'Properties of Rigid Transformations', zh: '刚体变换的核心性质是保距性。', en: 'The key property of a rigid transformation is distance preservation: for any two points p and q, the transformed distance |T(p) - T(q)| = |p - q|. In addition, rigid transformations preserve angles (conformality) and handedness (no mirror reflections). Transformations satisfying these properties are also called isometries.' },

  { type: 'heading', level: 2, id: 'sec-旋转矩阵', zh: '旋转矩阵', en: 'Rotation Matrices' },

  { type: 'paragraph', zh: '旋转矩阵是一个 3×3 的方阵，每一列代表旋转后的坐标轴方向。', en: 'A rotation matrix is a 3×3 square matrix. Multiplying it by a point\'s coordinate vector gives the new coordinates of that point after rotation around the origin. Each column of the rotation matrix R represents the coordinates of the rotated X, Y, and Z axis unit vectors in the original coordinate system.' },

  { type: 'formula', latex: 'R = \\begin{bmatrix} r_{11} & r_{12} & r_{13} \\\\ r_{21} & r_{22} & r_{23} \\\\ r_{31} & r_{32} & r_{33} \\end{bmatrix}' },

  { type: 'paragraph', zh: '旋转矩阵具有两个关键性质。', en: 'Rotation matrices have two key properties that serve as the criteria for determining whether a matrix is a valid rotation matrix:' },

  { type: 'heading', level: 3, zh: '正交性', en: 'Orthogonality: RᵀR = I' },

  { type: 'paragraph', zh: '列向量是单位向量且两两正交，因此 Rᵀ = R⁻¹，RᵀR = I。', en: 'The column vectors of a rotation matrix are unit vectors and mutually orthogonal. This means the transpose of R equals its inverse: Rᵀ = R⁻¹. Hence RᵀR = I, where I is the 3×3 identity matrix. This property is extremely useful because matrix inversion is numerically unstable, while transposition is trivial. Geometrically, orthogonality ensures that rotation does not change vector lengths — precisely the "distance preservation" requirement of rigid transformations.' },

  { type: 'formula', latex: 'R^T R = I \\quad \\text{即} \\quad \\begin{bmatrix} \\mathbf{r}_1^T \\\\ \\mathbf{r}_2^T \\\\ \\mathbf{r}_3^T \\end{bmatrix} \\begin{bmatrix} \\mathbf{r}_1 & \\mathbf{r}_2 & \\mathbf{r}_3 \\end{bmatrix} = I' },

  { type: 'heading', level: 3, zh: '行列式为 1', en: 'Determinant 1: det(R) = 1' },

  { type: 'paragraph', zh: 'det(R) = 1 确保旋转保持手性，不产生镜像反射。', en: 'The determinant of a rotation matrix equals 1. This condition ensures that rotation preserves handedness — that is, it does not produce mirror reflections. If an orthogonal matrix has determinant -1, it is a reflection matrix (containing a mirror operation), not a valid rotation. ICP requires the transformation to be a pure rotation plus translation, without reflection, because objects in the real world do not move via reflection.' },

  { type: 'callout', style: 'warning', title: 'ICP 的旋转矩阵约束', enTitle: 'Rotation Matrix Constraints in ICP', zh: '在 ICP 的求解过程中，我们得到的矩阵必须同时满足 RᵀR = I 和 det(R) = 1。', en: 'In the ICP solution process, the matrix we obtain must satisfy both RᵀR = I and det(R) = 1. When using SVD decomposition to find the optimal rotation (the classic Arun method), the resulting matrix automatically satisfies these conditions. When using quaternions to represent rotation, the unit quaternion constraint ||q|| = 1 is equivalent to det(R) = 1.' },

  { type: 'heading', level: 2, id: 'sec-平移-向量加法', zh: '平移：向量加法', en: 'Translation: Vector Addition' },

  { type: 'paragraph', zh: '平移是每个点沿同一方向移动相同距离。', en: 'Translation is the simplest spatial transformation: it moves every point by the same distance in the same direction. In the ICP formula, the translation vector t represents the displacement applied after rotation. The complete rigid transformation written together is:' },

  { type: 'formula', latex: 'T(\\mathbf{p}) = R\\mathbf{p} + \\mathbf{t} = \\begin{bmatrix} r_{11} & r_{12} & r_{13} \\\\ r_{21} & r_{22} & r_{23} \\\\ r_{31} & r_{32} & r_{33} \\end{bmatrix} \\begin{bmatrix} p_x \\\\ p_y \\\\ p_z \\end{bmatrix} + \\begin{bmatrix} t_x \\\\ t_y \\\\ t_z \\end{bmatrix}' },

  { type: 'paragraph', zh: '在 ICP 中，旋转和平移的求解是耦合的。', en: 'In ICP, the solution for rotation and translation is coupled: the optimal rotation R depends on the centered point clouds, while the optimal translation t can be computed directly from the difference of the centroids minus the rotational contribution. This decoupling strategy is key to ICP\'s computational efficiency.' },

  { type: 'space' },

  { type: 'heading', level: 2, id: 'sec-交互式三维可视化', zh: '交互式三维可视化', en: 'Interactive 3D Visualization' },

  { type: 'paragraph', zh: '下面的 3D 场景展示了一个球体点云。', en: 'The 3D scene below shows a spherical point cloud. You can drag to rotate the view and scroll to zoom. The sliders in the control panel adjust the rotation angles around the X, Y, and Z axes, giving you an intuitive feel for how the rotation matrix affects the point cloud\'s orientation. The information panel on the right displays the current rotation matrix values.' },

  { type: 'heading', level: 2, id: 'sec-练习', zh: '练习', en: 'Exercises' },

  { type: 'exercise', id: 'ch1-ex1', question: '给定向量 a = (1, 2, 3) 和 b = (4, -1, 0)，计算：(1) a · b；(2) a × b；(3) a 和 b 之间的夹角 θ。', enQuestion: 'Given vectors a = (1, 2, 3) and b = (4, -1, 0), compute: (1) a · b; (2) a × b; (3) the angle θ between a and b.', hint: '点积是对应分量相乘后相加。叉积用行列式公式计算。', enHint: 'The dot product is the sum of component-wise products. The cross product uses the determinant formula.', answer: '(1) a·b = 2。(2) a×b = (3, 12, -9)。(3) θ ≈ 82.5°。', enAnswer: '(1) a·b = 2. (2) a×b = (3, 12, -9). (3) θ ≈ 82.5°.' },

  { type: 'exercise', id: 'ch1-ex2', question: '以下矩阵中哪些是合法的旋转矩阵？(a) R₁ = [[1,0,0],[0,1,0],[0,0,1]] (b) R₂ = [[0,-1,0],[1,0,0],[0,0,1]] (c) R₃ = [[1,0,0],[0,1,0],[0,0,-1]] (d) R₄ = [[cos30°,-sin30°,0],[sin30°,cos30°,0],[0,0,1]]', enQuestion: 'Which of the following matrices are valid rotation matrices? (a) R₁ = [[1,0,0],[0,1,0],[0,0,1]] (b) R₂ = [[0,-1,0],[1,0,0],[0,0,1]] (c) R₃ = [[1,0,0],[0,1,0],[0,0,-1]] (d) R₄ = [[cos30°,-sin30°,0],[sin30°,cos30°,0],[0,0,1]]', hint: '检查两个条件：正交性和行列式为 1。', enHint: 'Check two conditions: orthogonality and determinant = 1.', answer: '(a) 合法。(b) 合法。(c) 不合法，det = -1。(d) 合法。', enAnswer: '(a) Valid. (b) Valid. (c) Invalid, det = -1. (d) Valid.' },

  { type: 'canvas', id: 'ch1-visualizer', height: '480px' },

  { type: 'paragraph', zh: '试着调节不同的角度组合。', en: 'Try different angle combinations: rotate around a single axis to observe the change in orientation, then combine multiple axes to see the effect of compound rotation. Observe whether the distance between any two points in the rotated cloud changes — you will find that distances remain constant, which is precisely the distance-preserving property of rigid transformations.' },

  { type: 'space' },
];

export const html = `
<div lang="zh" class="lang-content">${buildContent(zhBlocks, 'zh')}
<div class="control-panel">
  <div class="control-row">
    <label>θ (极角):</label>
    <input type="range" id="v-theta" min="0" max="180" value="45">
    <span id="v-theta-display">45°</span>
  </div>
  <div class="control-row">
    <label>φ (方位角):</label>
    <input type="range" id="v-phi" min="0" max="360" value="30">
    <span id="v-phi-display">30°</span>
  </div>
  <div class="control-row">
    <label>|b| (长度):</label>
    <input type="range" id="v-mag" min="0.5" max="3.0" value="2.0" step="0.1">
    <span id="v-mag-display">2.0</span>
  </div>
  <div class="info-panel">
    <div><span class="info-label">a·b = </span><strong id="v-dot">—</strong></div>
    <div><span class="info-label">a×b = </span><strong id="v-cross">—</strong></div>
    <div><span class="info-label">|a| = </span><strong id="v-lena">—</strong></div>
    <div><span class="info-label">|b| = </span><strong id="v-lenb">—</strong></div>
    <div><span class="info-label">cos(θ) = </span><strong id="v-cos">—</strong></div>
    <div><span class="info-label">θ = </span><strong id="v-angle">—</strong></div>
  </div>
</div>
</div>
<div lang="en" class="lang-content" style="display:none">${buildContent(enBlocks, 'en')}
<div class="control-panel">
  <div class="control-row">
    <label>θ (polar):</label>
    <input type="range" id="v-theta" min="0" max="180" value="45">
    <span id="v-theta-display">45°</span>
  </div>
  <div class="control-row">
    <label>φ (azim):</label>
    <input type="range" id="v-phi" min="0" max="360" value="30">
    <span id="v-phi-display">30°</span>
  </div>
  <div class="control-row">
    <label>|b|:</label>
    <input type="range" id="v-mag" min="0.5" max="3.0" value="2.0" step="0.1">
    <span id="v-mag-display">2.0</span>
  </div>
  <div class="info-panel">
    <div><span class="info-label">a·b = </span><strong id="v-dot">—</strong></div>
    <div><span class="info-label">a×b = </span><strong id="v-cross">—</strong></div>
    <div><span class="info-label">|a| = </span><strong id="v-lena">—</strong></div>
    <div><span class="info-label">|b| = </span><strong id="v-lenb">—</strong></div>
    <div><span class="info-label">cos(θ) = </span><strong id="v-cos">—</strong></div>
    <div><span class="info-label">θ = </span><strong id="v-angle">—</strong></div>
  </div>
</div>
</div>
`;

let ch1Viz = null;

export function init() {
  if (ch1Viz) { ch1Viz.dispose(); ch1Viz = null; }

  import('../viz/scene.js').then(({ IcpVisualizer }) => {
    ch1Viz = new IcpVisualizer('ch1-visualizer');
    ch1Viz.resetView();

    const fixed = [2, 0, 0];

    function updateVectors() {
      const theta = parseFloat(document.getElementById('v-theta').value) * Math.PI / 180;
      const phi = parseFloat(document.getElementById('v-phi').value) * Math.PI / 180;
      const mag = parseFloat(document.getElementById('v-mag').value);

      // Update display values
      document.getElementById('v-theta-display').textContent = document.getElementById('v-theta').value + '°';
      document.getElementById('v-phi-display').textContent = document.getElementById('v-phi').value + '°';
      document.getElementById('v-mag-display').textContent = parseFloat(document.getElementById('v-mag').value).toFixed(1);

      const b = [mag * Math.sin(theta) * Math.cos(phi),
                 mag * Math.sin(theta) * Math.sin(phi),
                 mag * Math.cos(theta)];

      const dot = fixed[0]*b[0] + fixed[1]*b[1] + fixed[2]*b[2];
      const lenA = Math.sqrt(fixed[0]**2 + fixed[1]**2 + fixed[2]**2);
      const lenB = Math.sqrt(b[0]**2 + b[1]**2 + b[2]**2);
      const cosAngle = dot / (lenA * lenB);
      const clampedCos = Math.max(-1, Math.min(1, cosAngle));
      const angleDeg = (Math.acos(clampedCos) * 180 / Math.PI).toFixed(1);

      // Cross product
      const cross = [fixed[1]*b[2] - fixed[2]*b[1],
                     fixed[2]*b[0] - fixed[0]*b[2],
                     fixed[0]*b[1] - fixed[1]*b[0]];

      ch1Viz.clearAll();

      // Vectors
      ch1Viz.addArrow([0,0,0], fixed, 0xFF6B6B);
      ch1Viz.addArrow([0,0,0], b, 0x4488ff);
      ch1Viz.addArrow([0,0,0], cross, 0x00ff88);

      // Labels
      ch1Viz.addLabel('a', [fixed[0]*0.6, fixed[1]*0.6+0.2, fixed[2]*0.6], '#FF6B6B');
      ch1Viz.addLabel('b', [b[0]*0.6, b[1]*0.6+0.2, b[2]*0.6], '#4488ff');
      ch1Viz.addLabel('a×b', [cross[0]*0.6+0.2, cross[1]*0.6, cross[2]*0.6], '#00ff88');

      // Angle arc using SLERP
      const arcRadius = 0.5;
      if (Math.abs(clampedCos) < 0.9999) {
        const angleRad = Math.acos(clampedCos);
        const steps = 20;
        const aDir = [1, 0, 0];
        const bDir = [b[0]/lenB, b[1]/lenB, b[2]/lenB];
        const sinA = Math.sin(angleRad);
        for (let t = 0; t < steps; t++) {
          const frac = t / steps;
          const aFrac = (1 - frac) * angleRad;
          const bFrac = frac * angleRad;
          const p = [
            arcRadius * (aDir[0] * Math.sin(aFrac) / sinA + bDir[0] * Math.sin(bFrac) / sinA),
            arcRadius * (aDir[1] * Math.sin(aFrac) / sinA + bDir[1] * Math.sin(bFrac) / sinA),
            arcRadius * (aDir[2] * Math.sin(aFrac) / sinA + bDir[2] * Math.sin(bFrac) / sinA)
          ];
          const nextFrac = (t + 1) / steps;
          const aFracNext = (1 - nextFrac) * angleRad;
          const bFracNext = nextFrac * angleRad;
          const q = [
            arcRadius * (aDir[0] * Math.sin(aFracNext) / sinA + bDir[0] * Math.sin(bFracNext) / sinA),
            arcRadius * (aDir[1] * Math.sin(aFracNext) / sinA + bDir[1] * Math.sin(bFracNext) / sinA),
            arcRadius * (aDir[2] * Math.sin(aFracNext) / sinA + bDir[2] * Math.sin(bFracNext) / sinA)
          ];
          ch1Viz.addLine(p, q, 0xffaa00);
        }
      }

      // Info display
      document.getElementById('v-dot').textContent = dot.toFixed(3);
      document.getElementById('v-cross').textContent = `(${cross.map(c => c.toFixed(2)).join(', ')})`;
      document.getElementById('v-angle').textContent = angleDeg + '°';
      document.getElementById('v-lena').textContent = lenA.toFixed(3);
      document.getElementById('v-lenb').textContent = lenB.toFixed(3);
      document.getElementById('v-cos').textContent = clampedCos.toFixed(4);
    }

    // Wire up sliders
    ['v-theta', 'v-phi', 'v-mag'].forEach(id => {
      document.getElementById(id).addEventListener('input', updateVectors);
    });
    updateVectors();
  });
}
