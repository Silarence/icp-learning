import { buildContent } from '../renderer.js';

const zhBlocks = [
  { type: 'chapter-header', number: '第零章', enNumber: 'Chapter 0', title: '什么是点云？', enTitle: 'What is a Point Cloud?', subtitle: '从零开始认识三维点云——ICP 算法的起点', enSubtitle: 'Understanding 3D point clouds from scratch — the starting point of ICP' },



  { type: 'paragraph', zh: '在深入学习 ICP 算法之前，我们首先需要回答一个最基础的问题：什么是点云？点云不仅是 ICP 算法的操作对象，也是整个三维计算机视觉领域的核心数据形式之一。本章将从零开始，带你建立对点云的全面认识。', en: 'Before diving into the ICP algorithm, we need to answer the most fundamental question: what is a point cloud? Point clouds are not only the data that ICP operates on, but also one of the core data representations in the entire field of 3D computer vision. This chapter starts from absolute zero and builds a comprehensive understanding of point clouds.' },

  { type: 'toc', items: [
    { id: 'ch0-intro', zh: '从一条线到一片云', en: 'From Lines to Clouds' },
    { id: 'ch0-capture', zh: '点云是如何采集的？', en: 'How Are Point Clouds Captured?' },
    { id: 'ch0-props', zh: '点云的关键性质', en: 'Key Properties of Point Clouds' },
    { id: 'ch0-why', zh: '为什么这很重要？', en: 'Why Does This Matter?' },
    { id: 'sec-交互式可视化', zh: '交互式可视化', en: 'Interactive Visualization' },
  ] },

  { type: 'heading', level: 2, id: 'ch0-intro', zh: '从一条线到一片云', en: 'From Lines to Clouds' },

  { type: 'paragraph', zh: '想象一下，你拿着一根细长的探针，闭着眼睛去戳一个雕塑。每戳一下，你在纸上记录下探针尖端触碰到的精确位置。如果重复这个过程几百次、几千次、甚至几百万次，你就会得到一组密密麻麻的三维点——每个点都代表着雕塑表面上的一个位置。这些点的集合，就是一个点云。', en: 'Imagine closing your eyes and poking a sculpture with a thin probe. Each time you poke, you record the exact 3D position where the probe tip touches the surface. If you repeat this process hundreds, thousands, or even millions of times, you end up with a dense collection of three-dimensional points — each one representing a single location on the sculpture\'s surface. That collection of points is called a point cloud.' },

  { type: 'paragraph', zh: '更正式地说，点云是一组在三维空间中表达物体表面或场景形状的数据点。每个点由 (x, y, z) 坐标定义，有时还携带额外的属性信息，如颜色 (R, G, B)、反射强度 (intensity) 或表面法向量 (normal)。与三维网格 (mesh) 模型不同，点云没有顶点之间的连接关系——它只是一群"漂浮"在空间中的点，就像夜空中的繁星。', en: 'More formally, a point cloud is a set of data points that represent the surface shape of an object or scene in three-dimensional space. Each point is defined by its (x, y, z) coordinates, and may carry additional attributes such as color (R, G, B), reflectance intensity, or surface normals. Unlike 3D mesh models, a point cloud has no connectivity information between vertices — it is simply a collection of points "floating" in space, like stars in the night sky.' },

  { type: 'definition', term: '点云 (Point Cloud)', enTerm: 'Point Cloud', zh: '一组在三维坐标系中表达物体表面或场景形状的数据点集合。每个点包含空间坐标信息，可选地包含颜色、强度、法向量等属性。', en: 'A set of data points in a 3D coordinate system that represents the surface shape of an object or scene. Each point contains spatial coordinates and may optionally include attributes such as color, intensity, or normals.' },

  { type: 'heading', level: 2, id: 'ch0-capture', zh: '点云是如何采集的？', en: 'How Are Point Clouds Captured?' },

  { type: 'paragraph', zh: '点云可以通过多种技术获取，每种技术都有其独特的原理、优势和局限性。了解这些方法有助于我们理解不同点云数据的特性。', en: 'Point clouds can be acquired through various technologies, each with its own principles, strengths, and limitations. Understanding these methods helps us appreciate the characteristics of different point cloud data.' },

  { type: 'heading', level: 3, zh: 'LiDAR — 光探测与测距', en: 'LiDAR — Light Detection and Ranging' },

  { type: 'paragraph', zh: 'LiDAR 是目前最常用的点云采集技术之一。它的工作原理很简单：发射一束激光脉冲，测量它从发射到碰到物体并返回所花费的时间。由于光速是已知的，时间乘以光速再除以二，就得到了距离。', en: 'LiDAR is one of the most widely used technologies for capturing point clouds. Its working principle is elegant: a laser pulse is emitted, and the sensor measures the time it takes for the pulse to travel to an object and bounce back. Since the speed of light is known, multiplying the time by the speed of light and dividing by two yields the distance.' },

  { type: 'paragraph', zh: '常见的 LiDAR 系统有两种：机械旋转式和固态式。机械旋转式 LiDAR（如自动驾驶汽车顶部的 Velodyne 传感器）通过高速旋转激光阵列，每秒可采集数十万到上百万个点，生成周围 360 度的高精度三维地图。固态 LiDAR 则通过电子扫描控制激光的方向，体积更小、成本更低。航空 LiDAR（搭载在飞机或无人机上）被广泛用于地形测绘、森林资源调查和考古研究。', en: 'There are two common types of LiDAR systems: mechanical rotating and solid-state. Mechanical rotating LiDAR (like the Velodyne sensors on autonomous cars) spins an array of lasers at high speed, capturing hundreds of thousands to millions of points per second, generating a 360-degree high-precision 3D map of the surroundings. Solid-state LiDAR uses electronic scanning to steer the laser beam, offering a smaller form factor and lower cost. Aerial LiDAR (mounted on aircraft or drones) is widely used for terrain mapping, forestry surveys, and archaeological research.' },

  { type: 'heading', level: 3, zh: '摄影测量 — 从照片中重建三维', en: 'Photogrammetry — 3D from Photographs' },

  { type: 'paragraph', zh: '摄影测量的原理和人眼立体视觉类似：从多个不同角度拍摄同一物体的照片，然后通过三角测量计算每个像素对应点的三维位置。具体来说，如果一个三维点出现在两张（或更多）照片中，且我们知道相机的位置和姿态，就可以通过光线交汇来确定该点的空间坐标。', en: 'Photogrammetry works similarly to human stereoscopic vision: it takes multiple photographs of the same object from different angles and then uses triangulation to compute the 3D position of each point. Specifically, if a 3D point appears in two or more photographs, and we know the camera positions and orientations, we can determine the point\'s spatial coordinates by intersecting the lines of sight.' },

  { type: 'paragraph', zh: '这是最经济的点云生成方法之一——只需要一台相机和合适的软件。近年来的 NeRF（神经辐射场）和 3D Gaussian Splatting 等技术更是将基于图像的三维重建推向了新的高度。摄影测量在文化遗产保护中发挥着重要作用，许多历史遗迹和文物都通过这种方法被数字化保存。', en: 'This is one of the most cost-effective point cloud generation methods — all you need is a camera and appropriate software. Recent advances like NeRF (Neural Radiance Fields) and 3D Gaussian Splatting have pushed image-based 3D reconstruction to new heights. Photogrammetry plays a vital role in cultural heritage preservation, where countless historical sites and artifacts have been digitally documented through this technique.' },

  { type: 'heading', level: 3, zh: '结构光 — 投影图案测量深度', en: 'Structured Light — Projecting Patterns for Depth' },

  { type: 'paragraph', zh: '结构光技术通过向物体表面投射已知的光学图案（通常是红外光栅或条纹），然后用相机观察图案在物体表面产生的变形。图案的扭曲程度包含了物体表面的三维信息——像山峰上的等高线一样，越复杂的变形对应着越复杂的三维形状。Microsoft Kinect、Intel RealSense 等消费级深度相机都使用这种方法。它的优点是成本低、速度快，适合实时应用，但精度受环境光照影响较大。', en: 'Structured light technology projects a known optical pattern (typically an infrared grid or stripes) onto an object\'s surface, then uses a camera to observe how the pattern deforms over the surface geometry. The degree of distortion encodes the three-dimensional shape — like contour lines on a topographic map, more complex deformations correspond to more complex 3D surfaces. Consumer depth cameras such as Microsoft Kinect and Intel RealSense use this technique. Its advantages are low cost and high speed, making it suitable for real-time applications, though its accuracy degrades under strong ambient light.' },

  { type: 'heading', level: 3, zh: '医学影像 — 从断层切片到三维模型', en: 'Medical Imaging — From Slices to 3D' },

  { type: 'paragraph', zh: '在医学领域，CT（计算机断层扫描）和 MRI（磁共振成像）通过获取人体内部的连续切片图像来构建三维结构。这些切片堆叠起来，经过分割和表面提取算法，就可以重建出器官或骨骼的三维点云模型。这项技术在手术规划、假体定制和医学研究中发挥着不可替代的作用。例如，医生可以从 CT 扫描重建出患者的骨骼点云，然后 3D 打印出精确的手术导板。', en: 'In the medical domain, CT (computed tomography) and MRI (magnetic resonance imaging) scanners acquire cross-sectional slice images of the human body. These slices are stacked, and through segmentation and surface extraction algorithms, they can reconstruct 3D point cloud models of organs or bones. This technique plays an irreplaceable role in surgical planning, prosthetic design, and medical research. For example, a surgeon can reconstruct a patient\'s bone structure from CT scans as a point cloud, then 3D-print precise surgical guides.' },

  { type: 'heading', level: 2, id: 'ch0-props', zh: '点云的关键性质', en: 'Key Properties of Point Clouds' },

  { type: 'paragraph', zh: '理解点云的性质对于有效地使用 ICP 等算法至关重要。以下是四个最重要的性质，它们直接影响着配准算法的表现。', en: 'Understanding the properties of point clouds is essential for effectively using algorithms like ICP. Here are the four most important properties that directly affect registration performance.' },

  { type: 'heading', level: 3, zh: '密度 (Density)', en: 'Density' },

  { type: 'paragraph', zh: '点云密度指的是单位面积或单位体积内点的数量。高密度的点云能更精细地表达物体表面的细节——比如硬币上的文字或雕塑的纹理——但需要更多的存储空间和计算资源。低密度点云更高效，但可能丢失重要的几何特征。在实际采集的数据中，密度几乎总是不均匀的：靠近传感器的区域密度高，远离的区域密度低；平坦区域的特征点少，曲率大的区域特征点多。这种不均匀性会给 ICP 的对应点搜索带来挑战。', en: 'Point cloud density refers to the number of points per unit area or volume. A high-density point cloud captures surface details more faithfully — like the text on a coin or the texture of a sculpture — but demands more storage and computation. A low-density point cloud is more efficient but may miss important geometric features. In real-world captured data, density is almost never uniform: regions closer to the sensor are denser, while distant areas are sparser; flat regions have fewer distinctive points, while areas with high curvature have more. This non-uniformity poses challenges for ICP\'s correspondence search.' },

  { type: 'heading', level: 3, zh: '噪声 (Noise)', en: 'Noise' },

  { type: 'paragraph', zh: '所有的测量设备都会引入一定程度的噪声——真实位置与测量值之间的随机偏差。你可以把噪声想象成用一支微微颤抖的笔在纸上画线：线条的走向是对的，但边缘有些毛糙。LiDAR 的噪声通常在毫米到厘米级别，而消费级深度相机的噪声可能更大。噪声会使点云表面看起来"粗糙"或"模糊"，直接影响 ICP 的配准精度。但好消息是，由于噪声通常是随机的，使用足够多的点可以通过统计方法（如最小二乘）来减小其影响——这正是 ICP 的核心思想之一。', en: 'All measurement devices introduce some level of noise — random deviations between the true position and the measured value. Think of noise as drawing a line with a slightly trembling hand: the overall trajectory is correct, but the edge is rough and fuzzy. LiDAR noise is typically on the order of millimeters to centimeters, while consumer depth cameras tend to have higher noise levels. Noise makes the point cloud surface appear "rough" or "fuzzy," directly affecting ICP registration accuracy. The good news is that because noise is typically random, using a sufficient number of points allows statistical methods (like least squares) to mitigate its effects — and this is one of the core ideas behind ICP.' },

  { type: 'heading', level: 3, zh: '离群点 (Outliers)', en: 'Outliers' },

  { type: 'paragraph', zh: '离群点是由于多路径反射、边缘效应、镜面反射或传感器错误而产生的远离真实表面的点。它们和噪声不同：噪声偏差通常较小且服从统计分布，而离群点往往是大幅度的错误。一个典型的例子是激光束打到玻璃窗上：大部分光穿透过去，少部分反射回来，传感器可能报告一个错误距离。离群点对 ICP 的影响可以很严重——单个离群点如果参与了对应点匹配，可能会把整个变换估计拉向错误的方向。因此，鲁棒的 ICP 实现通常会包含离群点过滤机制。', en: 'Outliers are erroneous points that lie far from the true surface, caused by multi-path reflections, edge effects, specular reflections, or sensor errors. They differ from noise: noise deviations are typically small and follow a statistical distribution, while outliers are large-magnitude errors. A classic example is a laser beam hitting a glass window: most light passes through, a small portion reflects back, and the sensor may report an incorrect distance. Outliers can severely impact ICP — a single outlier participating in correspondence matching can pull the entire transformation estimate in the wrong direction. For this reason, robust ICP implementations typically include outlier filtering mechanisms.' },

  { type: 'heading', level: 3, zh: '部分重叠 (Partial Overlap)', en: 'Partial Overlap' },

  { type: 'paragraph', zh: '在实际应用中，一次扫描通常只能覆盖物体的一部分——你不可能站在一个位置就扫描到雕像的背面。因此，多角度扫描会产生多个部分重叠的点云。部分重叠率（重叠区域点云占总点数的比例）是 ICP 能否成功的关键因素之一。当重叠率较低时（比如低于 30%），标准 ICP 很容易陷入局部最优或完全失败。这也是为什么 ICP 通常需要一个良好的初始对齐——无论是通过手动指定、特征匹配还是其他方法。', en: 'In practice, a single scan typically covers only part of an object — you cannot scan the back of a statue from a single viewpoint. Multiple scans from different angles produce point clouds that overlap only partially. The overlap ratio (the proportion of points in the overlapping region relative to the total) is a critical factor for ICP success. When the overlap ratio is low (say below 30%), standard ICP can easily fall into local optima or fail entirely. This is why ICP typically requires a good initial alignment — whether provided manually, through feature matching, or by other means.' },

  { type: 'heading', level: 2, id: 'ch0-why', zh: '为什么这很重要？', en: 'Why Does This Matter?' },

  { type: 'paragraph', zh: '你可能会问：为什么理解点云的这些性质对于学习 ICP 如此重要？答案很直接——因为这些性质直接决定了 ICP 在实际数据上的表现。', en: 'You might wonder: why is understanding point cloud properties so important for learning ICP? The answer is straightforward — because these properties directly determine how well ICP performs on real data.' },

  { type: 'paragraph', zh: '当点云密度不均匀时，简单的均匀采样策略可能导致在某些区域过度采样、在其他区域欠采样。当噪声水平较高时，你需要选择对噪声更鲁棒的误差度量（如 Point-to-Plane ICP）。当存在大量离群点时，标准的 ICP 可能收敛到完全错误的结果，需要使用稳健估计方法（如 RANSAC + ICP）。当面临部分重叠的点云时，ICP 的初始化变得至关重要——一个糟糕的初始猜测几乎必然导致失败。', en: 'When density is non-uniform, naive uniform sampling strategies may over-sample some regions and under-sample others. When noise levels are high, you need to select error metrics that are more robust to measurement uncertainty (such as Point-to-Plane ICP). When outliers are abundant, standard ICP can converge to completely wrong results, necessitating robust estimation methods (such as RANSAC + ICP). When dealing with partially overlapping clouds, initialization becomes absolutely critical — a poor initial guess almost guarantees failure.' },

  { type: 'paragraph', zh: '简而言之，理解点云的性质不是单纯的理论兴趣——它是你在实际应用中成功使用 ICP 的前提。在接下来的章节中，我们将深入 ICP 算法的每个细节，但请始终记住：一切从这里开始，从理解这些在空间中漂浮的点开始。', en: 'In short, understanding point cloud properties is not merely a theoretical exercise — it is a practical prerequisite for successfully using ICP in real-world applications. In the chapters ahead, we will dive deep into every detail of the ICP algorithm. But always remember: it all starts here, with understanding these points floating in space.' },

  { type: 'space' },

  { type: 'heading', level: 2, id: 'sec-交互式可视化', zh: '交互式可视化', en: 'Interactive Visualization' },

  { type: 'paragraph', zh: '下面的 3D 场景展示了一个兔子形状的点云。你可以用鼠标拖拽旋转视角，滚动缩放，从各个角度观察点云的结构。控制面板中的滑块可以调节噪声大小、点云密度和离群点数量，直观感受这些性质对点云外观的影响。', en: 'The 3D scene below shows a bunny-shaped point cloud. You can drag to rotate the view and scroll to zoom, inspecting the point cloud structure from every angle. The sliders in the control panel let you adjust noise level, point density, and outlier count, giving you an intuitive feel for how these properties affect the appearance of a point cloud.' },

  { type: 'canvas', id: 'ch0-visualizer', height: '480px' },

  { type: 'paragraph', zh: '试试调节不同的参数组合：增加噪声观察表面如何变"粗糙"，降低密度观察细节如何丢失，添加离群点观察异常点的出现。这些效果在实际的传感器数据中都会出现，理解它们将帮助你在后续章节中更好地掌握 ICP 算法的设计和调优。', en: 'Try different parameter combinations: increase noise to see the surface become "rough," reduce density to observe detail loss, and add outliers to see spurious points appear. These effects all occur in real sensor data, and understanding them will help you better grasp the design and tuning of the ICP algorithm in later chapters.' },
];

const enBlocks = [
  { type: 'chapter-header', number: 'Chapter 0', enNumber: 'Chapter 0', title: 'What is a Point Cloud?', enTitle: 'What is a Point Cloud?', subtitle: 'Understanding 3D point clouds from scratch — the starting point of ICP', enSubtitle: 'Understanding 3D point clouds from scratch — the starting point of ICP' },


  { type: 'toc', items: [
    { id: 'sec-从一条线到一片云', zh: '从一条线到一片云', en: '从一条线到一片云' },

  { type: 'toc', items: [
    { id: 'sec-从一条线到一片云', zh: '从一条线到一片云', en: 'From Lines to Clouds' },
    { id: 'ch0-capture', zh: '点云是如何采集的？', en: 'How Are Point Clouds Captured?' },
    { id: 'ch0-props', zh: '点云的关键性质', en: 'Key Properties of Point Clouds' },
    { id: 'ch0-why', zh: '为什么这很重要？', en: 'Why Does This Matter?' },
    { id: 'sec-交互式可视化', zh: '交互式可视化', en: 'Interactive Visualization' },
  ] },
    { id: 'ch0-capture', zh: '点云是如何采集的？', en: '点云是如何采集的？' },
    { id: 'ch0-props', zh: '点云的关键性质', en: '点云的关键性质' },
    { id: 'ch0-why', zh: '为什么这很重要？', en: '为什么这很重要？' },
    { id: 'sec-交互式可视化', zh: '交互式可视化', en: '交互式可视化' },
  ] },

  { type: 'paragraph', zh: '在深入学习 ICP 算法之前...', en: 'Before diving into the ICP algorithm, we need to answer the most fundamental question: what is a point cloud? Point clouds are not only the data that ICP operates on, but also one of the core data representations in the entire field of 3D computer vision. This chapter starts from absolute zero and builds a comprehensive understanding of point clouds.' },

  { type: 'heading', level: 2, id: 'sec-从一条线到一片云', zh: '从一条线到一片云', en: 'From Lines to Clouds' },

  { type: 'paragraph', zh: '想象一下，你拿着一根细长的探针...', en: 'Imagine closing your eyes and poking a sculpture with a thin probe. Each time you poke, you record the exact 3D position where the probe tip touches the surface. If you repeat this process hundreds, thousands, or even millions of times, you end up with a dense collection of three-dimensional points — each one representing a single location on the sculpture\'s surface. That collection of points is called a point cloud.' },

  { type: 'paragraph', zh: '更正式地说，点云是一组在三维空间中...', en: 'More formally, a point cloud is a set of data points that represent the surface shape of an object or scene in three-dimensional space. Each point is defined by its (x, y, z) coordinates, and may carry additional attributes such as color (R, G, B), reflectance intensity, or surface normals. Unlike 3D mesh models, a point cloud has no connectivity information between vertices — it is simply a collection of points "floating" in space, like stars in the night sky.' },

  { type: 'definition', term: '点云 (Point Cloud)', enTerm: 'Point Cloud', zh: '一组在三维坐标系中表达物体表面或场景形状的数据点集合。', en: 'A set of data points in a 3D coordinate system that represents the surface shape of an object or scene. Each point contains spatial coordinates and may optionally include attributes such as color, intensity, or normals.' },

  { type: 'heading', level: 2, id: 'ch0-capture', zh: '点云是如何采集的？', en: 'How Are Point Clouds Captured?' },

  { type: 'paragraph', zh: '点云可以通过多种技术获取...', en: 'Point clouds can be acquired through various technologies, each with its own principles, strengths, and limitations. Understanding these methods helps us appreciate the characteristics of different point cloud data.' },

  { type: 'heading', level: 3, zh: 'LiDAR — 光探测与测距', en: 'LiDAR — Light Detection and Ranging' },

  { type: 'paragraph', zh: 'LiDAR 是目前最常用的点云采集技术之一...', en: 'LiDAR is one of the most widely used technologies for capturing point clouds. Its working principle is elegant: a laser pulse is emitted, and the sensor measures the time it takes for the pulse to travel to an object and bounce back. Since the speed of light is known, multiplying the time by the speed of light and dividing by two yields the distance.' },

  { type: 'paragraph', zh: '常见的 LiDAR 系统有两种...', en: 'There are two common types of LiDAR systems: mechanical rotating and solid-state. Mechanical rotating LiDAR (like the Velodyne sensors on autonomous cars) spins an array of lasers at high speed, capturing hundreds of thousands to millions of points per second, generating a 360-degree high-precision 3D map of the surroundings. Solid-state LiDAR uses electronic scanning to steer the laser beam, offering a smaller form factor and lower cost. Aerial LiDAR (mounted on aircraft or drones) is widely used for terrain mapping, forestry surveys, and archaeological research.' },

  { type: 'heading', level: 3, zh: '摄影测量 — 从照片中重建三维', en: 'Photogrammetry — 3D from Photographs' },

  { type: 'paragraph', zh: '摄影测量的原理和人眼立体视觉类似...', en: 'Photogrammetry works similarly to human stereoscopic vision: it takes multiple photographs of the same object from different angles and then uses triangulation to compute the 3D position of each point. Specifically, if a 3D point appears in two or more photographs, and we know the camera positions and orientations, we can determine the point\'s spatial coordinates by intersecting the lines of sight.' },

  { type: 'paragraph', zh: '这是最经济的点云生成方法之一...', en: 'This is one of the most cost-effective point cloud generation methods — all you need is a camera and appropriate software. Recent advances like NeRF (Neural Radiance Fields) and 3D Gaussian Splatting have pushed image-based 3D reconstruction to new heights. Photogrammetry plays a vital role in cultural heritage preservation, where countless historical sites and artifacts have been digitally documented through this technique.' },

  { type: 'heading', level: 3, zh: '结构光 — 投影图案测量深度', en: 'Structured Light — Projecting Patterns for Depth' },

  { type: 'paragraph', zh: '结构光技术通过向物体表面投射已知的光学图案...', en: 'Structured light technology projects a known optical pattern (typically an infrared grid or stripes) onto an object\'s surface, then uses a camera to observe how the pattern deforms over the surface geometry. The degree of distortion encodes the three-dimensional shape — like contour lines on a topographic map, more complex deformations correspond to more complex 3D surfaces. Consumer depth cameras such as Microsoft Kinect and Intel RealSense use this technique. Its advantages are low cost and high speed, making it suitable for real-time applications, though its accuracy degrades under strong ambient light.' },

  { type: 'heading', level: 3, zh: '医学影像 — 从断层切片到三维模型', en: 'Medical Imaging — From Slices to 3D' },

  { type: 'paragraph', zh: '在医学领域，CT 和 MRI 通过获取人体内部的连续切片图像来构建三维结构。', en: 'In the medical domain, CT (computed tomography) and MRI (magnetic resonance imaging) scanners acquire cross-sectional slice images of the human body. These slices are stacked, and through segmentation and surface extraction algorithms, they can reconstruct 3D point cloud models of organs or bones. This technique plays an irreplaceable role in surgical planning, prosthetic design, and medical research. For example, a surgeon can reconstruct a patient\'s bone structure from CT scans as a point cloud, then 3D-print precise surgical guides.' },

  { type: 'heading', level: 2, id: 'ch0-props', zh: '点云的关键性质', en: 'Key Properties of Point Clouds' },

  { type: 'paragraph', zh: '理解点云的性质对于有效地使用 ICP 等算法至关重要。', en: 'Understanding the properties of point clouds is essential for effectively using algorithms like ICP. Here are the four most important properties that directly affect registration performance.' },

  { type: 'heading', level: 3, zh: '密度 (Density)', en: 'Density' },

  { type: 'paragraph', zh: '点云密度指的是单位面积或单位体积内点的数量。', en: 'Point cloud density refers to the number of points per unit area or volume. A high-density point cloud captures surface details more faithfully — like the text on a coin or the texture of a sculpture — but demands more storage and computation. A low-density point cloud is more efficient but may miss important geometric features. In real-world captured data, density is almost never uniform: regions closer to the sensor are denser, while distant areas are sparser; flat regions have fewer distinctive points, while areas with high curvature have more. This non-uniformity poses challenges for ICP\'s correspondence search.' },

  { type: 'heading', level: 3, zh: '噪声 (Noise)', en: 'Noise' },

  { type: 'paragraph', zh: '所有的测量设备都会引入一定程度的噪声。', en: 'All measurement devices introduce some level of noise — random deviations between the true position and the measured value. Think of noise as drawing a line with a slightly trembling hand: the overall trajectory is correct, but the edge is rough and fuzzy. LiDAR noise is typically on the order of millimeters to centimeters, while consumer depth cameras tend to have higher noise levels. Noise makes the point cloud surface appear "rough" or "fuzzy," directly affecting ICP registration accuracy. The good news is that because noise is typically random, using a sufficient number of points allows statistical methods (like least squares) to mitigate its effects — and this is one of the core ideas behind ICP.' },

  { type: 'heading', level: 3, zh: '离群点 (Outliers)', en: 'Outliers' },

  { type: 'paragraph', zh: '离群点是远离真实表面的错误点。', en: 'Outliers are erroneous points that lie far from the true surface, caused by multi-path reflections, edge effects, specular reflections, or sensor errors. They differ from noise: noise deviations are typically small and follow a statistical distribution, while outliers are large-magnitude errors. A classic example is a laser beam hitting a glass window: most light passes through, a small portion reflects back, and the sensor may report an incorrect distance. Outliers can severely impact ICP — a single outlier participating in correspondence matching can pull the entire transformation estimate in the wrong direction. For this reason, robust ICP implementations typically include outlier filtering mechanisms.' },

  { type: 'heading', level: 3, zh: '部分重叠 (Partial Overlap)', en: 'Partial Overlap' },

  { type: 'paragraph', zh: '一次扫描只能覆盖物体的一部分。', en: 'In practice, a single scan typically covers only part of an object — you cannot scan the back of a statue from a single viewpoint. Multiple scans from different angles produce point clouds that overlap only partially. The overlap ratio (the proportion of points in the overlapping region relative to the total) is a critical factor for ICP success. When the overlap ratio is low (say below 30%), standard ICP can easily fall into local optima or fail entirely. This is why ICP typically requires a good initial alignment — whether provided manually, through feature matching, or by other means.' },

  { type: 'heading', level: 2, id: 'ch0-why', zh: '为什么这很重要？', en: 'Why Does This Matter?' },

  { type: 'paragraph', zh: '你可能会问：为什么理解点云的这些性质对于学习 ICP 如此重要？', en: 'You might wonder: why is understanding point cloud properties so important for learning ICP? The answer is straightforward — because these properties directly determine how well ICP performs on real data.' },

  { type: 'paragraph', zh: '当点云密度不均匀时，简单的均匀采样策略可能导致问题。', en: 'When density is non-uniform, naive uniform sampling strategies may over-sample some regions and under-sample others. When noise levels are high, you need to select error metrics that are more robust to measurement uncertainty (such as Point-to-Plane ICP). When outliers are abundant, standard ICP can converge to completely wrong results, necessitating robust estimation methods (such as RANSAC + ICP). When dealing with partially overlapping clouds, initialization becomes absolutely critical — a poor initial guess almost guarantees failure.' },

  { type: 'paragraph', zh: '简而言之，理解点云的性质是成功使用 ICP 的前提。', en: 'In short, understanding point cloud properties is not merely a theoretical exercise — it is a practical prerequisite for successfully using ICP in real-world applications. In the chapters ahead, we will dive deep into every detail of the ICP algorithm. But always remember: it all starts here, with understanding these points floating in space.' },

  { type: 'space' },

  { type: 'heading', level: 2, id: 'sec-交互式可视化', zh: '交互式可视化', en: 'Interactive Visualization' },

  { type: 'paragraph', zh: '下面的 3D 场景展示了一个兔子形状的点云。', en: 'The 3D scene below shows a bunny-shaped point cloud. You can drag to rotate the view and scroll to zoom, inspecting the point cloud structure from every angle. The sliders in the control panel let you adjust noise level, point density, and outlier count, giving you an intuitive feel for how these properties affect the appearance of a point cloud.' },

  { type: 'canvas', id: 'ch0-visualizer', height: '480px' },

  { type: 'paragraph', zh: '试试调节不同的参数组合...', en: 'Try different parameter combinations: increase noise to see the surface become "rough," reduce density to observe detail loss, and add outliers to see spurious points appear. These effects all occur in real sensor data, and understanding them will help you better grasp the design and tuning of the ICP algorithm in later chapters.' },
];

export const html = `
<div lang="zh" class="lang-content">${buildContent(zhBlocks, 'zh')}
<div class="control-panel">
  <div class="control-row">
    <label>噪声：</label>
    <input type="range" id="ch0-noise" min="0" max="50" value="0">
    <span id="ch0-noise-value">0.00</span>
  </div>
  <div class="control-row">
    <label>密度：</label>
    <input type="range" id="ch0-density" min="10" max="100" value="100">
    <span id="ch0-density-value">100%</span>
  </div>
  <div class="control-row">
    <label>离群点：</label>
    <input type="range" id="ch0-outliers" min="0" max="50" value="0">
    <span id="ch0-outliers-value">0</span>
  </div>
  <div class="control-row">
    <label>自动旋转：</label>
    <input type="checkbox" id="ch0-rotate" checked>
  </div>
</div>
</div>
<div lang="en" class="lang-content" style="display:none">${buildContent(enBlocks, 'en')}
<div class="control-panel">
  <div class="control-row">
    <label>Noise:</label>
    <input type="range" id="ch0-noise" min="0" max="50" value="0">
    <span id="ch0-noise-value">0.00</span>
  </div>
  <div class="control-row">
    <label>Density:</label>
    <input type="range" id="ch0-density" min="10" max="100" value="100">
    <span id="ch0-density-value">100%</span>
  </div>
  <div class="control-row">
    <label>Outliers:</label>
    <input type="range" id="ch0-outliers" min="0" max="50" value="0">
    <span id="ch0-outliers-value">0</span>
  </div>
  <div class="control-row">
    <label>Auto Rotate:</label>
    <input type="checkbox" id="ch0-rotate" checked>
  </div>
</div>
</div>
`;

let ch0Viz = null;
let ch0BasePoints = null;
let ch0AutoRotate = true;
let ch0RotateTimer = null;

export function init() {
  if (ch0Viz) ch0Viz.dispose();
  if (ch0RotateTimer) clearInterval(ch0RotateTimer);
  ch0Viz = null;
  ch0RotateTimer = null;

  import('../viz/scene.js').then(({ IcpVisualizer }) => {
    import('../data/models.js').then(({ generateBunny }) => {
      ch0Viz = new IcpVisualizer('ch0-visualizer');
      ch0BasePoints = generateBunny(600);

      function updateScene() {
        if (!ch0Viz || !ch0BasePoints) return;

        const noiseVal = parseFloat(document.getElementById('ch0-noise').value) / 100;
        const densityVal = parseFloat(document.getElementById('ch0-density').value) / 100;
        const outlierCount = parseInt(document.getElementById('ch0-outliers').value);

        document.getElementById('ch0-noise-value').textContent = noiseVal.toFixed(2);
        document.getElementById('ch0-density-value').textContent = Math.round(densityVal * 100) + '%';
        document.getElementById('ch0-outliers-value').textContent = outlierCount;

        // Apply density
        const count = Math.max(10, Math.floor(ch0BasePoints.length * densityVal));
        const sampled = ch0BasePoints.slice(0, count);

        // Apply noise
        const noisy = sampled.map(p => [
          p[0] + (Math.random() - 0.5) * noiseVal * 2,
          p[1] + (Math.random() - 0.5) * noiseVal * 2,
          p[2] + (Math.random() - 0.5) * noiseVal * 2,
        ]);

        // Apply outliers
        const withOutliers = [...noisy];
        for (let i = 0; i < outlierCount; i++) {
          withOutliers.push([
            (Math.random() - 0.5) * 4,
            (Math.random() - 0.5) * 4,
            (Math.random() - 0.5) * 4,
          ]);
        }

        ch0Viz.clearSource();
        ch0Viz.addSourcePoints(withOutliers, 0x6C5CE7, 0.06);
      }

      // Initial render
      updateScene();

      // Setup controls
      document.getElementById('ch0-noise').addEventListener('input', updateScene);
      document.getElementById('ch0-density').addEventListener('input', updateScene);
      document.getElementById('ch0-outliers').addEventListener('input', updateScene);

      const rotateCheckbox = document.getElementById('ch0-rotate');
      rotateCheckbox.addEventListener('change', function() {
        ch0AutoRotate = this.checked;
        if (ch0Viz) {
          ch0Viz.controls.autoRotate = ch0AutoRotate;
          ch0Viz.controls.autoRotateSpeed = 2.0;
        }
      });

      // Enable OrbitalControls auto-rotation
      ch0Viz.controls.autoRotate = true;
      ch0Viz.controls.autoRotateSpeed = 2.0;
    });
  });
}
