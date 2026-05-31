# ICP 算法教学网站 — 实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 构建一个中英双语的交互式 ICP 算法教学网站，覆盖 Besl & McKay 论文核心内容

**Architecture:** SPA 式单页应用，通过 router.js 动态加载 HTML 片段页面；Three.js 提供 3D 可视化；i18n.js 实现中英双语即时切换

**Tech Stack:** Three.js (CDN) + MathJax (CDN) + 原生 JavaScript + CSS3

---

## 文件结构

```
paper-1/
├── index.html                # 入口 shell + 导航栏 + SPA 容器
├── css/
│   └── style.css             # 全局样式、主题、响应式
├── js/
│   ├── i18n.js               # 中英双语引擎
│   ├── router.js             # SPA 页面加载器
│   ├── icp-engine.js         # ICP 算法核心（数学计算）
│   ├── three-setup.js        # Three.js 3D 场景管理
│   └── math-utils.js         # 矩阵运算、SVD、四元数工具
├── pages/
│   ├── home.html             # 首页
│   ├── intro.html            # 第1章：问题引入
│   ├── math.html             # 第2章：数学基础
│   ├── algorithm.html        # 第3章：ICP 算法
│   ├── convergence.html      # 第4章：收敛性分析
│   ├── variants.html         # 第5章：变体与扩展
│   ├── lab.html              # 交互实验室
│   └── code.html             # 代码实现
└── assets/
    └── models.js             # 内置示例点云数据
```

---

### Task 1: 项目骨架 — index.html + css/style.css + router.js + i18n.js

**Files:**
- Create: `index.html`
- Create: `css/style.css`
- Create: `js/router.js`
- Create: `js/i18n.js`

- [ ] **Step 1: 创建 i18n.js — 双语引擎**

该模块负责所有文本的中英文切换。核心接口：

```js
// js/i18n.js

const i18n = {
  currentLang: 'zh', // 'zh' | 'en'
  
  // 翻译表：所有页面文本
  translations: {
    'nav-home':       { zh: '首页', en: 'Home' },
    'nav-intro':      { zh: '问题引入', en: 'Introduction' },
    'nav-math':       { zh: '数学基础', en: 'Math Foundations' },
    'nav-algorithm':  { zh: 'ICP算法', en: 'ICP Algorithm' },
    'nav-convergence':{ zh: '收敛性', en: 'Convergence' },
    'nav-variants':   { zh: '变体扩展', en: 'Variants' },
    'nav-lab':        { zh: '交互实验室', en: 'Lab' },
    'nav-code':       { zh: '代码实现', en: 'Code' },
    'theme-toggle':   { zh: '切换主题', en: 'Toggle Theme' },
    'lang-toggle':    { zh: 'English', en: '中文' },
    // ...更多翻译条目将在各页面任务中补充
  },

  // 初始化：从 localStorage / URL 参数读取语言偏好
  init() {
    const saved = localStorage.getItem('icp-lang');
    if (saved === 'en' || saved === 'zh') {
      this.currentLang = saved;
    }
    const urlParams = new URLSearchParams(window.location.search);
    const langParam = urlParams.get('lang');
    if (langParam === 'en' || langParam === 'zh') {
      this.currentLang = langParam;
    }
  },

  // 切换语言
  toggle() {
    this.currentLang = this.currentLang === 'zh' ? 'en' : 'zh';
    localStorage.setItem('icp-lang', this.currentLang);
    this.apply();
  },

  // 获取 key 的当前语言文本
  t(key) {
    const entry = this.translations[key];
    return entry ? entry[this.currentLang] : key;
  },

  // 应用到整个页面：遍历所有 data-i18n 元素
  apply() {
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.dataset.i18n;
      el.textContent = this.t(key);
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      const key = el.dataset.i18nPlaceholder;
      el.placeholder = this.t(key);
    });
    // 更新 lang-toggle 按钮文字
    const langBtn = document.getElementById('lang-toggle');
    if (langBtn) langBtn.textContent = this.t('lang-toggle');
    // 更新页面 lang 属性
    document.documentElement.lang = this.currentLang === 'zh' ? 'zh-CN' : 'en';
  },

  // 注册新翻译（各页面调用）
  register(translations) {
    Object.assign(this.translations, translations);
  }
};
```

- [ ] **Step 2: 创建 router.js — SPA 页面加载器**

```js
// js/router.js

const router = {
  currentPage: 'home',
  container: null,

  init() {
    this.container = document.getElementById('page-container');
    // 监听 hash 变化
    window.addEventListener('hashchange', () => this.navigate());
    // 初始导航
    if (window.location.hash) {
      this.navigate();
    } else {
      window.location.hash = '#home';
    }
  },

  navigate() {
    const hash = window.location.hash.slice(1) || 'home';
    this.currentPage = hash;
    this.loadPage(hash);
    this.updateNav(hash);
  },

  async loadPage(pageName) {
    try {
      const response = await fetch(`pages/${pageName}.html`);
      const html = await response.text();
      this.container.innerHTML = html;
      // 执行页面内脚本
      this.container.querySelectorAll('script').forEach(script => {
        const newScript = document.createElement('script');
        if (script.src) {
          newScript.src = script.src;
        } else {
          newScript.textContent = script.textContent;
        }
        document.body.appendChild(newScript);
      });
      // 应用 i18n
      if (window.i18n) i18n.apply();
      // 触发页面初始化函数
      const initFn = window[`init_${pageName}`];
      if (typeof initFn === 'function') initFn();
    } catch (e) {
      this.container.innerHTML = `<p>Page not found: ${pageName}</p>`;
    }
  },

  updateNav(pageName) {
    document.querySelectorAll('.nav-link').forEach(link => {
      link.classList.toggle('active', link.dataset.page === pageName);
    });
  }
};
```

- [ ] **Step 3: 创建 css/style.css — 全局样式**

实现：
- CSS 变量定义主题色（暗色/亮色）
- 布局系统（固定侧边栏导航 + 主内容区）
- 响应式设计（移动端导航折叠）
- 代码块样式
- 3D canvas 容器样式
- LaTeX 公式样式
- 语言切换按钮样式
- 进度条样式

```css
/* css/style.css */

:root {
  --bg-primary: #ffffff;
  --bg-secondary: #f8f9fa;
  --bg-tertiary: #e9ecef;
  --text-primary: #212529;
  --text-secondary: #6c757d;
  --accent: #4A90D9;
  --accent-light: #6BA3E0;
  --border: #dee2e6;
  --success: #4CAF50;
  --warning: #FF9800;
  --danger: #f44336;
  --font-mono: 'Consolas', 'Monaco', monospace;
  --shadow: 0 2px 8px rgba(0,0,0,0.1);
}

[data-theme="dark"] {
  --bg-primary: #1a1a2e;
  --bg-secondary: #16213e;
  --bg-tertiary: #0f3460;
  --text-primary: #e8e8e8;
  --text-secondary: #a0a0b0;
  --accent: #64B5F6;
  --accent-light: #90CAF9;
  --border: #2a2a4a;
  --shadow: 0 2px 8px rgba(0,0,0,0.3);
}

* { margin: 0; padding: 0; box-sizing: border-box; }

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  background: var(--bg-primary);
  color: var(--text-primary);
  transition: background 0.3s, color 0.3s;
  line-height: 1.6;
}

/* 布局 */
.app-layout {
  display: flex;
  min-height: 100vh;
}

/* 侧边栏导航 */
.sidebar {
  width: 260px;
  flex-shrink: 0;
  background: var(--bg-secondary);
  border-right: 1px solid var(--border);
  padding: 20px 0;
  position: sticky;
  top: 0;
  height: 100vh;
  overflow-y: auto;
}

.sidebar-header {
  padding: 0 20px 20px;
  border-bottom: 1px solid var(--border);
  margin-bottom: 12px;
}

.sidebar-header h1 {
  font-size: 16px;
  color: var(--accent);
}

.sidebar-header .subtitle {
  font-size: 11px;
  color: var(--text-secondary);
}

.nav-list {
  list-style: none;
}

.nav-link {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 20px;
  color: var(--text-secondary);
  text-decoration: none;
  font-size: 14px;
  transition: all 0.2s;
  cursor: pointer;
  border: none;
  background: none;
  width: 100%;
  text-align: left;
}

.nav-link:hover {
  background: var(--bg-tertiary);
  color: var(--text-primary);
}

.nav-link.active {
  color: var(--accent);
  background: var(--bg-tertiary);
  border-right: 3px solid var(--accent);
}

.nav-link .nav-icon {
  width: 20px;
  text-align: center;
}

/* 主内容区 */
.main-content {
  flex: 1;
  padding: 40px 48px;
  max-width: 960px;
}

/* 顶部工具栏 */
.topbar {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-bottom: 32px;
  align-items: center;
}

.tool-btn {
  padding: 6px 16px;
  border: 1px solid var(--border);
  border-radius: 6px;
  background: var(--bg-secondary);
  color: var(--text-primary);
  cursor: pointer;
  font-size: 13px;
  transition: all 0.2s;
}

.tool-btn:hover {
  background: var(--accent);
  color: white;
  border-color: var(--accent);
}

/* 阅读进度条 */
.progress-bar {
  position: fixed;
  top: 0;
  left: 0;
  height: 3px;
  background: var(--accent);
  z-index: 1000;
  transition: width 0.3s;
}

/* 3D 容器 */
.canvas-container {
  width: 100%;
  height: 480px;
  border-radius: 12px;
  overflow: hidden;
  background: var(--bg-secondary);
  border: 1px solid var(--border);
  margin: 20px 0;
  position: relative;
}

.canvas-container canvas {
  width: 100% !important;
  height: 100% !important;
  display: block;
}

/* 章节标题 */
.chapter-header {
  margin-bottom: 32px;
}

.chapter-number {
  font-size: 13px;
  color: var(--accent);
  text-transform: uppercase;
  letter-spacing: 1px;
  margin-bottom: 8px;
}

.chapter-title {
  font-size: 32px;
  font-weight: 700;
  margin-bottom: 8px;
}

.chapter-subtitle {
  font-size: 16px;
  color: var(--text-secondary);
}

/* 内容块 */
.content-section {
  margin-bottom: 40px;
}

.content-section h3 {
  font-size: 22px;
  margin-bottom: 16px;
  margin-top: 32px;
}

.content-section p {
  margin-bottom: 16px;
}

.content-section ul, .content-section ol {
  margin-bottom: 16px;
  padding-left: 24px;
}

.content-section li {
  margin-bottom: 8px;
}

/* 公式 */
.formula-box {
  background: var(--bg-secondary);
  padding: 20px;
  border-radius: 8px;
  margin: 16px 0;
  text-align: center;
  overflow-x: auto;
}

/* 代码块 */
.code-block {
  background: var(--bg-tertiary);
  padding: 16px 20px;
  border-radius: 8px;
  font-family: var(--font-mono);
  font-size: 13px;
  overflow-x: auto;
  margin: 16px 0;
  line-height: 1.5;
}

/* 算法步骤卡片 */
.step-card {
  background: var(--bg-secondary);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 20px;
}

.step-card .step-number {
  display: inline-block;
  width: 32px;
  height: 32px;
  line-height: 32px;
  text-align: center;
  background: var(--accent);
  color: white;
  border-radius: 50%;
  font-weight: bold;
  margin-bottom: 12px;
}

/* 交互控制面板 */
.control-panel {
  background: var(--bg-secondary);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 20px;
  margin: 16px 0;
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  align-items: center;
}

.control-panel label {
  font-size: 13px;
  color: var(--text-secondary);
}

.control-panel input[type="range"] {
  width: 140px;
}

.control-panel button {
  padding: 8px 20px;
  border: 1px solid var(--accent);
  border-radius: 6px;
  background: var(--accent);
  color: white;
  cursor: pointer;
  font-size: 13px;
}

.control-panel button:hover {
  opacity: 0.9;
}

.control-panel button.secondary {
  background: transparent;
  color: var(--accent);
}

/* 信息卡片 */
.info-card {
  background: var(--bg-secondary);
  border-left: 4px solid var(--accent);
  padding: 16px 20px;
  border-radius: 0 8px 8px 0;
  margin: 16px 0;
}

.info-card.warning {
  border-left-color: var(--warning);
}

.info-card.success {
  border-left-color: var(--success);
}

/* 两张并排 */
.split-view {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin: 20px 0;
}

/* 响应式 */
@media (max-width: 768px) {
  .sidebar {
    width: 100%;
    height: auto;
    position: relative;
    padding: 12px 0;
  }
  .app-layout {
    flex-direction: column;
  }
  .main-content {
    padding: 20px;
  }
  .split-view {
    grid-template-columns: 1fr;
  }
  .canvas-container {
    height: 300px;
  }
}
```

- [ ] **Step 4: 创建 index.html — 应用入口**

```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>ICP Algorithm — 3D Registration Interactive Guide</title>
  <link rel="stylesheet" href="css/style.css">
  <!-- 预加载 Three.js -->
  <script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
  <!-- 预加载 OrbitControls -->
  <script src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js"></script>
  <!-- 预加载 MathJax -->
  <script src="https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-mml-chtml.js" async></script>
</head>
<body>
  <div class="progress-bar" id="progress-bar"></div>
  <div class="app-layout">
    <!-- 侧边导航 -->
    <nav class="sidebar" id="sidebar">
      <div class="sidebar-header">
        <h1 data-i18n="site-title">ICP 算法</h1>
        <div class="subtitle" data-i18n="site-subtitle">交互式教学指南</div>
      </div>
      <ul class="nav-list" id="nav-list">
        <li><button class="nav-link active" data-page="home" onclick="window.location.hash='#home'">
          <span class="nav-icon">🏠</span> <span data-i18n="nav-home">首页</span>
        </button></li>
        <li><button class="nav-link" data-page="intro" onclick="window.location.hash='#intro'">
          <span class="nav-icon">🔰</span> <span data-i18n="nav-intro">问题引入</span>
        </button></li>
        <li><button class="nav-link" data-page="math" onclick="window.location.hash='#math'">
          <span class="nav-icon">📐</span> <span data-i18n="nav-math">数学基础</span>
        </button></li>
        <li><button class="nav-link" data-page="algorithm" onclick="window.location.hash='#algorithm'">
          <span class="nav-icon">⚙️</span> <span data-i18n="nav-algorithm">ICP算法</span>
        </button></li>
        <li><button class="nav-link" data-page="convergence" onclick="window.location.hash='#convergence'">
          <span class="nav-icon">📈</span> <span data-i18n="nav-convergence">收敛性</span>
        </button></li>
        <li><button class="nav-link" data-page="variants" onclick="window.location.hash='#variants'">
          <span class="nav-icon">🧩</span> <span data-i18n="nav-variants">变体扩展</span>
        </button></li>
        <li><button class="nav-link" data-page="lab" onclick="window.location.hash='#lab'">
          <span class="nav-icon">🎮</span> <span data-i18n="nav-lab">交互实验室</span>
        </button></li>
        <li><button class="nav-link" data-page="code" onclick="window.location.hash='#code'">
          <span class="nav-icon">💻</span> <span data-i18n="nav-code">代码实现</span>
        </button></li>
      </ul>
    </nav>

    <!-- 主内容区 -->
    <main class="main-content">
      <div class="topbar">
        <button class="tool-btn" id="theme-toggle" onclick="toggleTheme()" data-i18n="theme-toggle">🌓 主题</button>
        <button class="tool-btn" id="lang-toggle" onclick="i18n.toggle()">English</button>
      </div>
      <div id="page-container">
        <!-- 页面由 router 动态加载 -->
      </div>
    </main>
  </div>

  <!-- 脚本 -->
  <script src="js/i18n.js"></script>
  <script src="js/math-utils.js"></script>
  <script src="js/three-setup.js"></script>
  <script src="js/icp-engine.js"></script>
  <script src="js/router.js"></script>
  <script>
    // 主题切换
    function toggleTheme() {
      const html = document.documentElement;
      const current = html.getAttribute('data-theme') || 'light';
      const next = current === 'light' ? 'dark' : 'light';
      html.setAttribute('data-theme', next);
      localStorage.setItem('icp-theme', next);
    }

    // 阅读进度条
    window.addEventListener('scroll', () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      document.getElementById('progress-bar').style.width = progress + '%';
    });

    // 初始化
    document.addEventListener('DOMContentLoaded', () => {
      // 恢复主题
      const savedTheme = localStorage.getItem('icp-theme') || 'light';
      document.documentElement.setAttribute('data-theme', savedTheme);
      // 初始化 i18n
      i18n.init();
      i18n.apply();
      // 初始化路由
      router.init();
    });
  </script>
</body>
</html>
```

- [ ] **Step 5: 验证基础骨架**

Run: `python -m http.server 8080` 然后打开浏览器访问，检查：
- 导航栏显示正常
- 页面加载无报错
- 主题切换正常
- 语言切换正常

---

### Task 2: 数学工具库 — js/math-utils.js

**Files:**
- Create: `js/math-utils.js`

- [ ] **Step 1: 实现 math-utils.js**

```js
// js/math-utils.js — 矩阵运算、SVD、四元数工具

class MathUtils {
  // 3x3 矩阵乘法
  static mat3Multiply(A, B) {
    const result = [];
    for (let i = 0; i < 3; i++) {
      result[i] = [];
      for (let j = 0; j < 3; j++) {
        let sum = 0;
        for (let k = 0; k < 3; k++) {
          sum += A[i][k] * B[k][j];
        }
        result[i][j] = sum;
      }
    }
    return result;
  }

  // 3x3 矩阵转置
  static mat3Transpose(A) {
    return [
      [A[0][0], A[1][0], A[2][0]],
      [A[0][1], A[1][1], A[2][1]],
      [A[0][2], A[1][2], A[2][2]]
    ];
  }

  // 3x3 矩阵乘以 3 维向量
  static mat3Vec3Multiply(A, v) {
    return [
      A[0][0] * v[0] + A[0][1] * v[1] + A[0][2] * v[2],
      A[1][0] * v[0] + A[1][1] * v[1] + A[1][2] * v[2],
      A[2][0] * v[0] + A[2][1] * v[1] + A[2][2] * v[2]
    ];
  }

  // 向量减法
  static vec3Subtract(a, b) {
    return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  }

  // 向量加法
  static vec3Add(a, b) {
    return [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  }

  // 向量点积
  static vec3Dot(a, b) {
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  }

  // 向量叉积
  static vec3Cross(a, b) {
    return [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0]
    ];
  }

  // 向量长度
  static vec3Length(v) {
    return Math.sqrt(v[0]*v[0] + v[1]*v[1] + v[2]*v[2]);
  }

  // 向量归一化
  static vec3Normalize(v) {
    const len = this.vec3Length(v);
    if (len < 1e-10) return [0, 0, 0];
    return [v[0]/len, v[1]/len, v[2]/len];
  }

  // 计算点集质心
  static computeCentroid(points) {
    const n = points.length;
    let cx = 0, cy = 0, cz = 0;
    for (const p of points) {
      cx += p[0]; cy += p[1]; cz += p[2];
    }
    return [cx / n, cy / n, cz / n];
  }

  // 去中心化
  static centerPoints(points, centroid) {
    return points.map(p => this.vec3Subtract(p, centroid));
  }

  // 计算协方差矩阵 H = sum(p_i * q_i^T)
  static computeCovariance(P, Q) {
    const H = [[0,0,0],[0,0,0],[0,0,0]];
    for (let i = 0; i < P.length; i++) {
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          H[r][c] += P[i][r] * Q[i][c];
        }
      }
    }
    return H;
  }

  // 构建 4x4 对称矩阵用于四元数求解
  static buildSymmetricMatrix(H) {
    const A = [
      [H[0][0]+H[1][1]+H[2][2], H[1][2]-H[2][1], H[2][0]-H[0][2], H[0][1]-H[1][0]],
      [H[1][2]-H[2][1], H[0][0]-H[1][1]-H[2][2], H[0][1]+H[1][0], H[0][2]+H[2][0]],
      [H[2][0]-H[0][2], H[0][1]+H[1][0], H[1][1]-H[0][0]-H[2][2], H[1][2]+H[2][1]],
      [H[0][1]-H[1][0], H[0][2]+H[2][0], H[1][2]+H[2][1], H[2][2]-H[0][0]-H[1][1]]
    ];
    return A;
  }

  // 四元数 → 旋转矩阵
  static quaternionToMatrix(q) {
    const [qw, qx, qy, qz] = q;
    const R = [
      [1-2*(qy*qy+qz*qz), 2*(qx*qy-qw*qz), 2*(qx*qz+qw*qy)],
      [2*(qx*qy+qw*qz), 1-2*(qx*qx+qz*qz), 2*(qy*qz-qw*qx)],
      [2*(qx*qz-qw*qy), 2*(qy*qz+qw*qx), 1-2*(qx*qx+qy*qy)]
    ];
    return R;
  }

  // 旋转矩阵 → 四元数
  static matrixToQuaternion(R) {
    const tr = R[0][0] + R[1][1] + R[2][2];
    if (tr > 0) {
      let S = Math.sqrt(tr + 1.0) * 2;
      return [0.25 * S, (R[2][1] - R[1][2]) / S, (R[0][2] - R[2][0]) / S, (R[1][0] - R[0][1]) / S];
    } else if (R[0][0] > R[1][1] && R[0][0] > R[2][2]) {
      let S = Math.sqrt(1.0 + R[0][0] - R[1][1] - R[2][2]) * 2;
      return [(R[2][1] - R[1][2]) / S, 0.25 * S, (R[0][1] + R[1][0]) / S, (R[0][2] + R[2][0]) / S];
    } else if (R[1][1] > R[2][2]) {
      let S = Math.sqrt(1.0 + R[1][1] - R[0][0] - R[2][2]) * 2;
      return [(R[0][2] - R[2][0]) / S, (R[0][1] + R[1][0]) / S, 0.25 * S, (R[1][2] + R[2][1]) / S];
    } else {
      let S = Math.sqrt(1.0 + R[2][2] - R[0][0] - R[1][1]) * 2;
      return [(R[1][0] - R[0][1]) / S, (R[0][2] + R[2][0]) / S, (R[1][2] + R[2][1]) / S, 0.25 * S];
    }
  }

  // 计算最优旋转（四元数法）- 论文中使用的封闭解法
  static computeOptimalRotation(P, Q) {
    const centroidP = this.computeCentroid(P);
    const centroidQ = this.computeCentroid(Q);
    const centeredP = this.centerPoints(P, centroidP);
    const centeredQ = this.centerPoints(Q, centroidQ);
    const H = this.computeCovariance(centeredP, centeredQ);
    const A = this.buildSymmetricMatrix(H);
    
    // 幂迭代法求最大特征值对应的特征向量
    let q = [1, 0, 0, 0];
    for (let iter = 0; iter < 50; iter++) {
      let qNext = [0, 0, 0, 0];
      for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 4; j++) {
          qNext[i] += A[i][j] * q[j];
        }
      }
      const norm = Math.sqrt(qNext.reduce((s, v) => s + v*v, 0));
      if (norm < 1e-10) break;
      qNext = qNext.map(v => v / norm);
      const diff = q.reduce((s, v, i) => s + Math.abs(v - qNext[i]), 0);
      q = qNext;
      if (diff < 1e-10) break;
    }
    return this.quaternionToMatrix(q);
  }

  // 计算最优平移
  static computeOptimalTranslation(centroidP, centroidQ, R) {
    const t = this.vec3Subtract(centroidQ, this.mat3Vec3Multiply(R, centroidP));
    return t;
  }

  // 应用刚体变换：对点集应用 R 和 t
  static applyTransform(points, R, t) {
    return points.map(p => {
      const rotated = this.mat3Vec3Multiply(R, p);
      return this.vec3Add(rotated, t);
    });
  }

  // 欧拉角 → 旋转矩阵 (XYZ顺序)
  static eulerToMatrix(euler) {
    const [rx, ry, rz] = euler.map(a => a * Math.PI / 180);
    const cx = Math.cos(rx), sx = Math.sin(rx);
    const cy = Math.cos(ry), sy = Math.sin(ry);
    const cz = Math.cos(rz), sz = Math.sin(rz);
    return [
      [cy*cz, cy*sz, -sy],
      [sx*sy*cz - cx*sz, sx*sy*sz + cx*cz, sx*cy],
      [cx*sy*cz + sx*sz, cx*sy*sz - sx*cz, cx*cy]
    ];
  }

  // 生成随机旋转矩阵
  static randomRotation() {
    const theta = Math.random() * 2 * Math.PI;
    const phi = Math.random() * 2 * Math.PI;
    const psi = Math.random() * 2 * Math.PI;
    return this.eulerToMatrix([theta * 180/Math.PI, phi * 180/Math.PI, psi * 180/Math.PI]);
  }

  // 生成均匀平移
  static randomTranslation(maxDist = 1) {
    return [
      (Math.random() - 0.5) * 2 * maxDist,
      (Math.random() - 0.5) * 2 * maxDist,
      (Math.random() - 0.5) * 2 * maxDist
    ];
  }

  // 两点间欧氏距离
  static euclideanDistance(a, b) {
    return this.vec3Length(this.vec3Subtract(a, b));
  }

  // 暴力最近邻搜索（小规模点云用，大规模会换成 kd-tree）
  static findClosestPoint(point, targetPoints) {
    let minDist = Infinity;
    let closestIdx = -1;
    for (let i = 0; i < targetPoints.length; i++) {
      const dist = this.euclideanDistance(point, targetPoints[i]);
      if (dist < minDist) {
        minDist = dist;
        closestIdx = i;
      }
    }
    return { index: closestIdx, distance: minDist };
  }
}
```

---

### Task 3: 3D 可视化框架 — js/three-setup.js

**Files:**
- Create: `js/three-setup.js`

- [ ] **Step 1: 实现 three-setup.js**

```js
// js/three-setup.js — Three.js 3D 场景管理

class IcpVisualizer {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    if (!this.container) return;
    
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(45, this.container.clientWidth / this.container.clientHeight, 0.1, 100);
    this.camera.position.set(8, 6, 10);
    
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setClearColor(0x000000, 0);
    this.container.appendChild(this.renderer.domElement);
    
    this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.1;
    
    // 灯光
    const ambient = new THREE.AmbientLight(0xffffff, 0.6);
    this.scene.add(ambient);
    const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
    dirLight.position.set(5, 10, 7);
    this.scene.add(dirLight);
    
    // 网格地面
    this.gridHelper = new THREE.GridHelper(10, 10, 0x444444, 0x222222);
    this.scene.add(this.gridHelper);
    
    // 坐标轴
    this.axesHelper = new THREE.AxesHelper(4);
    this.scene.add(this.axesHelper);
    
    // 点云组
    this.sourceGroup = new THREE.Group();
    this.targetGroup = new THREE.Group();
    this.matchLinesGroup = new THREE.Group();
    this.scene.add(this.sourceGroup);
    this.scene.add(this.targetGroup);
    this.scene.add(this.matchLinesGroup);
    
    // 动画循环
    this.animate();
    
    // 窗口缩放
    window.addEventListener('resize', () => this.onResize());
  }

  animate() {
    requestAnimationFrame(() => this.animate());
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }

  onResize() {
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  // 清除源点云
  clearSource() {
    while(this.sourceGroup.children.length > 0) {
      this.sourceGroup.remove(this.sourceGroup.children[0]);
    }
  }

  // 清除目标点云
  clearTarget() {
    while(this.targetGroup.children.length > 0) {
      this.targetGroup.remove(this.targetGroup.children[0]);
    }
  }

  // 清除匹配线
  clearMatchLines() {
    while(this.matchLinesGroup.children.length > 0) {
      this.matchLinesGroup.remove(this.matchLinesGroup.children[0]);
    }
  }

  // 添加源点云（红色）
  addSourcePoints(points, color = 0xff4444, size = 0.08) {
    this.clearSource();
    const geometry = new THREE.BufferGeometry();
    const vertices = new Float32Array(points.flat());
    geometry.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
    const material = new THREE.PointsMaterial({
      color: color,
      size: size,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.9
    });
    const pointsObj = new THREE.Points(geometry, material);
    this.sourceGroup.add(pointsObj);
  }

  // 添加目标点云（蓝色）
  addTargetPoints(points, color = 0x4488ff, size = 0.08) {
    this.clearTarget();
    const geometry = new THREE.BufferGeometry();
    const vertices = new Float32Array(points.flat());
    geometry.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
    const material = new THREE.PointsMaterial({
      color: color,
      size: size,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.9
    });
    const pointsObj = new THREE.Points(geometry, material);
    this.targetGroup.add(pointsObj);
  }

  // 添加匹配连线
  addMatchLines(pairs, color = 0x88ff88, opacity = 0.4) {
    this.clearMatchLines();
    const positions = [];
    for (const [p1, p2] of pairs) {
      positions.push(p1[0], p1[1], p1[2]);
      positions.push(p2[0], p2[1], p2[2]);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    const material = new THREE.LineBasicMaterial({
      color: color,
      transparent: true,
      opacity: opacity
    });
    const lines = new THREE.LineSegments(geometry, material);
    this.matchLinesGroup.add(lines);
  }

  // 更新源点云的位置（应用变换）
  setSourceTransform(R, t) {
    this.sourceGroup.position.set(t[0], t[1], t[2]);
    // 将旋转矩阵应用到 group 的旋转
    const euler = new THREE.Euler();
    const m = new THREE.Matrix4();
    m.set(
      R[0][0], R[0][1], R[0][2], 0,
      R[1][0], R[1][1], R[1][2], 0,
      R[2][0], R[2][1], R[2][2], 0,
      0, 0, 0, 1
    );
    euler.setFromRotationMatrix(m);
    this.sourceGroup.rotation.copy(euler);
  }

  // 重置视角
  resetView() {
    this.camera.position.set(8, 6, 10);
    this.controls.target.set(0, 0, 0);
    this.controls.update();
  }

  // 销毁
  dispose() {
    this.renderer.dispose();
    if (this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
```

---

### Task 4: ICP 算法引擎 — js/icp-engine.js

**Files:**
- Create: `js/icp-engine.js`

- [ ] **Step 1: 实现 icp-engine.js**

```js
// js/icp-engine.js — ICP 算法核心引擎

class IcpEngine {
  constructor() {
    this.sourcePoints = [];     // 源点云
    this.targetPoints = [];     // 目标点云
    this.transformedPoints = [];// 当前变换后的源点云
    this.R = [[1,0,0],[0,1,0],[0,0,1]]; // 当前旋转矩阵
    this.t = [0, 0, 0];         // 当前平移向量
    this.history = [];          // 迭代历史
    this.iteration = 0;
    this.converged = false;
    this.correspondences = [];  // 当前匹配对
  }

  // 设置源点云和目标点云
  setData(source, target) {
    this.sourcePoints = source.map(p => [...p]);
    this.targetPoints = target.map(p => [...p]);
    this.transformedPoints = source.map(p => [...p]);
    this.reset();
  }

  // 重置
  reset() {
    this.R = [[1,0,0],[0,1,0],[0,0,1]];
    this.t = [0, 0, 0];
    this.transformedPoints = this.sourcePoints.map(p => [...p]);
    this.history = [];
    this.iteration = 0;
    this.converged = false;
    this.correspondences = [];
  }

  // 设置初始变换
  setInitialTransform(R, t) {
    this.R = R;
    this.t = t;
    this.transformedPoints = MathUtils.applyTransform(this.sourcePoints, R, t);
    this.history = [];
    this.iteration = 0;
    this.converged = false;
  }

  // 执行一步 ICP 迭代
  step() {
    if (this.converged) return { converged: true, error: this.getCurrentError() };

    // Step 1 & 2: 匹配最近点
    this.correspondences = [];
    for (const p of this.transformedPoints) {
      const match = MathUtils.findClosestPoint(p, this.targetPoints);
      this.correspondences.push({ source: p, target: this.targetPoints[match.index], distance: match.distance });
    }

    // Step 3: 计算当前误差
    const meanError = this.correspondences.reduce((s, c) => s + c.distance, 0) / this.correspondences.length;

    // Step 4: 计算最优变换（SVD/四元数法）
    const P = this.transformedPoints;
    const Q = this.correspondences.map(c => c.target);
    const R_new = MathUtils.computeOptimalRotation(P, Q);
    
    const centroidP = MathUtils.computeCentroid(P);
    const centroidQ = MathUtils.computeCentroid(Q);
    const t_new = MathUtils.computeOptimalTranslation(centroidP, centroidQ, R_new);

    // Step 5: 应用变换
    this.R = MathUtils.mat3Multiply(R_new, this.R);
    this.t = MathUtils.vec3Add(MathUtils.mat3Vec3Multiply(R_new, this.t), t_new);
    this.transformedPoints = MathUtils.applyTransform(this.transformedPoints, R_new, t_new);

    // 记录历史
    this.history.push({
      iteration: this.iteration,
      error: meanError,
      R: this.R.map(row => [...row]),
      t: [...this.t],
      correspondences: this.correspondences.map(c => ({
        source: [...c.source],
        target: [...c.target],
        distance: c.distance
      }))
    });

    this.iteration++;

    // 判断收敛（误差变化小于阈值）
    if (this.history.length >= 2) {
      const prevError = this.history[this.history.length - 2].error;
      const currError = this.history[this.history.length - 1].error;
      if (Math.abs(prevError - currError) < 1e-6) {
        this.converged = true;
      }
    }

    return {
      iteration: this.iteration,
      error: meanError,
      converged: this.converged,
      R: this.R,
      t: this.t
    };
  }

  // 执行多步迭代
  iterate(maxSteps = 50) {
    const steps = [];
    for (let i = 0; i < maxSteps; i++) {
      const result = this.step();
      steps.push(result);
      if (result.converged) break;
    }
    return steps;
  }

  // 获取当前误差
  getCurrentError() {
    let totalDist = 0;
    for (const p of this.transformedPoints) {
      const match = MathUtils.findClosestPoint(p, this.targetPoints);
      totalDist += match.distance;
    }
    return totalDist / this.transformedPoints.length;
  }

  // 获取迭代历史中的误差序列
  getErrorHistory() {
    return this.history.map(h => ({ iteration: h.iteration, error: h.error }));
  }
}
```

---

### Task 5: 示例点云数据 — assets/models.js

**Files:**
- Create: `assets/models.js`

- [ ] **Step 1: 创建示例点云数据**

提供 3-4 种内置点云数据（兔子形状、茶壶形状、人脸形状、随机形状），以及用于演示的 ground truth 变换。

```js
// assets/models.js — 内置示例点云数据

const Models = {
  // 生成一个兔子形状的点云（基于经典 Stanford Bunny 简化版）
  generateBunny(count = 500) {
    const points = [];
    for (let i = 0; i < count; i++) {
      const t = Math.random() * 2 * Math.PI;
      const u = Math.random() * 2 - 1;
      // 用数学公式近似兔子形状
      const r = 1 + 0.3 * Math.sin(t * 3) * (1 - u * u);
      const x = r * Math.cos(t) * Math.sqrt(1 - u * u * 0.5);
      const y = r * Math.sin(t) * Math.sqrt(1 - u * u * 0.5) * 0.8;
      const z = u * 1.2 + 0.2 * Math.cos(t * 2);
      points.push([x, y, z]);
    }
    return points;
  },

  // 生成一个茶壶形状点云
  generateTeapot(count = 500) {
    const points = [];
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * 2 * Math.PI;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = 1 + 0.2 * Math.sin(3 * theta) * Math.sin(phi);
      const x = r * Math.sin(phi) * Math.cos(theta);
      const y = r * Math.sin(phi) * Math.sin(theta) * 0.9;
      const z = r * Math.cos(phi) * 0.8;
      points.push([x, y, z + 0.5]);
    }
    return points;
  },

  // 生成一个螺旋形状点云
  generateHelix(count = 500) {
    const points = [];
    for (let i = 0; i < count; i++) {
      const t = (i / count) * 4 * Math.PI;
      const r = 1 + 0.1 * Math.sin(t * 8);
      const x = r * Math.cos(t);
      const y = r * Math.sin(t);
      const z = (i / count) * 2 - 1;
      const noise = 0.03;
      points.push([
        x + (Math.random() - 0.5) * noise,
        y + (Math.random() - 0.5) * noise,
        z + (Math.random() - 0.5) * noise
      ]);
    }
    return points;
  },

  // 生成一个球形点云
  generateSphere(count = 500, radius = 1.5) {
    const points = [];
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * 2 * Math.PI;
      const phi = Math.acos(2 * Math.random() - 1);
      const x = radius * Math.sin(phi) * Math.cos(theta);
      const y = radius * Math.sin(phi) * Math.sin(theta);
      const z = radius * Math.cos(phi);
      points.push([x, y, z]);
    }
    return points;
  },

  // 对一个点云应用变换得到目标点云（用于演示 ICP）
  transformPoints(points, R, t, noiseLevel = 0.02) {
    const transformed = MathUtils.applyTransform(points, R, t);
    // 添加噪声
    return transformed.map(p => [
      p[0] + (Math.random() - 0.5) * noiseLevel,
      p[1] + (Math.random() - 0.5) * noiseLevel,
      p[2] + (Math.random() - 0.5) * noiseLevel
    ]);
  }
};
```

---

### Task 6: 页面内容 — 首页 (pages/home.html)

**Files:**
- Create: `pages/home.html`

- [ ] **Step 1: 创建 home.html**

包括：3D 背景动画、ICP 简介、快速演示、章节导航卡片。

```html
<!-- pages/home.html -->
<div class="chapter-header">
  <div class="chapter-number" data-i18n="home-badge">Overview</div>
  <h1 class="chapter-title" data-i18n="home-title">Iterative Closest Point</h1>
  <p class="chapter-subtitle" data-i18n="home-subtitle">一种用于三维形状配准的方法 — Besl & McKay, 1992</p>
</div>

<div class="content-section">
  <div class="info-card" style="margin-bottom:24px;">
    <p data-i18n="home-summary">
      ICP (Iterative Closest Point) 算法是三维点云配准中最经典、最广泛使用的算法之一。
      它通过迭代寻找两个点云之间的最近点对应关系，并求解最优刚体变换，最终实现点云的精確对齐。
    </p>
  </div>
</div>

<div class="canvas-container" id="home-visualizer"></div>

<div class="content-section">
  <h3 data-i18n="home-quick-demo">🎯 快速体验</h3>
  <p data-i18n="home-demo-desc">下面是一个简化版的 ICP 演示。拖拽滑块控制迭代次数，观察点云如何逐步对齐：</p>
  
  <div class="control-panel">
    <label data-i18n="home-iterations-label">迭代次数：</label>
    <input type="range" id="demo-iterations" min="0" max="20" value="0" step="1">
    <span id="demo-iter-value">0</span>
    <button onclick="resetHomeDemo()" data-i18n="home-reset">重置</button>
    <button onclick="runHomeDemo()" data-i18n="home-run">播放</button>
  </div>
</div>

<div class="content-section">
  <h3 data-i18n="home-chapters">📚 章节导航</h3>
  <div class="split-view">
    <div class="info-card" onclick="window.location.hash='#intro'" style="cursor:pointer;">
      <strong data-i18n="nav-intro">🔰 问题引入</strong>
      <p style="font-size:13px;margin-top:4px;" data-i18n="home-card-intro">什么是三维点云配准？为什么需要它？</p>
    </div>
    <div class="info-card" onclick="window.location.hash='#math'" style="cursor:pointer;">
      <strong data-i18n="nav-math">📐 数学基础</strong>
      <p style="font-size:13px;margin-top:4px;" data-i18n="home-card-math">刚体变换、SVD 分解、距离度量</p>
    </div>
    <div class="info-card" onclick="window.location.hash='#algorithm'" style="cursor:pointer;">
      <strong data-i18n="nav-algorithm">⚙️ ICP算法</strong>
      <p style="font-size:13px;margin-top:4px;" data-i18n="home-card-algorithm">四步迭代流程详解</p>
    </div>
    <div class="info-card" onclick="window.location.hash='#lab'" style="cursor:pointer;">
      <strong data-i18n="nav-lab">🎮 交互实验室</strong>
      <p style="font-size:13px;margin-top:4px;" data-i18n="home-card-lab">自己动手尝试 ICP 算法</p>
    </div>
  </div>
</div>

<script>
// 注册首页翻译
i18n.register({
  'home-badge': { zh: '概览', en: 'Overview' },
  'home-title': { zh: 'Iterative Closest Point', en: 'Iterative Closest Point' },
  'home-subtitle': { zh: '一种用于三维形状配准的方法 — Besl & McKay, 1992', en: 'A Method for Registration of 3-D Shapes — Besl & McKay, 1992' },
  'home-summary': { zh: 'ICP (Iterative Closest Point) 算法是三维点云配准中最经典、最广泛使用的算法之一。它通过迭代寻找两个点云之间的最近点对应关系，并求解最优刚体变换，最终实现点云的精確对齐。', en: 'ICP (Iterative Closest Point) is one of the most classic and widely used algorithms for 3D point cloud registration. It iteratively finds closest-point correspondences between two point clouds, solves for the optimal rigid transformation, and achieves precise alignment.' },
  'home-quick-demo': { zh: '🎯 快速体验', en: '🎯 Quick Demo' },
  'home-demo-desc': { zh: '下面是一个简化版的 ICP 演示。拖拽滑块控制迭代次数，观察点云如何逐步对齐：', en: 'Below is a simplified ICP demo. Drag the slider to control iterations and observe how point clouds align:' },
  'home-iterations-label': { zh: '迭代次数：', en: 'Iterations:' },
  'home-reset': { zh: '重置', en: 'Reset' },
  'home-run': { zh: '播放', en: 'Play' },
  'home-chapters': { zh: '📚 章节导航', en: '📚 Chapter Navigation' },
  'home-card-intro': { zh: '什么是三维点云配准？为什么需要它？', en: 'What is 3D point cloud registration and why do we need it?' },
  'home-card-math': { zh: '刚体变换、SVD 分解、距离度量', en: 'Rigid transformation, SVD decomposition, distance metrics' },
  'home-card-algorithm': { zh: '四步迭代流程详解', en: 'Detailed 4-step iterative process' },
  'home-card-lab': { zh: '自己动手尝试 ICP 算法', en: 'Hands-on ICP algorithm experimentation' },
});

let homeVisualizer = null;
let homeDemoEngine = null;
let homeSourcePoints = null;
let homeTargetPoints = null;
let homeDemoPlaying = false;
let homeDemoTimer = null;

function init_home() {
  // 初始化 3D 场景
  homeVisualizer = new IcpVisualizer('home-visualizer');
  
  // 生成演示数据
  const srcPoints = Models.generateSphere(300, 1.2);
  const R_gt = MathUtils.eulerToMatrix([25, 15, 10]);
  const t_gt = [0.5, 0.3, 0.2];
  const tgtPoints = Models.transformPoints(srcPoints, R_gt, t_gt, 0.01);
  
  homeSourcePoints = srcPoints;
  homeTargetPoints = tgtPoints;
  homeDemoEngine = new IcpEngine();
  homeDemoEngine.setData(srcPoints, tgtPoints);
  homeDemoEngine.R = R_gt;
  homeDemoEngine.t = t_gt;
  homeDemoEngine.transformedPoints = MathUtils.applyTransform(srcPoints, R_gt, t_gt);
  
  // 初始显示
  homeVisualizer.addSourcePoints(homeDemoEngine.transformedPoints, 0xff4444, 0.08);
  homeVisualizer.addTargetPoints(tgtPoints, 0x4488ff, 0.08);
  
  // 滑块事件
  document.getElementById('demo-iterations').addEventListener('input', function() {
    if (homeDemoPlaying) return;
    document.getElementById('demo-iter-value').textContent = this.value;
    updateHomeDemo(parseInt(this.value));
  });
}

function updateHomeDemo(iterations) {
  homeDemoEngine.reset();
  homeDemoEngine.iterate(iterations);
  const hist = homeDemoEngine.getErrorHistory();
  homeVisualizer.clearSource();
  homeVisualizer.addSourcePoints(homeDemoEngine.transformedPoints, 0xff4444, 0.08);
  if (iterations > 0 && homeDemoEngine.correspondences.length > 0) {
    const pairs = homeDemoEngine.correspondences.map(c => [c.source, c.target]);
    homeVisualizer.addMatchLines(pairs, 0x88ff88, 0.3);
  }
}

function resetHomeDemo() {
  if (homeDemoTimer) clearInterval(homeDemoTimer);
  homeDemoPlaying = false;
  document.getElementById('demo-iterations').value = 0;
  document.getElementById('demo-iter-value').textContent = '0';
  homeDemoEngine.reset();
  homeVisualizer.clearSource();
  homeVisualizer.addSourcePoints(homeDemoEngine.transformedPoints, 0xff4444, 0.08);
  homeVisualizer.clearMatchLines();
}

function runHomeDemo() {
  if (homeDemoPlaying) {
    homeDemoPlaying = false;
    if (homeDemoTimer) clearInterval(homeDemoTimer);
    return;
  }
  homeDemoPlaying = true;
  resetHomeDemo();
  let iter = 0;
  homeDemoTimer = setInterval(() => {
    iter++;
    document.getElementById('demo-iterations').value = iter;
    document.getElementById('demo-iter-value').textContent = iter;
    updateHomeDemo(iter);
    if (iter >= 20 || homeDemoEngine.converged) {
      clearInterval(homeDemoTimer);
      homeDemoPlaying = false;
    }
  }, 500);
}
</script>
```

---

### Task 7: 页面内容 — 第1章 问题引入 (pages/intro.html)

**Files:**
- Create: `pages/intro.html`

- [ ] **Step 1: 创建 intro.html**

```html
<!-- pages/intro.html -->
<div class="chapter-header">
  <div class="chapter-number" data-i18n="intro-chapter">Chapter 1</div>
  <h1 class="chapter-title" data-i18n="intro-title">问题引入</h1>
  <p class="chapter-subtitle" data-i18n="intro-subtitle">什么是三维点云配准？</p>
</div>

<div class="content-section">
  <h3 data-i18n="intro-problem">🎯 核心问题</h3>
  <p data-i18n="intro-problem-desc">
    假设你有两个三维点云数据集：一个来自激光扫描仪的"源"点云 \(P\)，和一个来自 CAD 模型的"目标"点云 \(X\)。
    你如何找到将 \(P\) 对齐到 \(X\) 的刚体变换（旋转 + 平移）？
  </p>
  <div class="canvas-container" id="intro-visualizer"></div>
</div>

<div class="content-section">
  <h3 data-i18n="intro-analogy">💡 直观类比</h3>
  <p data-i18n="intro-analogy-desc">
    想象你手里有两块拼图碎片，它们形状相似但不完全重合。你需要找到正确的角度和位置，
    让它们完美拼接在一起。ICP 算法就是在三维空间中做这件事 —— 但它通过数学和迭代来找到最优解。
  </p>
</div>

<div class="content-section">
  <h3 data-i18n="intro-apps">🌍 应用场景</h3>
  <ul>
    <li><strong data-i18n="intro-app-3dscan">三维扫描</strong> <span data-i18n="intro-app-3dscan-desc">将多次扫描的局部点云拼接成完整模型</span></li>
    <li><strong data-i18n="intro-app-medical">医疗影像</strong> <span data-i18n="intro-app-medical-desc">不同时间或不同模态的医学图像配准</span></li>
    <li><strong data-i18n="intro-app-robot">机器人导航</strong> <span data-i18n="intro-app-robot-desc">SLAM 中的扫描匹配</span></li>
    <li><strong data-i18n="intro-app-auto">自动驾驶</strong> <span data-i18n="intro-app-auto-desc">LiDAR 点云与高精地图的定位对齐</span></li>
  </ul>
</div>

<div class="content-section">
  <h3 data-i18n="intro-math">📝 数学定义</h3>
  <p data-i18n="intro-math-desc">给定两个点集 \(P = \{p_1, ..., p_n\}\) 和 \(X = \{x_1, ..., x_m\}\)，ICP 的目标是找到旋转矩阵 \(R\) 和平移向量 \(t\)，使得：</p>
  <div class="formula-box">
    \[
    \min_{R, t} \sum_{i=1}^{n} \| (R p_i + t) - x_j \|^2
    \]
  </div>
  <p data-i18n="intro-math-note">其中 \(x_j\) 是 \(X\) 中与 \(p_i\) 最近的点。</p>
</div>

<script>
i18n.register({
  'intro-chapter': { zh: '第1章', en: 'Chapter 1' },
  'intro-title': { zh: '问题引入', en: 'Introduction' },
  'intro-subtitle': { zh: '什么是三维点云配准？', en: 'What is 3D Point Cloud Registration?' },
  'intro-problem': { zh: '🎯 核心问题', en: '🎯 The Core Problem' },
  'intro-problem-desc': { zh: '假设你有两个三维点云数据集：一个来自激光扫描仪的"源"点云 \(P\)，和一个来自 CAD 模型的"目标"点云 \(X\)。你如何找到将 \(P\) 对齐到 \(X\) 的刚体变换（旋转 + 平移）？', en: 'Suppose you have two 3D point cloud datasets: a "source" point cloud \(P\) from a laser scanner, and a "target" point cloud \(X\) from a CAD model. How do you find the rigid transformation (rotation + translation) that aligns \(P\) to \(X\)?' },
  'intro-analogy': { zh: '💡 直观类比', en: '💡 Intuitive Analogy' },
  'intro-analogy-desc': { zh: '想象你手里有两块拼图碎片，它们形状相似但不完全重合。你需要找到正确的角度和位置，让它们完美拼接在一起。ICP 算法就是在三维空间中做这件事 —— 但它通过数学和迭代来找到最优解。', en: 'Imagine you have two puzzle pieces that are similar in shape but not perfectly aligned. You need to find the right angle and position to fit them together perfectly. ICP does this in 3D space — but it uses mathematics and iteration to find the optimal solution.' },
  'intro-apps': { zh: '🌍 应用场景', en: '🌍 Applications' },
  'intro-app-3dscan': { zh: '三维扫描', en: '3D Scanning' },
  'intro-app-3dscan-desc': { zh: '— 将多次扫描的局部点云拼接成完整模型', en: '— Stitching partial scans into complete 3D models' },
  'intro-app-medical': { zh: '医疗影像', en: 'Medical Imaging' },
  'intro-app-medical-desc': { zh: '— 不同时间或不同模态的医学图像配准', en: '— Multi-modal medical image registration' },
  'intro-app-robot': { zh: '机器人导航', en: 'Robotics' },
  'intro-app-robot-desc': { zh: '— SLAM 中的扫描匹配', en: '— Scan matching in SLAM' },
  'intro-app-auto': { zh: '自动驾驶', en: 'Autonomous Driving' },
  'intro-app-auto-desc': { zh: '— LiDAR 点云与高精地图的定位对齐', en: '— LiDAR to HD map alignment for localization' },
  'intro-math': { zh: '📝 数学定义', en: '📝 Mathematical Definition' },
  'intro-math-desc': { zh: '给定两个点集 \(P = \{p_1, ..., p_n\}\) 和 \(X = \{x_1, ..., x_m\}\)，ICP 的目标是找到旋转矩阵 \(R\) 和平移向量 \(t\)，使得：', en: 'Given two point sets \(P = \{p_1, ..., p_n\}\) and \(X = \{x_1, ..., x_m\}\), ICP aims to find rotation \(R\) and translation \(t\) such that:' },
  'intro-math-note': { zh: '其中 \(x_j\) 是 \(X\) 中与 \(p_i\) 最近的点。', en: 'where \(x_j\) is the closest point in \(X\) to \(p_i\).' },
});

function init_intro() {
  const viz = new IcpVisualizer('intro-visualizer');
  const src = Models.generateBunny(400);
  const R_test = MathUtils.eulerToMatrix([30, 20, 15]);
  const t_test = [0.8, 0.5, 0.3];
  const tgt = Models.transformPoints(src, R_test, t_test, 0.02);
  viz.addSourcePoints(src, 0xff4444, 0.07);
  viz.addTargetPoints(tgt, 0x4488ff, 0.07);
}
</script>
```

---

### Task 8: 页面内容 — 第2章 数学基础 (pages/math.html)

**Files:**
- Create: `pages/math.html`

- [ ] **Step 1: 创建 math.html**

```html
<!-- pages/math.html -->
<div class="chapter-header">
  <div class="chapter-number" data-i18n="math-chapter">Chapter 2</div>
  <h1 class="chapter-title" data-i18n="math-title">数学基础</h1>
  <p class="chapter-subtitle" data-i18n="math-subtitle">理解 ICP 背后的数学工具</p>
</div>

<div class="content-section">
  <h3 data-i18n="math-rigid">🔄 刚体变换</h3>
  <p data-i18n="math-rigid-desc">
    刚体变换由旋转和平移组成，保持点之间的距离不变。在三维空间中，我们用一个 \(3 \times 3\) 的旋转矩阵 \(R\) 和一个 \(3 \times 1\) 的平移向量 \(t\) 来表示：
  </p>
  <div class="formula-box">
    \[
    T(p) = R p + t \quad \text{其中} \quad R^T R = I, \quad \det(R) = 1
    \]
  </div>
  <p data-i18n="math-rigid-note">旋转矩阵是正交矩阵（\(R^T R = I\)），行列式为 +1。</p>
</div>

<div class="content-section">
  <h3 data-i18n="math-rot-rep">📐 旋转的表示方式</h3>
  <div class="step-card">
    <div class="step-number">1</div>
    <h4 data-i18n="math-rot-matrix">旋转矩阵 (Rotation Matrix)</h4>
    <div class="formula-box">\[ R = \begin{bmatrix} r_{11} & r_{12} & r_{13} \\ r_{21} & r_{22} & r_{23} \\ r_{31} & r_{32} & r_{33} \end{bmatrix} \]</div>
  </div>
  <div class="step-card">
    <div class="step-number">2</div>
    <h4 data-i18n="math-rot-euler">欧拉角 (Euler Angles)</h4>
    <p data-i18n="math-rot-euler-desc">绕 X、Y、Z 轴依次旋转：\(R = R_z(\gamma) R_y(\beta) R_x(\alpha)\)</p>
  </div>
  <div class="step-card">
    <div class="step-number">3</div>
    <h4 data-i18n="math-rot-quat">四元数 (Quaternion)</h4>
    <p data-i18n="math-rot-quat-desc">\(q = q_w + q_x i + q_y j + q_z k\)，无万向锁问题，ICP 论文中使用的方法</p>
  </div>
  
  <div class="canvas-container" id="math-visualizer"></div>
  <div class="control-panel">
    <label data-i18n="math-rot-x">绕 X轴：</label><input type="range" id="rot-x" min="-180" max="180" value="0">
    <label data-i18n="math-rot-y">绕 Y轴：</label><input type="range" id="rot-y" min="-180" max="180" value="0">
    <label data-i18n="math-rot-z">绕 Z轴：</label><input type="range" id="rot-z" min="-180" max="180" value="0">
  </div>
</div>

<div class="content-section">
  <h3 data-i18n="math-svd">📊 SVD 分解</h3>
  <p data-i18n="math-svd-desc">
    Singular Value Decomposition (SVD) 是求解 ICP 中最优旋转的关键工具。
    对于协方差矩阵 \(H = \sum p_i q_i^T\)，其 SVD 分解为 \(H = U \Sigma V^T\)，
    最优旋转矩阵为 \(R = V U^T\)。
  </p>
  <div class="formula-box">
    \[
    H = \sum_{i=1}^{n} p_i' {q_i'}^T \quad \text{其中 } p_i', q_i' \text{是去中心化后的点}
    \]
    \[
    H = U \Sigma V^T \quad \Rightarrow \quad R = V U^T
    \]
  </div>
</div>

<div class="content-section">
  <h3 data-i18n="math-metrics">📏 距离度量</h3>
  <ul>
    <li><strong data-i18n="math-metric-point">点到点 (Point-to-Point)</strong>：\(d(p, q) = \|p - q\|_2\) — 论文主要使用的度量</li>
    <li><strong data-i18n="math-metric-plane">点到面 (Point-to-Plane)</strong>：考虑法线方向，收敛更快</li>
  </ul>
</div>

<script>
i18n.register({
  'math-chapter': { zh: '第2章', en: 'Chapter 2' },
  'math-title': { zh: '数学基础', en: 'Math Foundations' },
  'math-subtitle': { zh: '理解 ICP 背后的数学工具', en: 'Understanding the math behind ICP' },
  'math-rigid': { zh: '🔄 刚体变换', en: '🔄 Rigid Transformation' },
  'math-rigid-desc': { zh: '刚体变换由旋转和平移组成，保持点之间的距离不变。在三维空间中，我们用一个 \(3 \times 3\) 的旋转矩阵 \(R\) 和一个 \(3 \times 1\) 的平移向量 \(t\) 来表示：', en: 'A rigid transformation consists of rotation and translation, preserving distances between points. In 3D space, it is represented by a \(3 \times 3\) rotation matrix \(R\) and a \(3 \times 1\) translation vector \(t\):' },
  'math-rigid-note': { zh: '旋转矩阵是正交矩阵（\(R^T R = I\)），行列式为 +1。', en: 'Rotation matrices are orthogonal (\(R^T R = I\)) with determinant +1.' },
  'math-rot-rep': { zh: '📐 旋转的表示方式', en: '📐 Rotation Representations' },
  'math-rot-matrix': { zh: '旋转矩阵 (Rotation Matrix)', en: 'Rotation Matrix' },
  'math-rot-euler': { zh: '欧拉角 (Euler Angles)', en: 'Euler Angles' },
  'math-rot-euler-desc': { zh: '绕 X、Y、Z 轴依次旋转：\(R = R_z(\gamma) R_y(\beta) R_x(\alpha)\)', en: 'Sequential rotation around X, Y, Z axes: \(R = R_z(\gamma) R_y(\beta) R_x(\alpha)\)' },
  'math-rot-quat': { zh: '四元数 (Quaternion)', en: 'Quaternion' },
  'math-rot-quat-desc': { zh: '\(q = q_w + q_x i + q_y j + q_z k\)，无万向锁问题，ICP 论文中使用的方法', en: '\(q = q_w + q_x i + q_y j + q_z k\) — no gimbal lock, used in the ICP paper' },
  'math-rot-x': { zh: '绕 X轴：', en: 'X-axis:' },
  'math-rot-y': { zh: '绕 Y轴：', en: 'Y-axis:' },
  'math-rot-z': { zh: '绕 Z轴：', en: 'Z-axis:' },
  'math-svd': { zh: '📊 SVD 分解', en: '📊 SVD Decomposition' },
  'math-svd-desc': { zh: 'Singular Value Decomposition (SVD) 是求解 ICP 中最优旋转的关键工具。对于协方差矩阵 \(H = \sum p_i q_i^T\)，其 SVD 分解为 \(H = U \Sigma V^T\)，最优旋转矩阵为 \(R = V U^T\)。', en: 'SVD is the key tool for finding the optimal rotation in ICP. For the covariance matrix \(H = \sum p_i q_i^T\), its SVD is \(H = U \Sigma V^T\), and the optimal rotation is \(R = V U^T\).' },
  'math-metrics': { zh: '📏 距离度量', en: '📏 Distance Metrics' },
  'math-metric-point': { zh: '点到点 (Point-to-Point)', en: 'Point-to-Point' },
  'math-metric-plane': { zh: '点到面 (Point-to-Plane)', en: 'Point-to-Plane' },
});

function init_math() {
  const viz = new IcpVisualizer('math-visualizer');
  const src = Models.generateSphere(300, 1.5);
  viz.addSourcePoints(src, 0xff4444, 0.08);
  viz.addTargetPoints(src, 0x4488ff, 0.04);
  
  // 滑块控制旋转
  function updateRotation() {
    const rx = parseFloat(document.getElementById('rot-x').value);
    const ry = parseFloat(document.getElementById('rot-y').value);
    const rz = parseFloat(document.getElementById('rot-z').value);
    const R = MathUtils.eulerToMatrix([rx, ry, rz]);
    viz.setSourceTransform(R, [0, 0, 0]);
  }
  
  ['rot-x', 'rot-y', 'rot-z'].forEach(id => {
    document.getElementById(id).addEventListener('input', updateRotation);
  });
}
</script>
```

---

### Task 9: 页面内容 — 第3章 ICP 算法 (pages/algorithm.html)

**Files:**
- Create: `pages/algorithm.html`

- [ ] **Step 1: 创建 algorithm.html**

最核心的页面。展示 ICP 的每一步，带有交互式 3D 演示。

```html
<!-- pages/algorithm.html -->
<div class="chapter-header">
  <div class="chapter-number" data-i18n="algo-chapter">Chapter 3</div>
  <h1 class="chapter-title" data-i18n="algo-title">ICP 算法</h1>
  <p class="chapter-subtitle" data-i18n="algo-subtitle">四步迭代配准流程详解</p>
</div>

<div class="content-section">
  <div class="info-card">
    <p data-i18n="algo-summary">ICP 算法通过交替进行"匹配"和"变换求解"两步，在每次迭代中逐步减少两个点云之间的对齐误差。下面我们逐步骤解析。</p>
  </div>
</div>

<div class="content-section">
  <h3 data-i18n="algo-overall">算法总览</h3>
  <div class="code-block">
1. 对于源点云 P 中的每个点，在目标点云 X 中找到最近点（MATCH）
2. 计算使匹配点对误差最小的刚体变换 (R, t)（MINIMIZE）
3. 将变换应用到 P 上
4. 如果误差变化小于阈值，收敛；否则回到步骤 1
  </div>
</div>

<!-- 步骤 1 -->
<div class="step-card">
  <div class="step-number">①</div>
  <h3 data-i18n="algo-step1">Select & Match — 选点与匹配</h3>
  <p data-i18n="algo-step1-desc">从源点云中选择点，在目标点云中查找每个点的最近邻。这通常使用 kd-tree 来加速搜索。</p>
  <div class="formula-box">\[ \text{Match}(P_i) = \arg\min_{x \in X} \|P_i - x\| \]</div>
</div>

<!-- 步骤 2 -->
<div class="step-card">
  <div class="step-number">②</div>
  <h3 data-i18n="algo-step2">Weight & Reject — 加权与剔除</h3>
  <p data-i18n="algo-step2-desc">可选的加权步骤可以给不同匹配对赋予不同的重要性。剔除步骤移除距离过远的异常匹配，提高鲁棒性。</p>
</div>

<!-- 步骤 3 -->
<div class="step-card">
  <div class="step-number">③</div>
  <h3 data-i18n="algo-step3">Minimize — 误差最小化</h3>
  <p data-i18n="algo-step3-desc">计算使匹配对点集之间均方误差最小的旋转矩阵 R 和平移向量 t。论文中使用四元数法得到封闭解。</p>
  <div class="formula-box">\[
  \min_{R, t} \frac{1}{n} \sum_{i=1}^{n} \| (R p_i + t) - q_i \|^2
  \]</div>
</div>

<!-- 步骤 4 -->
<div class="step-card">
  <div class="step-number">④</div>
  <h3 data-i18n="algo-step4">Iterate — 迭代与收敛</h3>
  <p data-i18n="algo-step4-desc">重复上述步骤直到收敛（误差变化小于阈值 \(\tau\) 或达到最大迭代次数）。</p>
</div>

<br>
<h3 data-i18n="algo-interactive">🎮 交互式演示</h3>
<p data-i18n="algo-interactive-desc">下面是一个可以逐帧播放的 ICP 演示。观察每一次迭代中点云如何逐步对齐。</p>

<div class="canvas-container" id="algo-visualizer"></div>

<div class="control-panel">
  <span data-i18n="algo-iter-label">迭代: <strong id="algo-iter-display">0</strong></span>
  <button onclick="algoReset()" data-i18n="algo-btn-reset">重置</button>
  <button onclick="algoStep()" data-i18n="algo-btn-step">单步</button>
  <button onclick="algoPlay()" id="algo-play-btn" data-i18n="algo-btn-play">播放</button>
  <button onclick="algoRunAll()" data-i18n="algo-btn-all">一次完成</button>
  <span data-i18n="algo-error-label">误差: <strong id="algo-error-display">—</strong></span>
</div>

<div class="canvas-container" id="algo-chart" style="height:200px;"></div>

<script>
i18n.register({
  'algo-chapter': { zh: '第3章', en: 'Chapter 3' },
  'algo-title': { zh: 'ICP 算法', en: 'ICP Algorithm' },
  'algo-subtitle': { zh: '四步迭代配准流程详解', en: 'Detailed 4-Step Iterative Registration' },
  'algo-summary': { zh: 'ICP 算法通过交替进行"匹配"和"变换求解"两步，在每次迭代中逐步减少两个点云之间的对齐误差。下面我们逐步骤解析。', en: 'ICP alternates between "matching" and "transformation solving" steps, progressively reducing alignment error between two point clouds. Below is a step-by-step breakdown.' },
  'algo-overall': { zh: '算法总览', en: 'Algorithm Overview' },
  'algo-step1': { zh: 'Select & Match — 选点与匹配', en: 'Select & Match' },
  'algo-step1-desc': { zh: '从源点云中选择点，在目标点云中查找每个点的最近邻。这通常使用 kd-tree 来加速搜索。', en: 'Select points from source and find the nearest neighbor in the target for each point. A kd-tree is typically used for efficient search.' },
  'algo-step2': { zh: 'Weight & Reject — 加权与剔除', en: 'Weight & Reject' },
  'algo-step2-desc': { zh: '可选的加权步骤可以给不同匹配对赋予不同的重要性。剔除步骤移除距离过远的异常匹配，提高鲁棒性。', en: 'Optional weighting assigns different importance to correspondences. Rejection removes outlier matches that are too far apart.' },
  'algo-step3': { zh: 'Minimize — 误差最小化', en: 'Minimize — Error Minimization' },
  'algo-step3-desc': { zh: '计算使匹配对点集之间均方误差最小的旋转矩阵 R 和平移向量 t。论文中使用四元数法得到封闭解。', en: 'Compute R and t that minimize mean squared error between matched point pairs. The paper uses a closed-form quaternion solution.' },
  'algo-step4': { zh: 'Iterate — 迭代与收敛', en: 'Iterate & Converge' },
  'algo-step4-desc': { zh: '重复上述步骤直到收敛（误差变化小于阈值或达到最大迭代次数）。', en: 'Repeat until convergence (error change below threshold or max iterations reached).' },
  'algo-interactive': { zh: '🎮 交互式演示', en: '🎮 Interactive Demo' },
  'algo-interactive-desc': { zh: '下面是一个可以逐帧播放的 ICP 演示。观察每一次迭代中点云如何逐步对齐。', en: 'A frame-by-frame ICP demo. Observe how point clouds align step by step.' },
  'algo-iter-label': { zh: '迭代: ', en: 'Iteration: ' },
  'algo-error-label': { zh: '误差: ', en: 'Error: ' },
  'algo-btn-reset': { zh: '重置', en: 'Reset' },
  'algo-btn-step': { zh: '单步', en: 'Step' },
  'algo-btn-play': { zh: '播放', en: 'Play' },
  'algo-btn-all': { zh: '一次完成', en: 'Run All' },
});

let algoViz = null;
let algoEngine = null;
let algoSrcPoints = null;
let algoTgtPoints = null;
let algoTimer = null;
let algoPlaying = false;

function init_algorithm() {
  algoViz = new IcpVisualizer('algo-visualizer');
  algoSrcPoints = Models.generateBunny(400);
  const R_init = MathUtils.eulerToMatrix([35, 25, 15]);
  const t_init = [1.0, 0.6, 0.4];
  algoTgtPoints = Models.transformPoints(algoSrcPoints, R_init, t_init, 0.02);
  algoEngine = new IcpEngine();
  algoEngine.setData(algoSrcPoints, algoTgtPoints);
  algoViz.addSourcePoints(algoSrcPoints, 0xff4444, 0.07);
  algoViz.addTargetPoints(algoTgtPoints, 0x4488ff, 0.07);
}

function algoReset() {
  if (algoTimer) clearInterval(algoTimer);
  algoPlaying = false;
  document.getElementById('algo-play-btn').textContent = i18n.t('algo-btn-play');
  algoEngine.reset();
  algoViz.clearSource();
  algoViz.addSourcePoints(algoSrcPoints, 0xff4444, 0.07);
  algoViz.clearMatchLines();
  document.getElementById('algo-iter-display').textContent = '0';
  document.getElementById('algo-error-display').textContent = '—';
}

function algoStep() {
  if (algoEngine.converged) return;
  const result = algoEngine.step();
  algoViz.clearSource();
  algoViz.addSourcePoints(algoEngine.transformedPoints, 0xff4444, 0.07);
  const pairs = algoEngine.correspondences.map(c => [c.source, c.target]);
  algoViz.addMatchLines(pairs, 0x88ff88, 0.25);
  document.getElementById('algo-iter-display').textContent = algoEngine.iteration;
  document.getElementById('algo-error-display').textContent = result.error.toFixed(5);
}

function algoPlay() {
  if (algoPlaying) {
    algoPlaying = false;
    if (algoTimer) clearInterval(algoTimer);
    document.getElementById('algo-play-btn').textContent = i18n.t('algo-btn-play');
    return;
  }
  algoPlaying = true;
  document.getElementById('algo-play-btn').textContent = '⏸';
  algoTimer = setInterval(() => {
    if (algoEngine.converged || algoEngine.iteration >= 50) {
      clearInterval(algoTimer);
      algoPlaying = false;
      document.getElementById('algo-play-btn').textContent = i18n.t('algo-btn-play');
      return;
    }
    algoStep();
  }, 600);
}

function algoRunAll() {
  algoReset();
  const steps = algoEngine.iterate(50);
  let i = 0;
  const runTimer = setInterval(() => {
    if (i >= steps.length) { clearInterval(runTimer); return; }
    algoStep();
    i++;
  }, 300);
}
</script>
```

---

### Task 10: 页面内容 — 第4-5章 + 交互实验室 + 代码 (pages/convergence.html, pages/variants.html, pages/lab.html, pages/code.html)

**Files:**
- Create: `pages/convergence.html`
- Create: `pages/variants.html`
- Create: `pages/lab.html`
- Create: `pages/code.html`

- [ ] **Step 1: 创建 convergence.html**

收敛性分析页，包含误差曲线图和不同初始位置的对比演示。

```html
<!-- pages/convergence.html -->
<div class="chapter-header">
  <div class="chapter-number" data-i18n="conv-chapter">Chapter 4</div>
  <h1 class="chapter-title" data-i18n="conv-title">收敛性分析</h1>
  <p class="chapter-subtitle" data-i18n="conv-subtitle">ICP 保证收敛到局部最小值</p>
</div>

<div class="content-section">
  <h3 data-i18n="conv-monotonic">📈 单调收敛</h3>
  <p data-i18n="conv-monotonic-desc">
    Besl & McKay 证明了 ICP 算法在每次迭代中误差单调递减（非增）。
    这是因为匹配步骤减小了点到点的距离，而最小化步骤进一步减小了均方误差。
  </p>
  <div class="canvas-container" id="conv-visualizer"></div>
</div>

<div class="content-section">
  <h3 data-i18n="conv-local">⚠️ 局部最优问题</h3>
  <p data-i18n="conv-local-desc">
    ICP 保证收敛到目标函数的局部最小值，但不一定是全局最优。
    初始位姿的选择对结果有重大影响。下面尝试不同的初始旋转角度，观察收敛结果：
  </p>
  <div class="control-panel">
    <label data-i18n="conv-init-angle">初始角度偏差：</label>
    <input type="range" id="conv-init-angle" min="5" max="90" value="30">
    <span id="conv-angle-display">30°</span>
    <button onclick="convRun()" data-i18n="conv-run">运行ICP</button>
  </div>
</div>

<script>
i18n.register({
  'conv-chapter': { zh: '第4章', en: 'Chapter 4' },
  'conv-title': { zh: '收敛性分析', en: 'Convergence Analysis' },
  'conv-subtitle': { zh: 'ICP 保证收敛到局部最小值', en: 'ICP guarantees convergence to a local minimum' },
  'conv-monotonic': { zh: '📈 单调收敛', en: '📈 Monotonic Convergence' },
  'conv-monotonic-desc': { zh: 'Besl & McKay 证明了 ICP 算法在每次迭代中误差单调递减（非增）。这是因为匹配步骤减小了点到点的距离，而最小化步骤进一步减小了均方误差。', en: 'Besl & McKay proved that ICP error decreases monotonically (non-increasing) each iteration. The matching step reduces point-to-point distances, and the minimization step further reduces the mean squared error.' },
  'conv-local': { zh: '⚠️ 局部最优问题', en: '⚠️ Local Minimum Problem' },
  'conv-local-desc': { zh: 'ICP 保证收敛到目标函数的局部最小值，但不一定是全局最优。初始位姿的选择对结果有重大影响。', en: 'ICP guarantees convergence to a local minimum of the objective function, but not necessarily the global optimum. Initial pose significantly affects results.' },
  'conv-init-angle': { zh: '初始角度偏差：', en: 'Initial angle offset:' },
  'conv-run': { zh: '运行ICP', en: 'Run ICP' },
});

let convViz = null, convEngine = null, convSrc = null, convTgt = null;

function init_convergence() {
  convViz = new IcpVisualizer('conv-visualizer');
  convSrc = Models.generateSphere(300, 1.5);
  convTgt = Models.transformPoints(convSrc, MathUtils.eulerToMatrix([30, 20, 10]), [0.5, 0.3, 0.2], 0.01);
  convViz.addSourcePoints(convSrc, 0xff4444, 0.07);
  convViz.addTargetPoints(convTgt, 0x4488ff, 0.07);
  document.getElementById('conv-init-angle').addEventListener('input', function() {
    document.getElementById('conv-angle-display').textContent = this.value + '°';
  });
}

function convRun() {
  const angle = parseFloat(document.getElementById('conv-init-angle').value);
  const R_init = MathUtils.eulerToMatrix([angle, angle * 0.7, angle * 0.4]);
  const t_init = [0.8, 0.5, 0.3];
  convEngine = new IcpEngine();
  convEngine.setData(convSrc, convTgt);
  convEngine.setInitialTransform(R_init, t_init);
  convViz.clearSource();
  convViz.addSourcePoints(convEngine.transformedPoints, 0xff4444, 0.07);
  const steps = convEngine.iterate(50);
  let i = 0;
  const timer = setInterval(() => {
    if (i >= steps.length) { clearInterval(timer); return; }
    convViz.clearSource();
    convViz.addSourcePoints(convEngine.history[i] 
      ? MathUtils.applyTransform(convSrc, convEngine.history[i].R, convEngine.history[i].t)
      : convEngine.transformedPoints, 0xff4444, 0.07);
    i++;
  }, 300);
}
</script>
```

- [ ] **Step 2: 创建 variants.html**

```html
<!-- pages/variants.html -->
<div class="chapter-header">
  <div class="chapter-number" data-i18n="var-chapter">Chapter 5</div>
  <h1 class="chapter-title" data-i18n="var-title">变体与扩展</h1>
  <p class="chapter-subtitle" data-i18n="var-subtitle">ICP 家族的多种改进版本</p>
</div>

<div class="content-section">
  <h3 data-i18n="var-plane">Point-to-Plane ICP</h3>
  <p data-i18n="var-plane-desc">Chen & Medioni 提出的变体，使用点到面距离代替点到点距离，在平滑表面上收敛更快。</p>
  <div class="formula-box">\[ \min \sum ((R p_i + t - q_i) \cdot n_i)^2 \]</div>
</div>

<div class="content-section">
  <h3 data-i18n="var-generalized">Generalized ICP</h3>
  <p data-i18n="var-generalized-desc">将 Point-to-Point 和 Point-to-Plane 统一在一个概率框架中。</p>
</div>

<div class="content-section">
  <h3 data-i18n="var-sparse">Sparse ICP</h3>
  <p data-i18n="var-sparse-desc">使用稀疏范数提高对异常值的鲁棒性。</p>
</div>

<script>
i18n.register({
  'var-chapter': { zh: '第5章', en: 'Chapter 5' },
  'var-title': { zh: '变体与扩展', en: 'Variants & Extensions' },
  'var-subtitle': { zh: 'ICP 家族的多种改进版本', en: 'Many improved versions of ICP' },
  'var-plane': { zh: 'Point-to-Plane ICP', en: 'Point-to-Plane ICP' },
  'var-plane-desc': { zh: 'Chen & Medioni 提出的变体，使用点到面距离代替点到点距离，在平滑表面上收敛更快。', en: 'Proposed by Chen & Medioni, uses point-to-plane distance instead of point-to-point. Converges faster on smooth surfaces.' },
  'var-generalized': { zh: 'Generalized ICP', en: 'Generalized ICP' },
  'var-generalized-desc': { zh: '将 Point-to-Point 和 Point-to-Plane 统一在一个概率框架中。', en: 'Unifies Point-to-Point and Point-to-Plane in a probabilistic framework.' },
  'var-sparse': { zh: 'Sparse ICP', en: 'Sparse ICP' },
  'var-sparse-desc': { zh: '使用稀疏范数提高对异常值的鲁棒性。', en: 'Uses sparse norms for robustness against outliers.' },
});

function init_variants() {
  // 3D 对比演示可在此实现
}
</script>
```

- [ ] **Step 3: 创建 lab.html**

交互实验室 — 最复杂的页面，完整的 ICP 实验环境。

```html
<!-- pages/lab.html -->
<div class="chapter-header">
  <div class="chapter-number" data-i18n="lab-badge">Interactive Lab</div>
  <h1 class="chapter-title" data-i18n="lab-title">🎮 交互实验室</h1>
  <p class="chapter-subtitle" data-i18n="lab-subtitle">动手尝试 ICP 算法，调节参数观察效果</p>
</div>

<div class="canvas-container" id="lab-visualizer"></div>

<div class="control-panel">
  <label data-i18n="lab-model">点云模型：</label>
  <select id="lab-model-select">
    <option value="bunny" data-i18n="lab-model-bunny">兔子</option>
    <option value="helix" data-i18n="lab-model-helix">螺旋</option>
    <option value="sphere" data-i18n="lab-model-sphere">球体</option>
  </select>
  <label data-i18n="lab-max-iter">最大迭代：</label>
  <input type="range" id="lab-max-iter" min="5" max="100" value="50">
  <span id="lab-max-iter-display">50</span>
  <button onclick="labRun()" data-i18n="lab-run">▶ 运行ICP</button>
  <button class="secondary" onclick="labReset()" data-i18n="lab-reset">重置</button>
</div>

<div class="split-view">
  <div class="info-card">
    <strong data-i18n="lab-results">📊 结果</strong>
    <div id="lab-results" style="font-size:13px;margin-top:8px;">
      <div data-i18n="lab-iter-count">迭代次数：—</div>
      <div data-i18n="lab-final-error">最终误差：—</div>
      <div data-i18n="lab-converged">是否收敛：—</div>
    </div>
  </div>
  <div class="canvas-container" id="lab-chart" style="height:150px;"></div>
</div>

<script>
i18n.register({
  'lab-badge': { zh: '交互实验室', en: 'Interactive Lab' },
  'lab-title': { zh: '🎮 交互实验室', en: '🎮 Interactive Lab' },
  'lab-subtitle': { zh: '动手尝试 ICP 算法，调节参数观察效果', en: 'Experiment with ICP algorithm, adjust parameters and observe effects' },
  'lab-model': { zh: '点云模型：', en: 'Point Cloud:' },
  'lab-model-bunny': { zh: '兔子', en: 'Bunny' },
  'lab-model-helix': { zh: '螺旋', en: 'Helix' },
  'lab-model-sphere': { zh: '球体', en: 'Sphere' },
  'lab-max-iter': { zh: '最大迭代：', en: 'Max Iter:' },
  'lab-run': { zh: '▶ 运行ICP', en: '▶ Run ICP' },
  'lab-reset': { zh: '重置', en: 'Reset' },
  'lab-results': { zh: '📊 结果', en: '📊 Results' },
  'lab-iter-count': { zh: '迭代次数：—', en: 'Iterations: —' },
  'lab-final-error': { zh: '最终误差：—', en: 'Final Error: —' },
  'lab-converged': { zh: '是否收敛：—', en: 'Converged: —' },
});

let labViz = null, labEngine = null, labSrc = null, labTgt = null;

function init_lab() {
  labViz = new IcpVisualizer('lab-visualizer');
  document.getElementById('lab-max-iter').addEventListener('input', function() {
    document.getElementById('lab-max-iter-display').textContent = this.value;
  });
  document.getElementById('lab-model-select').addEventListener('change', labReset);
  labReset();
}

function getLabModel(name) {
  switch(name) {
    case 'helix': return Models.generateHelix(400);
    case 'sphere': return Models.generateSphere(400, 1.5);
    default: return Models.generateBunny(400);
  }
}

function labReset() {
  if (labViz) {
    const modelName = document.getElementById('lab-model-select').value;
    labSrc = getLabModel(modelName);
    const R_gt = MathUtils.eulerToMatrix([30, 20, 15]);
    const t_gt = [1.0, 0.6, 0.4];
    labTgt = Models.transformPoints(labSrc, R_gt, t_gt, 0.02);
    labEngine = new IcpEngine();
    labEngine.setData(labSrc, labTgt);
    labViz.clearSource();
    labViz.addSourcePoints(labSrc, 0xff4444, 0.07);
    labViz.addTargetPoints(labTgt, 0x4488ff, 0.07);
    labViz.clearMatchLines();
    document.getElementById('lab-results').innerHTML = `
      <div>${i18n.t('lab-iter-count')}</div>
      <div>${i18n.t('lab-final-error')}</div>
      <div>${i18n.t('lab-converged')}</div>
    `;
  }
}

function labRun() {
  const maxIter = parseInt(document.getElementById('lab-max-iter').value);
  labEngine.reset();
  labViz.clearSource();
  labViz.addSourcePoints(labSrc, 0xff4444, 0.07);
  const steps = labEngine.iterate(maxIter);
  let i = 0;
  const timer = setInterval(() => {
    if (i >= steps.length) { clearInterval(timer); return; }
    const s = steps[i];
    labViz.clearSource();
    labViz.addSourcePoints(labEngine.transformedPoints, 0xff4444, 0.07);
    labViz.clearMatchLines();
    if (labEngine.history[i]) {
      const h = labEngine.history[i];
      const pairs = h.correspondences.map(c => [c.source, c.target]);
      labViz.addMatchLines(pairs, 0x88ff88, 0.25);
    }
    i++;
  }, 400);
  
  // 等待完成后显示结果
  setTimeout(() => {
    const last = steps[steps.length - 1];
    document.getElementById('lab-results').innerHTML = `
      <div>${i18n.t('lab-iter-count').split('—')[0]} ${last.iteration}</div>
      <div>${i18n.t('lab-final-error').split('—')[0]} ${last.error.toFixed(6)}</div>
      <div>${i18n.t('lab-converged').split('—')[0]} ${last.converged ? '✅ Yes' : '❌ No'}</div>
    `;
  }, steps.length * 400 + 100);
}
</script>
```

- [ ] **Step 4: 创建 code.html**

```html
<!-- pages/code.html -->
<div class="chapter-header">
  <div class="chapter-number" data-i18n="code-badge">Implementation</div>
  <h1 class="chapter-title" data-i18n="code-title">💻 代码实现</h1>
  <p class="chapter-subtitle" data-i18n="code-subtitle">Python 和 JavaScript 完整实现</p>
</div>

<div class="content-section">
  <h3 data-i18n="code-pseudocode">📋 伪代码</h3>
  <div class="code-block">
function ICP(source, target, maxIterations):
    R = I, t = 0
    for iter in range(maxIterations):
        correspondences = []
        for p in source:
            q = findClosestPoint(p, target)
            correspondences.append((p, q))
        
        R_new, t_new = minimizeError(correspondences)
        
        source = R_new * source + t_new
        R = R_new * R
        t = R_new * t + t_new
        
        if errorChange &lt; threshold:
            break
    
    return R, t
  </div>
</div>

<div class="content-section">
  <h3 data-i18n="code-python">🐍 Python 实现</h3>
  <div class="code-block">
import numpy as np

def icp(source, target, max_iter=50, tol=1e-6):
    """Iterative Closest Point algorithm"""
    src = source.copy()
    R = np.eye(3)
    t = np.zeros(3)
    
    for i in range(max_iter):
        # 1. Find nearest neighbors
        tree = KDTree(target)
        distances, indices = tree.query(src)
        
        # 2. Compute centroids
        P = src
        Q = target[indices]
        mu_P = np.mean(P, axis=0)
        mu_Q = np.mean(Q, axis=0)
        
        # 3. Cross-covariance
        H = (P - mu_P).T @ (Q - mu_Q)
        
        # 4. SVD for optimal rotation
        U, _, Vt = np.linalg.svd(H)
        R_new = Vt.T @ U.T
        
        # 5. Compute translation
        t_new = mu_Q - R_new @ mu_P
        
        # 6. Apply transform
        src = (R_new @ src.T).T + t_new
        R = R_new @ R
        t = R_new @ t + t_new
        
        # 7. Check convergence
        if i > 0 and abs(prev_error - distances.mean()) &lt; tol:
            break
        prev_error = distances.mean()
    
    return R, t
  </div>
</div>

<script>
i18n.register({
  'code-badge': { zh: '代码实现', en: 'Implementation' },
  'code-title': { zh: '💻 代码实现', en: '💻 Code Implementation' },
  'code-subtitle': { zh: 'Python 和 JavaScript 完整实现', en: 'Python and JavaScript implementation' },
  'code-pseudocode': { zh: '📋 伪代码', en: '📋 Pseudocode' },
  'code-python': { zh: '🐍 Python 实现', en: '🐍 Python Implementation' },
});
</script>
```

---

### Task 11: 集成测试与最终验证

- [ ] **Step 1: 验证所有页面加载**

Run: 启动 HTTP 服务器，依次导航到每个页面，确认无 JS 报错。

- [ ] **Step 2: 验证双语切换**

点击语言切换按钮，确认所有页面的文本切换正确。

- [ ] **Step 3: 验证 3D 可视化**

确认每个页面的 Three.js 场景正常渲染，OrbitControls 正常工作。

- [ ] **Step 4: 验证 ICP 算法**

在算法页面和实验室页面验证 ICP 迭代是否正确执行，匹配线是否显示。
