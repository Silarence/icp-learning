import { buildContent } from '../renderer.js';

const zhBlocks = [
  { type: 'chapter-header', number: '入门', enNumber: 'Start', title: 'ICP 算法：从零到掌握', enTitle: 'ICP Algorithm: Zero to Mastery', subtitle: '基于 Besl & McKay 1992 年经典论文的交互式教材', enSubtitle: 'An interactive textbook based on the classic paper by Besl & McKay (1992)' },

  { type: 'paragraph', zh: '欢迎！本教程将带你从零开始，一步步掌握迭代最近点（Iterative Closest Point, ICP）算法。ICP 是三维点云配准领域最经典的算法，广泛应用于三维扫描、自动驾驶、机器人导航和医疗影像等领域。无论你是学生、研究人员还是工程师，本教程都将帮助你深入理解 ICP 的原理与实现。', en: 'Welcome! This tutorial will take you from zero to mastery of the Iterative Closest Point (ICP) algorithm. ICP is the most classic algorithm for 3D point cloud registration, widely used in 3D scanning, autonomous driving, robotic navigation, and medical imaging. Whether you are a student, researcher, or engineer, this tutorial will help you deeply understand ICP\'s principles and implementation.' },

  { type: 'heading', level: 2, zh: '学习路径', en: 'Learning Path' },

  { type: 'paragraph', zh: '本教程分为三个部分，共 9 个章节。建议按顺序学习，每个章节都建立在之前内容的基础上。如果你对某个主题已经熟悉，也可以直接跳转到感兴趣的章节。', en: 'The tutorial is organized into three parts with 9 chapters. Study them in order — each builds on the previous. If you are already familiar with a topic, feel free to jump directly to the chapter that interests you.' },

  { type: 'table',
    headers: ['章节', '内容', '难度'],
    enHeaders: ['Chapter', 'Content', 'Level'],
    rows: [
      [{ zh: 'Ch0: 什么是点云', en: 'Ch0: Point Clouds' }, { zh: '点云的定义、采集和应用', en: 'Definition, acquisition, applications' }, { zh: '入门', en: 'Beginner' }],
      [{ zh: 'Ch1: 向量与变换', en: 'Ch1: Vectors & Transforms' }, { zh: '向量运算、刚体变换、坐标系', en: 'Vector ops, rigid transforms, coordinates' }, { zh: '入门', en: 'Beginner' }],
      [{ zh: 'Ch2: 旋转表示', en: 'Ch2: Rotations' }, { zh: '欧拉角、四元数、旋转矩阵、SVD', en: 'Euler angles, quaternions, matrices, SVD' }, { zh: '中等', en: 'Intermediate' }],
      [{ zh: 'Ch3: ICP 算法', en: 'Ch3: ICP Algorithm' }, { zh: '五步流程详解', en: 'Detailed 5-step process' }, { zh: '中等', en: 'Intermediate' }],
      [{ zh: 'Ch4: SVD 推导', en: 'Ch4: SVD Derivation' }, { zh: 'ICP 的数学推导', en: 'Mathematical derivation of ICP' }, { zh: '进阶', en: 'Advanced' }],
      [{ zh: 'Ch5: 收敛性', en: 'Ch5: Convergence' }, { zh: '收敛证明、收敛率、局部最优', en: 'Proof, rate, local minima' }, { zh: '进阶', en: 'Advanced' }],
      [{ zh: 'Ch6: 变体扩展', en: 'Ch6: Variants' }, { zh: 'Point-to-Plane 等变体', en: 'Point-to-Plane and more' }, { zh: '进阶', en: 'Advanced' }],
      [{ zh: 'Ch7: 交互实验室', en: 'Ch7: Lab' }, { zh: '引导式实验和自由探索', en: 'Guided experiments and free exploration' }, { zh: '中等', en: 'Intermediate' }],
      [{ zh: 'Ch8: 代码走读', en: 'Ch8: Code' }, { zh: '逐行讲解完整实现', en: 'Line-by-line implementation walkthrough' }, { zh: '中等', en: 'Intermediate' }],
    ] },

  { type: 'space' },

  { type: 'callout', style: 'info', title: '前置知识', enTitle: 'Prerequisites', zh: '需要基本的线性代数知识（向量、矩阵乘法）和三维空间想象能力。每章的"数学基础"部分会提供必要的复习，帮助你快速上手。', en: 'Basic linear algebra (vectors, matrix multiplication) and 3D spatial thinking are recommended. Each chapter provides necessary review in its math sections to help you get up to speed.' },

  { type: 'heading', level: 2, zh: '学习目标', en: 'Learning Objectives' },

  { type: 'bullet-list', items: [
    { zh: '理解三维点云配准的问题定义和应用场景', en: 'Understand the problem definition and application scenarios of 3D point cloud registration' },
    { zh: '掌握刚体变换的数学表示（旋转矩阵、四元数）', en: 'Master rigid transformation representations (rotation matrices, quaternions)' },
    { zh: '深入理解 ICP 算法的五步迭代流程', en: 'Deeply understand the 5-step ICP iteration pipeline' },
    { zh: '理解 SVD 和四元数法在 ICP 中的作用', en: 'Understand the roles of SVD and quaternion methods in ICP' },
    { zh: '掌握 ICP 的收敛性质及其局限性', en: 'Master the convergence properties and limitations of ICP' },
    { zh: '了解多种 ICP 变体及其适用场景', en: 'Learn about various ICP variants and their appropriate use cases' },
    { zh: '通过交互式 3D 可视化加深直观理解', en: 'Deepen intuition through interactive 3D visualizations' },
  ] },

  { type: 'space' },

  { type: 'heading', level: 2, zh: '交互演示', en: 'Interactive Demo' },

  { type: 'paragraph', zh: '下面是一个 ICP 算法的快速演示。拖拽滑块控制迭代次数，观察红色源点云如何逐步与蓝色目标点云对齐。绿色连线表示当前迭代中的最近点匹配关系。', en: 'Below is a quick ICP demo. Drag the slider to control the number of iterations and watch how the red source point cloud gradually aligns with the blue target point cloud. Green lines indicate the nearest-neighbor correspondences at the current iteration.' },

  { type: 'canvas', id: 'home-visualizer', height: '480px' },

  { type: 'paragraph', zh: '向右拖动滑块增加迭代次数，观察误差逐渐减小。点击"播放"按钮自动播放整个过程。你也可以用鼠标拖拽旋转视角，从任意角度观察对齐效果。', en: 'Drag the slider right to increase iterations and watch the error decrease. Click "Play" to animate the full process automatically. You can also drag to rotate the view and inspect the alignment from any angle.' },
];

const enBlocks = [
  { type: 'chapter-header', number: 'Start', enNumber: 'Start', title: 'ICP Algorithm: Zero to Mastery', enTitle: 'ICP Algorithm: Zero to Mastery', subtitle: 'An interactive textbook based on the classic paper by Besl & McKay (1992)', enSubtitle: 'An interactive textbook based on the classic paper by Besl & McKay (1992)' },

  { type: 'paragraph', zh: '欢迎！本教程将带你从零开始...', en: 'Welcome! This tutorial will take you from zero to mastery of the Iterative Closest Point (ICP) algorithm. ICP is the most classic algorithm for 3D point cloud registration, widely used in 3D scanning, autonomous driving, robotic navigation, and medical imaging. Whether you are a student, researcher, or engineer, this tutorial will help you deeply understand ICP\'s principles and implementation.' },

  { type: 'heading', level: 2, zh: '学习路径', en: 'Learning Path' },

  { type: 'paragraph', zh: '本教程分为三个部分...', en: 'The tutorial is organized into three parts with 9 chapters. Study them in order — each builds on the previous. If you are already familiar with a topic, feel free to jump directly to the chapter that interests you.' },

  { type: 'table',
    headers: ['章节', '内容', '难度'],
    enHeaders: ['Chapter', 'Content', 'Level'],
    rows: [
      [{ zh: 'Ch0: 什么是点云', en: 'Ch0: Point Clouds' }, { zh: '点云的定义、采集和应用', en: 'Definition, acquisition, applications' }, { zh: '入门', en: 'Beginner' }],
      [{ zh: 'Ch1: 向量与变换', en: 'Ch1: Vectors & Transforms' }, { zh: '向量运算、刚体变换、坐标系', en: 'Vector ops, rigid transforms, coordinates' }, { zh: '入门', en: 'Beginner' }],
      [{ zh: 'Ch2: 旋转表示', en: 'Ch2: Rotations' }, { zh: '欧拉角、四元数、旋转矩阵、SVD', en: 'Euler angles, quaternions, matrices, SVD' }, { zh: '中等', en: 'Intermediate' }],
      [{ zh: 'Ch3: ICP 算法', en: 'Ch3: ICP Algorithm' }, { zh: '五步流程详解', en: 'Detailed 5-step process' }, { zh: '中等', en: 'Intermediate' }],
      [{ zh: 'Ch4: SVD 推导', en: 'Ch4: SVD Derivation' }, { zh: 'ICP 的数学推导', en: 'Mathematical derivation of ICP' }, { zh: '进阶', en: 'Advanced' }],
      [{ zh: 'Ch5: 收敛性', en: 'Ch5: Convergence' }, { zh: '收敛证明、收敛率、局部最优', en: 'Proof, rate, local minima' }, { zh: '进阶', en: 'Advanced' }],
      [{ zh: 'Ch6: 变体扩展', en: 'Ch6: Variants' }, { zh: 'Point-to-Plane 等变体', en: 'Point-to-Plane and more' }, { zh: '进阶', en: 'Advanced' }],
      [{ zh: 'Ch7: 交互实验室', en: 'Ch7: Lab' }, { zh: '引导式实验和自由探索', en: 'Guided experiments and free exploration' }, { zh: '中等', en: 'Intermediate' }],
      [{ zh: 'Ch8: 代码走读', en: 'Ch8: Code' }, { zh: '逐行讲解完整实现', en: 'Line-by-line implementation walkthrough' }, { zh: '中等', en: 'Intermediate' }],
    ] },

  { type: 'space' },

  { type: 'callout', style: 'info', title: '前置知识', enTitle: 'Prerequisites', zh: '需要基本的线性代数知识...', en: 'Basic linear algebra (vectors, matrix multiplication) and 3D spatial thinking are recommended. Each chapter provides necessary review in its math sections to help you get up to speed.' },

  { type: 'heading', level: 2, zh: '学习目标', en: 'Learning Objectives' },

  { type: 'bullet-list', items: [
    { zh: '理解三维点云配准的问题定义和应用场景', en: 'Understand the problem definition and application scenarios of 3D point cloud registration' },
    { zh: '掌握刚体变换的数学表示（旋转矩阵、四元数）', en: 'Master rigid transformation representations (rotation matrices, quaternions)' },
    { zh: '深入理解 ICP 算法的五步迭代流程', en: 'Deeply understand the 5-step ICP iteration pipeline' },
    { zh: '理解 SVD 和四元数法在 ICP 中的作用', en: 'Understand the roles of SVD and quaternion methods in ICP' },
    { zh: '掌握 ICP 的收敛性质及其局限性', en: 'Master the convergence properties and limitations of ICP' },
    { zh: '了解多种 ICP 变体及其适用场景', en: 'Learn about various ICP variants and their appropriate use cases' },
    { zh: '通过交互式 3D 可视化加深直观理解', en: 'Deepen intuition through interactive 3D visualizations' },
  ] },

  { type: 'space' },

  { type: 'heading', level: 2, zh: '交互演示', en: 'Interactive Demo' },

  { type: 'paragraph', zh: '下面是一个 ICP 算法的快速演示...', en: 'Below is a quick ICP demo. Drag the slider to control the number of iterations and watch how the red source point cloud gradually aligns with the blue target point cloud. Green lines indicate the nearest-neighbor correspondences at the current iteration.' },

  { type: 'canvas', id: 'home-visualizer', height: '480px' },

  { type: 'paragraph', zh: '向右拖动滑块增加迭代次数...', en: 'Drag the slider right to increase iterations and watch the error decrease. Click "Play" to animate the full process automatically. You can also drag to rotate the view and inspect the alignment from any angle.' },
];

export const html = `
<div lang="zh" class="lang-content">${buildContent(zhBlocks, 'zh')}
</div>
<div lang="en" class="lang-content" style="display:none">${buildContent(enBlocks, 'en')}
</div>
<div class="control-panel">
  <label data-i18n="label-iter">迭代次数：</label>
  <input type="range" id="home-iter" min="0" max="20" value="0">
  <span id="home-iter-value">0</span>
  <button onclick="window._homeReset()" data-i18n="btn-reset">重置</button>
  <button onclick="window._homePlay()" id="home-play-btn" data-i18n="btn-play">播放</button>
</div>
`;

let viz = null, engine = null, src = null, tgt = null;
let playing = false, timer = null;

export function init() {
  if (viz) viz.dispose();
  if (engine) { engine.reset(); engine = null; }

  import('../viz/scene.js').then(({ IcpVisualizer }) => {
    import('../data/models.js').then(({ generateSphere, transformPoints }) => {
      import('../math/matrix.js').then(({ eulerToMatrix }) => {
        import('../icp/base.js').then(({ IcpBase }) => {
          viz = new IcpVisualizer('home-visualizer');
          src = generateSphere(300, 1.2);
          tgt = transformPoints(src, eulerToMatrix([25, 15, 10]), [0.5, 0.3, 0.2], 0.01);
          engine = new IcpBase();
          engine.setData(src, tgt);
          viz.addSourcePoints(src, 0xFF6B6B, 0.08);
          viz.addTargetPoints(tgt, 0x4488ff, 0.08);

          document.getElementById('home-iter').addEventListener('input', function() {
            if (playing) return;
            document.getElementById('home-iter-value').textContent = this.value;
            updateDemo(parseInt(this.value));
          });

          window._homeReset = resetDemo;
          window._homePlay = playDemo;
        });
      });
    });
  });
}

function updateDemo(iter) {
  if (!engine) return;
  engine.reset();
  engine.iterate(iter);
  viz.clearSource();
  viz.addSourcePoints(engine.transformedPoints, 0xFF6B6B, 0.08);
  viz.clearMatchLines();
  if (iter > 0 && engine.correspondences.length > 0) {
    viz.addMatchLines(engine.correspondences.map(c => [c.source, c.target]));
  }
}

function resetDemo() {
  if (timer) clearInterval(timer);
  playing = false;
  const slider = document.getElementById('home-iter');
  const val = document.getElementById('home-iter-value');
  if (slider) { slider.value = 0; val.textContent = '0'; }
  if (engine) engine.reset();
  if (viz) { viz.clearSource(); viz.addSourcePoints(src, 0xFF6B6B, 0.08); viz.clearMatchLines(); }
  const btn = document.getElementById('home-play-btn');
  if (btn) btn.textContent = document.querySelector('.lang-content[lang="zh"]:not([style*="display:none"])') ? '播放' : 'Play';
}

function playDemo() {
  if (playing) {
    playing = false; clearInterval(timer);
    const btn = document.getElementById('home-play-btn');
    if (btn) btn.textContent = document.querySelector('.lang-content[lang="zh"]:not([style*="display:none"])') ? '播放' : 'Play';
    return;
  }
  resetDemo();
  playing = true;
  document.getElementById('home-play-btn').textContent = '⏸';
  let iter = 0;
  timer = setInterval(() => {
    iter++;
    document.getElementById('home-iter').value = iter;
    document.getElementById('home-iter-value').textContent = iter;
    updateDemo(iter);
    if (iter >= 20 || (engine && engine.converged)) {
      clearInterval(timer); playing = false;
      document.getElementById('home-play-btn').textContent = document.querySelector('.lang-content[lang="zh"]:not([style*="display:none"])') ? '播放' : 'Play';
    }
  }, 500);
}
