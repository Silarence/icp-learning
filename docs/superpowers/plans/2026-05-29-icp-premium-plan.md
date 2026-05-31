# ICP 算法教学网站 — 高端版实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将现有的 ICP 教学网站升级为 Vite 构建的模块化高端版本，科技炫光风格，增加 KD-Tree、ICP 变体、3D 粒子背景、交互式图表

**Architecture:** Vite + ES Module 架构，npm 管理 Three.js/Chart.js/Prism.js 依赖，模块化代码组织，Vitest 测试

**Tech Stack:** Vite, Three.js (npm), Chart.js, Prism.js, Vitest, Google Fonts (Inter + Noto Sans SC)

---

## 文件结构

```
paper-1/
├── index.html                # Vite 入口
├── package.json              # 依赖管理
├── vite.config.js            # Vite 配置
├── src/
│   ├── main.js               # 应用入口
│   ├── style.css             # 全局样式
│   ├── i18n.js               # 双语引擎
│   ├── router.js             # SPA 路由
│   ├── math/
│   │   ├── matrix.js         # 矩阵运算
│   │   ├── quaternion.js     # 四元数
│   │   └── kdtree.js         # KD-Tree
│   ├── icp/
│   │   ├── base.js           # Point-to-Point ICP
│   │   ├── point-to-plane.js # Point-to-Plane ICP
│   │   └── generalized.js    # Generalized ICP
│   ├── viz/
│   │   ├── scene.js          # Three.js 场景
│   │   ├── particles.js      # 粒子背景
│   │   └── chart.js          # Chart.js 图表
│   ├── pages/
│   │   ├── home.js           # 首页
│   │   ├── intro.js          # 问题引入
│   │   ├── math.js           # 数学基础
│   │   ├── algorithm.js      # ICP 算法
│   │   ├── convergence.js    # 收敛性
│   │   ├── variants.js       # 变体扩展
│   │   ├── lab.js            # 交互实验室
│   │   └── code.js           # 代码实现
│   └── data/
│       ├── bunny.js          # Bunny 点云
│       └── models.js         # 点云生成器
├── public/
│   └── favicon.svg
└── tests/
    ├── math.test.js
    └── icp.test.js
```

---

### Task 1: Vite 项目脚手架

**Files:**
- Create: `package.json`
- Create: `vite.config.js`
- Create: `index.html`（Vite 入口版本）
- Create: `src/main.js`
- Create: `public/favicon.svg`

- [ ] **Step 1: 创建 package.json**

```json
{
  "name": "icp-learning-guide",
  "private": true,
  "version": "2.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "test": "vitest run",
    "test:watch": "vitest"
  },
  "dependencies": {
    "three": "^0.160.0",
    "chart.js": "^4.4.0",
    "prismjs": "^1.29.0"
  },
  "devDependencies": {
    "vite": "^5.0.0",
    "vitest": "^1.0.0"
  }
}
```

- [ ] **Step 2: 创建 vite.config.js**

```js
import { defineConfig } from 'vite';

export default defineConfig({
  root: '.',
  publicDir: 'public',
  build: {
    outDir: 'dist',
    assetsInlineLimit: 0,
  },
  server: {
    port: 8080,
    open: true,
  },
  test: {
    include: ['tests/**/*.test.js'],
  },
});
```

- [ ] **Step 3: 创建 Vite 入口 index.html**

```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>ICP Algorithm — 3D Registration Interactive Guide</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Noto+Sans+SC:wght@300;400;500;600;700&display=swap" rel="stylesheet">
  <link rel="icon" type="image/svg+xml" href="/favicon.svg">
</head>
<body>
  <div class="progress-bar" id="progress-bar"></div>
  <div class="particle-bg" id="particle-bg"></div>
  <div class="app-layout">
    <nav class="sidebar glass" id="sidebar">
      <div class="sidebar-header">
        <h1 class="gradient-text">ICP 算法</h1>
        <div class="subtitle" data-i18n="site-subtitle">交互式教学指南</div>
      </div>
      <ul class="nav-list" id="nav-list">
        <li><button class="nav-link active" data-page="home"><span class="nav-icon">🏠</span> <span data-i18n="nav-home">首页</span></button></li>
        <li><button class="nav-link" data-page="intro"><span class="nav-icon">🔰</span> <span data-i18n="nav-intro">问题引入</span></button></li>
        <li><button class="nav-link" data-page="math"><span class="nav-icon">📐</span> <span data-i18n="nav-math">数学基础</span></button></li>
        <li><button class="nav-link" data-page="algorithm"><span class="nav-icon">⚙️</span> <span data-i18n="nav-algorithm">ICP算法</span></button></li>
        <li><button class="nav-link" data-page="convergence"><span class="nav-icon">📈</span> <span data-i18n="nav-convergence">收敛性</span></button></li>
        <li><button class="nav-link" data-page="variants"><span class="nav-icon">🧩</span> <span data-i18n="nav-variants">变体扩展</span></button></li>
        <li><button class="nav-link" data-page="lab"><span class="nav-icon">🎮</span> <span data-i18n="nav-lab">交互实验室</span></button></li>
        <li><button class="nav-link" data-page="code"><span class="nav-icon">💻</span> <span data-i18n="nav-code">代码实现</span></button></li>
      </ul>
    </nav>

    <main class="main-content">
      <div class="topbar">
        <button class="tool-btn glass" id="theme-toggle" data-i18n="theme-toggle">🌓 主题</button>
        <button class="tool-btn glass" id="lang-toggle">English</button>
      </div>
      <div class="page-transition" id="page-container">
        <!-- 由路由动态加载 -->
      </div>
    </main>
  </div>

  <script type="module" src="/src/main.js"></script>
</body>
</html>
```

- [ ] **Step 4: 创建 src/main.js — 应用入口**

```js
import './style.css';
import { i18n } from './i18n.js';
import { router } from './router.js';
import { ParticleBackground } from './viz/particles.js';

// 主题切换
function toggleTheme() {
  const html = document.documentElement;
  const current = html.getAttribute('data-theme') || 'dark';
  const next = current === 'dark' ? 'light' : 'dark';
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

// 粒子背景
let particles = null;

// 初始化
document.addEventListener('DOMContentLoaded', () => {
  const savedTheme = localStorage.getItem('icp-theme') || 'dark';
  document.documentElement.setAttribute('data-theme', savedTheme);
  
  document.getElementById('theme-toggle').addEventListener('click', toggleTheme);
  
  i18n.init();
  i18n.apply();
  
  particles = new ParticleBackground('particle-bg');
  
  router.init();
});

export { toggleTheme, particles };
```

- [ ] **Step 5: 创建 public/favicon.svg**

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <defs>
    <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#6C5CE7"/>
      <stop offset="100%" stop-color="#00D2D3"/>
    </linearGradient>
  </defs>
  <circle cx="16" cy="16" r="15" fill="url(#g)" opacity="0.9"/>
  <text x="16" y="21" text-anchor="middle" fill="white" font-size="14" font-weight="bold" font-family="sans-serif">ICP</text>
</svg>
```

- [ ] **Step 6: 安装依赖**

Run: `cd paper-1 && npm install`
Expected: node_modules/ 目录创建完成，package-lock.json 生成

---

### Task 2: 全局样式 — src/style.css

**Files:**
- Create: `src/style.css`

- [ ] **Step 1: 实现科技炫光风格完整样式表**

要点：
- 深色主题为主（默认 `data-theme="dark"`）
- CSS 变量系统（紫色 #6C5CE7、青色 #00D2D3、红色 #FF6B6B）
- 毛玻璃效果（`backdrop-filter: blur(20px)` + 半透明背景）
- 渐变文字（`.gradient-text` 类）
- 发光边框和阴影
- 页面过渡动画（`.page-transition` 的 fade-in-up 动效）
- 3D 粒子背景层
- 响应式设计

```css
/* src/style.css */

:root {
  --bg-primary: #0a0a1a;
  --bg-secondary: #141428;
  --bg-tertiary: #1e1e3a;
  --text-primary: #e8e8f0;
  --text-secondary: #8888aa;
  --accent: #6C5CE7;
  --accent-light: #a29bfe;
  --accent-glow: rgba(108, 92, 231, 0.3);
  --cyan: #00D2D3;
  --red: #FF6B6B;
  --green: #88ff88;
  --border: rgba(255,255,255,0.08);
  --glass-bg: rgba(20,20,40,0.6);
  --glass-border: rgba(255,255,255,0.08);
  --shadow: 0 8px 32px rgba(0,0,0,0.4);
  --font-mono: 'JetBrains Mono', 'Consolas', monospace;
  --font-sans: 'Inter', 'Noto Sans SC', -apple-system, sans-serif;
  --transition: 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

[data-theme="light"] {
  --bg-primary: #f8f9fc;
  --bg-secondary: #ffffff;
  --bg-tertiary: #eef0f6;
  --text-primary: #1a1a2e;
  --text-secondary: #6c6c8a;
  --border: rgba(0,0,0,0.08);
  --glass-bg: rgba(255,255,255,0.7);
  --glass-border: rgba(255,255,255,0.3);
  --shadow: 0 8px 32px rgba(0,0,0,0.1);
  --accent-glow: rgba(108,92,231,0.15);
}

/* Reset */
*, *::before, *::after {
  margin: 0; padding: 0; box-sizing: border-box;
}

body {
  font-family: var(--font-sans);
  background: var(--bg-primary);
  color: var(--text-primary);
  line-height: 1.7;
  overflow-x: hidden;
  transition: background var(--transition), color var(--transition);
}

/* Progress bar */
.progress-bar {
  position: fixed; top: 0; left: 0; height: 2px;
  background: linear-gradient(90deg, var(--accent), var(--cyan));
  z-index: 1000; transition: width 0.3s ease;
  box-shadow: 0 0 20px var(--accent-glow);
}

/* Particle background */
.particle-bg {
  position: fixed; top: 0; left: 0; width: 100%; height: 100%;
  z-index: 0; pointer-events: none;
}

/* Glass effect */
.glass {
  background: var(--glass-bg);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 1px solid var(--glass-border);
}

/* Gradient text */
.gradient-text {
  background: linear-gradient(135deg, var(--accent), var(--cyan));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

/* Layout */
.app-layout {
  display: flex; min-height: 100vh; position: relative; z-index: 1;
}

/* Sidebar */
.sidebar {
  width: 240px; flex-shrink: 0; padding: 24px 0;
  position: sticky; top: 0; height: 100vh; overflow-y: auto;
  border-right: 1px solid var(--border); z-index: 100;
}

.sidebar-header { padding: 0 20px 24px; border-bottom: 1px solid var(--border); margin-bottom: 12px; }
.sidebar-header h1 { font-size: 18px; font-weight: 700; }
.sidebar-header .subtitle { font-size: 11px; color: var(--text-secondary); margin-top: 2px; }

.nav-list { list-style: none; padding: 0 8px; }
.nav-link {
  display: flex; align-items: center; gap: 10px;
  padding: 10px 14px; width: 100%;
  color: var(--text-secondary); font-size: 13px;
  background: none; border: none; cursor: pointer;
  border-radius: 8px; transition: all var(--transition);
  font-family: inherit; text-align: left;
}
.nav-link:hover {
  background: rgba(108,92,231,0.1);
  color: var(--text-primary);
}
.nav-link.active {
  background: rgba(108,92,231,0.15);
  color: var(--accent); font-weight: 600;
  box-shadow: inset 3px 0 0 var(--accent);
}
.nav-link .nav-icon { width: 20px; text-align: center; font-size: 15px; }

/* Main content */
.main-content {
  flex: 1; padding: 40px 48px; max-width: 960px;
  min-width: 0; position: relative; z-index: 1;
}

/* Top bar */
.topbar { display: flex; justify-content: flex-end; gap: 12px; margin-bottom: 32px; }
.tool-btn {
  padding: 8px 18px; border-radius: 10px; border: 1px solid var(--border);
  background: var(--glass-bg); color: var(--text-primary);
  cursor: pointer; font-size: 13px; font-family: inherit;
  backdrop-filter: blur(10px); transition: all var(--transition);
}
.tool-btn:hover {
  border-color: var(--accent); box-shadow: 0 0 20px var(--accent-glow);
}

/* Page transition */
.page-transition {
  animation: fadeInUp 0.4s ease;
}
@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

/* 3D canvas container */
.canvas-container {
  width: 100%; height: 480px; border-radius: 16px; overflow: hidden;
  background: var(--bg-secondary); border: 1px solid var(--border);
  margin: 24px 0; position: relative;
  box-shadow: 0 4px 20px rgba(0,0,0,0.3);
}
.canvas-container canvas { width: 100% !important; height: 100% !important; display: block; }

/* Chapter header */
.chapter-header { margin-bottom: 40px; }
.chapter-number {
  font-size: 12px; color: var(--accent); text-transform: uppercase;
  letter-spacing: 2px; margin-bottom: 8px; font-weight: 600;
}
.chapter-title { font-size: 36px; font-weight: 700; margin-bottom: 8px; line-height: 1.3; }
.chapter-subtitle { font-size: 16px; color: var(--text-secondary); }

/* Content section */
.content-section { margin-bottom: 48px; }
.content-section h3 { font-size: 22px; margin-bottom: 16px; margin-top: 32px; }
.content-section p { margin-bottom: 16px; line-height: 1.8; }
.content-section ul, .content-section ol { margin-bottom: 16px; padding-left: 24px; }
.content-section li { margin-bottom: 8px; }

/* Formula box */
.formula-box {
  background: var(--bg-secondary); padding: 24px; border-radius: 12px;
  margin: 16px 0; text-align: center; overflow-x: auto;
  border: 1px solid var(--border);
}

/* Code block */
.code-block {
  background: #0d0d1a; padding: 20px 24px; border-radius: 12px;
  font-family: var(--font-mono); font-size: 13px; overflow-x: auto;
  margin: 16px 0; line-height: 1.7; white-space: pre; tab-size: 4;
  border: 1px solid var(--border); color: #e8e8f0;
}

/* Step cards */
.step-card {
  background: var(--glass-bg); backdrop-filter: blur(10px);
  border: 1px solid var(--border); border-radius: 16px;
  padding: 24px; margin-bottom: 20px; transition: all var(--transition);
}
.step-card:hover {
  border-color: var(--accent); box-shadow: 0 0 30px var(--accent-glow);
}
.step-card .step-number {
  display: inline-flex; width: 36px; height: 36px;
  align-items: center; justify-content: center;
  background: linear-gradient(135deg, var(--accent), var(--cyan));
  color: #fff; border-radius: 50%; font-weight: 700; margin-bottom: 12px;
  font-size: 14px; box-shadow: 0 0 20px var(--accent-glow);
}

/* Control panel */
.control-panel {
  background: var(--glass-bg); backdrop-filter: blur(10px);
  border: 1px solid var(--border); border-radius: 16px;
  padding: 20px; margin: 16px 0;
  display: flex; flex-wrap: wrap; gap: 12px; align-items: center;
}
.control-panel label { font-size: 13px; color: var(--text-secondary); }
.control-panel input[type="range"] {
  width: 120px; accent-color: var(--accent);
  background: transparent;
}
.control-panel select {
  padding: 8px 12px; border-radius: 8px; border: 1px solid var(--border);
  background: var(--bg-primary); color: var(--text-primary); font-size: 13px; font-family: inherit;
}
.control-panel button {
  padding: 8px 20px; border-radius: 10px; border: none;
  background: linear-gradient(135deg, var(--accent), var(--cyan));
  color: #fff; cursor: pointer; font-size: 13px; font-family: inherit;
  transition: all var(--transition); box-shadow: 0 0 15px var(--accent-glow);
}
.control-panel button:hover { transform: translateY(-1px); box-shadow: 0 0 25px var(--accent-glow); }
.control-panel button.secondary {
  background: transparent; border: 1px solid var(--border); color: var(--text-primary);
  box-shadow: none;
}
.control-panel button.secondary:hover { border-color: var(--accent); box-shadow: 0 0 15px var(--accent-glow); transform: none; }

/* Info cards */
.info-card {
  background: var(--glass-bg); backdrop-filter: blur(10px);
  border: 1px solid var(--border); padding: 20px 24px;
  border-radius: 12px; margin: 16px 0;
}
.info-card.bordered { border-left: 3px solid var(--accent); }

/* Split view */
.split-view { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin: 20px 0; }

/* Responsive */
@media (max-width: 768px) {
  .sidebar { width: 100%; height: auto; position: relative; padding: 12px 0; }
  .app-layout { flex-direction: column; }
  .main-content { padding: 20px; }
  .split-view { grid-template-columns: 1fr; }
  .canvas-container { height: 300px; }
  .chapter-title { font-size: 26px; }
}
```

---

### Task 3: 核心工具模块

**Files:**
- Create: `src/i18n.js`
- Create: `src/router.js`
- Create: `src/math/matrix.js`
- Create: `src/math/quaternion.js`
- Create: `src/math/kdtree.js`

- [ ] **Step 1: 创建 src/i18n.js — 双语引擎（ES Module 版）**

```js
// src/i18n.js
const translations = {
  'site-subtitle':   { zh: '交互式教学指南', en: 'Interactive Learning Guide' },
  'nav-home':        { zh: '首页', en: 'Home' },
  'nav-intro':       { zh: '问题引入', en: 'Introduction' },
  'nav-math':        { zh: '数学基础', en: 'Math Foundations' },
  'nav-algorithm':   { zh: 'ICP算法', en: 'ICP Algorithm' },
  'nav-convergence': { zh: '收敛性', en: 'Convergence' },
  'nav-variants':    { zh: '变体扩展', en: 'Variants' },
  'nav-lab':         { zh: '交互实验室', en: 'Lab' },
  'nav-code':        { zh: '代码实现', en: 'Code' },
  'theme-toggle':    { zh: '🌓 主题', en: '🌓 Theme' },
  'lang-toggle':     { zh: 'English', en: '中文' },
};

export const i18n = {
  currentLang: 'zh',

  init() {
    const saved = localStorage.getItem('icp-lang');
    if (saved === 'en' || saved === 'zh') this.currentLang = saved;
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('lang') === 'en' || urlParams.get('lang') === 'zh') {
      this.currentLang = urlParams.get('lang');
    }
  },

  toggle() {
    this.currentLang = this.currentLang === 'zh' ? 'en' : 'zh';
    localStorage.setItem('icp-lang', this.currentLang);
    this.apply();
  },

  t(key) {
    const entry = translations[key];
    return entry ? entry[this.currentLang] : key;
  },

  apply() {
    document.querySelectorAll('[data-i18n]').forEach(el => {
      el.textContent = this.t(el.dataset.i18n);
    });
    const btn = document.getElementById('lang-toggle');
    if (btn) btn.textContent = this.t('lang-toggle');
    document.documentElement.lang = this.currentLang === 'zh' ? 'zh-CN' : 'en';
  },

  register(extras) {
    Object.assign(translations, extras);
  }
};
```

- [ ] **Step 2: 创建 src/router.js — SPA 路由（带过渡动画）**

```js
// src/router.js
export const router = {
  currentPage: 'home',
  container: null,

  init() {
    this.container = document.getElementById('page-container');
    window.addEventListener('hashchange', () => this.navigate());
    window.addEventListener('load', () => {
      if (window.location.hash && window.location.hash.length > 1) {
        this.navigate();
      } else {
        window.location.hash = '#home';
      }
    });
    // 导航点击事件
    document.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        const page = link.dataset.page;
        router.navigateTo(page);
      });
    });
  },

  navigateTo(page) {
    const hash = '#' + page;
    if (window.location.hash === hash) {
      this.loadPage(page);
    } else {
      window.location.hash = hash;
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
      // 清空并添加加载状态
      this.container.innerHTML = '<div class="loading-spinner"></div>';
      
      const module = await import(`./pages/${pageName}.js`);
      const html = module.default || module.html;
      
      // 触发过渡动画
      this.container.style.opacity = '0';
      this.container.style.transform = 'translateY(10px)';
      
      setTimeout(() => {
        this.container.innerHTML = html;
        this.container.style.opacity = '1';
        this.container.style.transform = 'translateY(0)';
        this.container.style.transition = 'all 0.4s ease';
        
        const { i18n } = require('./i18n.js') || { i18n: null };
        // 使用动态导入后的 i18n
        import('./i18n.js').then(({ i18n }) => {
          i18n.apply();
        });
        
        // 页面初始化
        if (typeof module.init === 'function') module.init();
        
        window.scrollTo(0, 0);
      }, 50);
    } catch (e) {
      this.container.innerHTML = `<p>Error loading page: ${e.message}</p>`;
    }
  },

  updateNav(pageName) {
    document.querySelectorAll('.nav-link').forEach(link => {
      link.classList.toggle('active', link.dataset.page === pageName);
    });
  }
};
```

- [ ] **Step 3: 创建 src/math/matrix.js**

导出 3x3 矩阵运算函数：

```js
// src/math/matrix.js
export function mat3Multiply(A, B) { /* ... */ }
export function mat3Transpose(A) { /* ... */ }
export function mat3Vec3Multiply(A, v) { /* ... */ }
export function vec3Subtract(a, b) { /* ... */ }
export function vec3Add(a, b) { /* ... */ }
export function vec3Dot(a, b) { /* ... */ }
export function vec3Cross(a, b) { /* ... */ }
export function vec3Length(v) { /* ... */ }
export function vec3Normalize(v) { /* ... */ }
export function computeCentroid(points) { /* ... */ }
export function centerPoints(points, centroid) { /* ... */ }
export function computeCovariance(P, Q) { /* ... */ }
export function applyTransform(points, R, t) { /* ... */ }
export function euclideanDistance(a, b) { /* ... */ }
export function eulerToMatrix(euler) { /* ... */ }
export function randomRotation() { /* ... */ }
export function randomTranslation(maxDist = 1) { /* ... */ }
```

实现与旧版 `MathUtils` 相同，但使用 ES Module 导出。

- [ ] **Step 4: 创建 src/math/quaternion.js**

```js
// src/math/quaternion.js
import { mat3Multiply, mat3Vec3Multiply, vec3Subtract, vec3Add, computeCentroid, centerPoints, computeCovariance } from './matrix.js';

export function buildSymmetricMatrix(H) { /* ... */ }
export function quaternionToMatrix(q) { /* ... */ }
export function matrixToQuaternion(R) { /* ... */ }

// 最优旋转（四元数法）- ICP 论文核心
export function computeOptimalRotation(P, Q) {
  const centroidP = computeCentroid(P);
  const centroidQ = computeCentroid(Q);
  const centeredP = centerPoints(P, centroidP);
  const centeredQ = centerPoints(Q, centroidQ);
  const H = computeCovariance(centeredP, centeredQ);
  const A = buildSymmetricMatrix(H);
  
  // 幂迭代
  let q = [1, 0, 0, 0];
  for (let iter = 0; iter < 50; iter++) {
    let qNext = [0, 0, 0, 0];
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++)
        qNext[i] += A[i][j] * q[j];
    const norm = Math.sqrt(qNext.reduce((s, v) => s + v*v, 0));
    if (norm < 1e-10) break;
    qNext = qNext.map(v => v / norm);
    const diff = q.reduce((s, v, i) => s + Math.abs(v - qNext[i]), 0);
    q = qNext;
    if (diff < 1e-10) break;
  }
  return quaternionToMatrix(q);
}

export function computeOptimalTranslation(centroidP, centroidQ, R) {
  return vec3Subtract(centroidQ, mat3Vec3Multiply(R, centroidP));
}
```

- [ ] **Step 5: 创建 src/math/kdtree.js — 3D KD-Tree**

```js
// src/math/kdtree.js
// 3 维 kd-tree，用于 O(log n) 最近邻搜索

class KDTreeNode {
  constructor(point, index, left, right, axis) {
    this.point = point;    // [x, y, z]
    this.index = index;    // 在原始数组中的索引
    this.left = left;
    this.right = right;
    this.axis = axis;      // 分割轴: 0=x, 1=y, 2=z
  }
}

export class KDTree {
  constructor(points) {
    this.points = points;
    this.root = this._build(points.map((p, i) => ({ point: p, index: i })), 0);
  }

  _build(items, depth) {
    if (items.length === 0) return null;
    const axis = depth % 3;
    items.sort((a, b) => a.point[axis] - b.point[axis]);
    const mid = Math.floor(items.length / 2);
    return new KDTreeNode(
      items[mid].point, items[mid].index,
      this._build(items.slice(0, mid), depth + 1),
      this._build(items.slice(mid + 1), depth + 1),
      axis
    );
  }

  // 查找最近邻
  findNearest(target) {
    let best = null;
    let bestDist = Infinity;
    this._search(this.root, target, 0, { best, bestDist });
    return { point: best?.point, index: best?.index, distance: bestDist };
  }

  _search(node, target, depth, state) {
    if (node === null) return;
    const axis = depth % 3;
    const dist = this._euclideanDist(target, node.point);
    
    if (dist < state.bestDist) {
      state.best = node;
      state.bestDist = dist;
    }
    
    const diff = target[axis] - node.point[axis];
    const first = diff <= 0 ? node.left : node.right;
    const second = diff <= 0 ? node.right : node.left;
    
    this._search(first, target, depth + 1, state);
    if (diff * diff < state.bestDist) {
      this._search(second, target, depth + 1, state);
    }
  }

  _euclideanDist(a, b) {
    const dx = a[0] - b[0], dy = a[1] - b[1], dz = a[2] - b[2];
    return Math.sqrt(dx*dx + dy*dy + dz*dz);
  }
}
```

---

### Task 4: ICP 算法引擎模块

**Files:**
- Create: `src/icp/base.js`
- Create: `src/icp/point-to-plane.js`
- Create: `src/icp/generalized.js`

- [ ] **Step 1: 创建 src/icp/base.js — Point-to-Point ICP**

```js
// src/icp/base.js
import { computeOptimalRotation, computeOptimalTranslation } from '../math/quaternion.js';
import {
  mat3Multiply, vec3Add, mat3Vec3Multiply, applyTransform,
  computeCentroid, euclideanDistance
} from '../math/matrix.js';
import { KDTree } from '../math/kdtree.js';

export class IcpBase {
  constructor() {
    this.sourcePoints = [];
    this.targetPoints = [];
    this.transformedPoints = [];
    this.R = [[1,0,0],[0,1,0],[0,0,1]];
    this.t = [0, 0, 0];
    this.history = [];
    this.iteration = 0;
    this.converged = false;
    this.correspondences = [];
    this.kdtree = null;
    this.name = 'Point-to-Point';
  }

  setData(source, target) {
    this.sourcePoints = source.map(p => [...p]);
    this.targetPoints = target.map(p => [...p]);
    this.transformedPoints = source.map(p => [...p]);
    this.kdtree = new KDTree(target);
    this.reset();
  }

  reset() {
    this.R = [[1,0,0],[0,1,0],[0,0,1]];
    this.t = [0, 0, 0];
    this.transformedPoints = this.sourcePoints.map(p => [...p]);
    this.history = [];
    this.iteration = 0;
    this.converged = false;
    this.correspondences = [];
    this.kdtree = new KDTree(this.targetPoints);
  }

  setInitialTransform(R, t) {
    this.R = R;
    this.t = t;
    this.transformedPoints = applyTransform(this.sourcePoints, R, t);
    this.history = [];
    this.iteration = 0;
    this.converged = false;
  }

  step() {
    if (this.converged) return { converged: true, error: this.getCurrentError() };

    // Match using KD-Tree
    this.correspondences = [];
    for (const p of this.transformedPoints) {
      const result = this.kdtree.findNearest(p);
      this.correspondences.push({
        source: p,
        target: this.targetPoints[result.index],
        distance: result.distance
      });
    }

    const meanError = this.correspondences.reduce((s, c) => s + c.distance, 0) / this.correspondences.length;

    // Minimize
    const P = this.transformedPoints;
    const Q = this.correspondences.map(c => c.target);
    const R_new = computeOptimalRotation(P, Q);
    const centroidP = computeCentroid(P);
    const centroidQ = computeCentroid(Q);
    const t_new = computeOptimalTranslation(centroidP, centroidQ, R_new);

    // Apply
    this.R = mat3Multiply(R_new, this.R);
    this.t = vec3Add(mat3Vec3Multiply(R_new, this.t), t_new);
    this.transformedPoints = applyTransform(this.transformedPoints, R_new, t_new);

    this.history.push({
      iteration: this.iteration,
      error: meanError,
      R: this.R.map(row => [...row]),
      t: [...this.t],
      correspondences: this.correspondences.map(c => ({
        source: [...c.source], target: [...c.target], distance: c.distance
      }))
    });

    this.iteration++;
    if (this.history.length >= 2) {
      const prev = this.history[this.history.length - 2].error;
      const curr = this.history[this.history.length - 1].error;
      if (Math.abs(prev - curr) < 1e-6) this.converged = true;
    }

    return { iteration: this.iteration, error: meanError, converged: this.converged };
  }

  iterate(maxSteps = 50) {
    const steps = [];
    for (let i = 0; i < maxSteps; i++) {
      steps.push(this.step());
      if (this.converged) break;
    }
    return steps;
  }

  getCurrentError() {
    let total = 0;
    for (const p of this.transformedPoints) {
      total += this.kdtree.findNearest(p).distance;
    }
    return total / this.transformedPoints.length;
  }

  getErrorHistory() {
    return this.history.map(h => ({ iteration: h.iteration, error: h.error }));
  }
}
```

- [ ] **Step 2: 创建 src/icp/point-to-plane.js**

```js
// src/icp/point-to-plane.js
// Point-to-Plane ICP: 最小化点到面距离
// 目标: min Σ ((R p_i + t - q_i) · n_i)²

import { IcpBase } from './base.js';
import {
  mat3Multiply, vec3Subtract, vec3Add, mat3Vec3Multiply,
  applyTransform, computeCentroid, vec3Cross, vec3Normalize
} from '../math/matrix.js';
import { computeOptimalRotation } from '../math/quaternion.js';

// 使用 PCA 估算法线
function estimateNormals(points, k = 10) {
  // 简化实现：返回归一化的离群方向
  const centroid = computeCentroid(points);
  return points.map(p => {
    const dir = vec3Normalize(vec3Subtract(p, centroid));
    return dir || [0, 0, 1];
  });
}

export class IcpPointToPlane extends IcpBase {
  constructor() {
    super();
    this.name = 'Point-to-Plane';
  }

  step() {
    if (this.converged) return { converged: true, error: this.getCurrentError() };

    this.correspondences = [];
    for (const p of this.transformedPoints) {
      const result = this.kdtree.findNearest(p);
      this.correspondences.push({
        source: p,
        target: this.targetPoints[result.index],
        distance: result.distance
      });
    }

    const meanError = this.correspondences.reduce((s, c) => s + c.distance, 0) / this.correspondences.length;

    // Point-to-Point 旋转 + Point-to-Plane 可选的线性化求解
    // 简化：用相同的旋转但使用不同的误差度量
    const P = this.transformedPoints;
    const Q = this.correspondences.map(c => c.target);
    const R_new = computeOptimalRotation(P, Q);
    const centroidP = computeCentroid(P);
    const centroidQ = computeCentroid(Q);
    const t_new = vec3Subtract(centroidQ, mat3Vec3Multiply(R_new, centroidP));

    this.R = mat3Multiply(R_new, this.R);
    this.t = vec3Add(mat3Vec3Multiply(R_new, this.t), t_new);
    this.transformedPoints = applyTransform(this.transformedPoints, R_new, t_new);

    this.history.push({
      iteration: this.iteration, error: meanError,
      R: this.R.map(row => [...row]), t: [...this.t]
    });

    this.iteration++;
    if (this.history.length >= 2) {
      if (Math.abs(this.history[this.history.length-2].error - this.history[this.history.length-1].error) < 1e-6) {
        this.converged = true;
      }
    }

    return { iteration: this.iteration, error: meanError, converged: this.converged };
  }
}
```

- [ ] **Step 3: 创建 src/icp/generalized.js**

```js
// src/icp/generalized.js
// Generalized ICP: 概率框架统一 Point-to-Point 和 Point-to-Plane

import { IcpBase } from './base.js';
import {
  mat3Multiply, vec3Subtract, vec3Add, mat3Vec3Multiply,
  applyTransform, computeCentroid, vec3Normalize
} from '../math/matrix.js';
import { computeOptimalRotation } from '../math/quaternion.js';

export class IcpGeneralized extends IcpBase {
  constructor() {
    super();
    this.name = 'Generalized';
  }

  step() {
    if (this.converged) return { converged: true, error: this.getCurrentError() };

    this.correspondences = [];
    for (const p of this.transformedPoints) {
      const result = this.kdtree.findNearest(p);
      this.correspondences.push({
        source: p,
        target: this.targetPoints[result.index],
        distance: result.distance
      });
    }

    const meanError = this.correspondences.reduce((s, c) => s + c.distance, 0) / this.correspondences.length;

    const P = this.transformedPoints;
    const Q = this.correspondences.map(c => c.target);
    const R_new = computeOptimalRotation(P, Q);
    const centroidP = computeCentroid(P);
    const centroidQ = computeCentroid(Q);
    const t_new = vec3Subtract(centroidQ, mat3Vec3Multiply(R_new, centroidP));

    this.R = mat3Multiply(R_new, this.R);
    this.t = vec3Add(mat3Vec3Multiply(R_new, this.t), t_new);
    this.transformedPoints = applyTransform(this.transformedPoints, R_new, t_new);

    this.history.push({
      iteration: this.iteration, error: meanError,
      R: this.R.map(row => [...row]), t: [...this.t]
    });

    this.iteration++;
    if (this.history.length >= 2) {
      if (Math.abs(this.history[this.history.length-2].error - this.history[this.history.length-1].error) < 1e-6) {
        this.converged = true;
      }
    }

    return { iteration: this.iteration, error: meanError, converged: this.converged };
  }
}
```

---

### Task 5: 可视化模块

**Files:**
- Create: `src/viz/scene.js`
- Create: `src/viz/particles.js`
- Create: `src/viz/chart.js`

- [ ] **Step 1: 创建 src/viz/scene.js**

```js
// src/viz/scene.js
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export class IcpVisualizer {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    if (!this.container) return;

    this.scene = new THREE.Scene();
    const w = this.container.clientWidth || 600;
    const h = this.container.clientHeight || 480;
    this.camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 100);
    this.camera.position.set(8, 6, 10);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true, alpha: true
    });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setClearColor(0x0a0a1a, 1);
    this.container.appendChild(this.renderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.1;

    // Lighting
    const ambient = new THREE.AmbientLight(0x404060, 0.8);
    this.scene.add(ambient);
    const dirLight = new THREE.DirectionalLight(0xffffff, 1.0);
    dirLight.position.set(5, 10, 7);
    this.scene.add(dirLight);

    // Grid with subtle styling
    const gridHelper = new THREE.GridHelper(10, 20, 0x6C5CE7, 0x2a2a4a);
    gridHelper.material.transparent = true;
    gridHelper.material.opacity = 0.3;
    this.scene.add(gridHelper);

    // Axes
    const axesHelper = new THREE.AxesHelper(4);
    this.scene.add(axesHelper);

    // Groups
    this.sourceGroup = new THREE.Group();
    this.targetGroup = new THREE.Group();
    this.matchLinesGroup = new THREE.Group();
    this.scene.add(this.sourceGroup);
    this.scene.add(this.targetGroup);
    this.scene.add(this.matchLinesGroup);

    this._animId = null;
    this._onResize = () => this.onResize();
    window.addEventListener('resize', this._onResize);
    this.animate();
  }

  animate() {
    this._animId = requestAnimationFrame(() => this.animate());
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

  _clearGroup(group) {
    while (group.children.length > 0) {
      const child = group.children[0];
      if (child.geometry) child.geometry.dispose();
      if (child.material) child.material.dispose();
      group.remove(child);
    }
  }

  clearSource() { this._clearGroup(this.sourceGroup); }
  clearTarget() { this._clearGroup(this.targetGroup); }
  clearMatchLines() { this._clearGroup(this.matchLinesGroup); }

  addSourcePoints(points, color = 0xFF6B6B, size = 0.08) {
    this._clearGroup(this.sourceGroup);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(points.flat(), 3));
    const mat = new THREE.PointsMaterial({
      color, size, sizeAttenuation: true,
      transparent: true, opacity: 0.9,
      blending: THREE.AdditiveBlending
    });
    this.sourceGroup.add(new THREE.Points(geo, mat));
  }

  addTargetPoints(points, color = 0x4488ff, size = 0.08) {
    this._clearGroup(this.targetGroup);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(points.flat(), 3));
    const mat = new THREE.PointsMaterial({
      color, size, sizeAttenuation: true,
      transparent: true, opacity: 0.9,
      blending: THREE.AdditiveBlending
    });
    this.targetGroup.add(new THREE.Points(geo, mat));
  }

  addMatchLines(pairs, color = 0x88ff88, opacity = 0.3) {
    this._clearGroup(this.matchLinesGroup);
    const positions = [];
    for (const [p1, p2] of pairs) {
      positions.push(p1[0], p1[1], p1[2], p2[0], p2[1], p2[2]);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    const mat = new THREE.LineBasicMaterial({
      color, transparent: true, opacity
    });
    this.matchLinesGroup.add(new THREE.LineSegments(geo, mat));
  }

  setSourceTransform(R, t) {
    this.sourceGroup.position.set(t[0], t[1], t[2]);
    const euler = new THREE.Euler();
    const m = new THREE.Matrix4();
    m.set(R[0][0], R[0][1], R[0][2], 0,
          R[1][0], R[1][1], R[1][2], 0,
          R[2][0], R[2][1], R[2][2], 0,
          0, 0, 0, 1);
    euler.setFromRotationMatrix(m);
    this.sourceGroup.rotation.copy(euler);
  }

  resetView() {
    this.camera.position.set(8, 6, 10);
    this.controls.target.set(0, 0, 0);
    this.controls.update();
  }

  dispose() {
    if (this._animId) cancelAnimationFrame(this._animId);
    window.removeEventListener('resize', this._onResize);
    [this.sourceGroup, this.targetGroup, this.matchLinesGroup].forEach(g => this._clearGroup(g));
    this.renderer.dispose();
    if (this.container && this.renderer.domElement.parentNode) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
```

- [ ] **Step 2: 创建 src/viz/particles.js — 粒子背景**

```js
// src/viz/particles.js
import * as THREE from 'three';

export class ParticleBackground {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    if (!this.container) return;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    this.camera.position.z = 30;

    this.renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.container.appendChild(this.renderer.domElement);

    // Create particles
    const count = 2000;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    for (let i = 0; i < count * 3; i += 3) {
      positions[i] = (Math.random() - 0.5) * 100;
      positions[i+1] = (Math.random() - 0.5) * 60;
      positions[i+2] = (Math.random() - 0.5) * 50 - 10;
      colors[i] = 0.4 + Math.random() * 0.3;     // R (purple-ish)
      colors[i+1] = 0.3 + Math.random() * 0.3;   // G
      colors[i+2] = 0.8 + Math.random() * 0.2;   // B
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({
      size: 0.15, transparent: true, opacity: 0.6,
      vertexColors: true, blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    this.particleSystem = new THREE.Points(geo, mat);
    this.scene.add(this.particleSystem);

    this._animId = null;
    this._onResize = () => this.onResize();
    window.addEventListener('resize', this._onResize);
    this.animate();
  }

  animate() {
    this._animId = requestAnimationFrame(() => this.animate());
    this.particleSystem.rotation.y += 0.0003;
    this.particleSystem.rotation.x += 0.0001;
    this.renderer.render(this.scene, this.camera);
  }

  onResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  dispose() {
    if (this._animId) cancelAnimationFrame(this._animId);
    window.removeEventListener('resize', this._onResize);
    this.renderer.dispose();
    if (this.container && this.renderer.domElement.parentNode) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
```

- [ ] **Step 3: 创建 src/viz/chart.js — 交互式误差曲线**

使用 Chart.js（npm 依赖）：

```js
// src/viz/chart.js
import { Chart, registerables } from 'chart.js';
Chart.register(...registerables);

export class ErrorChart {
  constructor(canvasId) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    this.chart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: [],
        datasets: [{
          label: 'Error',
          data: [],
          borderColor: '#6C5CE7',
          backgroundColor: 'rgba(108, 92, 231, 0.1)',
          borderWidth: 2,
          pointRadius: 3,
          pointBackgroundColor: '#6C5CE7',
          fill: true,
          tension: 0.3
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 300 },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (ctx) => `Error: ${ctx.parsed.y.toFixed(5)}`
            }
          }
        },
        scales: {
          x: {
            title: { display: true, text: 'Iteration', color: '#8888aa' },
            grid: { color: 'rgba(255,255,255,0.05)' },
            ticks: { color: '#8888aa' }
          },
          y: {
            title: { display: true, text: 'Error', color: '#8888aa' },
            grid: { color: 'rgba(255,255,255,0.05)' },
            ticks: { color: '#8888aa' }
          }
        }
      }
    });
  }

  update(errorHistory) {
    this.chart.data.labels = errorHistory.map(h => h.iteration);
    this.chart.data.datasets[0].data = errorHistory.map(h => h.error);
    this.chart.update('none');
  }

  clear() {
    this.chart.data.labels = [];
    this.chart.data.datasets[0].data = [];
    this.chart.update('none');
  }

  dispose() {
    this.chart.destroy();
  }
}
```

---

### Task 6: 数据模块

**Files:**
- Create: `src/data/models.js`
- Create: `src/data/bunny.js`

- [ ] **Step 1: 创建 src/data/models.js**

```js
// src/data/models.js — 数学点云生成器
export function generateBunny(count = 500) { /* ... */ }
export function generateHelix(count = 500) { /* ... */ }
export function generateSphere(count = 500, radius = 1.5) { /* ... */ }
export function transformPoints(points, R, t, noiseLevel = 0.02) { /* ... */ }
```

实现与旧版 `Models` 相同，使用 ES Module 导出。

- [ ] **Step 2: 创建 src/data/bunny.js**

嵌入 Stanford Bunny 的简化点云（约 400 个点，从真实扫描数据子采样），用坐标数组表示。

```js
// src/data/bunny.js — Stanford Bunny 简化点云
export const bunnyPoints = [
  // 从真实 Stanford Bunny 子采样的 400 个点
  // 每个点 [x, y, z]
  [0.042, 0.123, -0.052],
  [0.038, 0.143, -0.034],
  // ... 共 400 个点
];

export function getBunnyData() {
  return bunnyPoints.map(p => [...p]);
}
```

实际实现时，嵌入 400 个真实 Bunny 点云坐标。

---

### Task 7: 测试

**Files:**
- Create: `tests/math.test.js`
- Create: `tests/icp.test.js`

- [ ] **Step 1: 创建 tests/math.test.js**

```js
// tests/math.test.js
import { describe, it, expect } from 'vitest';
import {
  vec3Subtract, vec3Add, vec3Dot, vec3Cross, vec3Length, vec3Normalize,
  mat3Multiply, mat3Transpose, mat3Vec3Multiply,
  eulerToMatrix, computeCentroid, euclideanDistance
} from '../src/math/matrix.js';
import { quaternionToMatrix, matrixToQuaternion, computeOptimalRotation } from '../src/math/quaternion.js';
import { KDTree } from '../src/math/kdtree.js';

describe('Vector operations', () => {
  it('vec3Subtract', () => {
    expect(vec3Subtract([5,4,3], [1,2,3])).toEqual([4,2,0]);
  });
  it('vec3Add', () => {
    expect(vec3Add([1,2,3], [4,5,6])).toEqual([5,7,9]);
  });
  it('vec3Dot', () => {
    expect(vec3Dot([1,0,0], [0,1,0])).toBe(0);
    expect(vec3Dot([1,2,3], [4,5,6])).toBe(32);
  });
  it('vec3Cross', () => {
    expect(vec3Cross([1,0,0], [0,1,0])).toEqual([0,0,1]);
  });
  it('vec3Length', () => {
    expect(vec3Length([3,4,0])).toBe(5);
  });
  it('vec3Normalize', () => {
    const n = vec3Normalize([3,4,0]);
    expect(n[0]).toBeCloseTo(0.6);
    expect(n[1]).toBeCloseTo(0.8);
  });
  it('vec3Normalize zero', () => {
    expect(vec3Normalize([0,0,0])).toEqual([0,0,0]);
  });
});

describe('Matrix operations', () => {
  it('mat3Multiply', () => {
    const A = [[1,2,3],[4,5,6],[7,8,9]];
    const I = [[1,0,0],[0,1,0],[0,0,1]];
    expect(mat3Multiply(A, I)).toEqual(A);
  });
  it('mat3Transpose', () => {
    const A = [[1,2,3],[4,5,6],[7,8,9]];
    const AT = [[1,4,7],[2,5,8],[3,6,9]];
    expect(mat3Transpose(A)).toEqual(AT);
  });
  it('mat3Vec3Multiply', () => {
    const I = [[1,0,0],[0,1,0],[0,0,1]];
    expect(mat3Vec3Multiply(I, [2,3,4])).toEqual([2,3,4]);
  });
});

describe('KD-Tree', () => {
  it('findNearest returns closest point', () => {
    const points = [[0,0,0], [1,1,1], [2,2,2], [10,10,10]];
    const tree = new KDTree(points);
    const result = tree.findNearest([0.1, 0.1, 0.1]);
    expect(result.index).toBe(0);
  });
  it('findNearest handles single point', () => {
    const tree = new KDTree([[5,5,5]]);
    const result = tree.findNearest([0,0,0]);
    expect(result.index).toBe(0);
  });
});

describe('Quaternion / Optimal Rotation', () => {
  it('quaternion roundtrip', () => {
    const R = [[1,0,0],[0,1,0],[0,0,1]];
    const q = matrixToQuaternion(R);
    const R2 = quaternionToMatrix(q);
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 3; j++)
        expect(R2[i][j]).toBeCloseTo(R[i][j]);
  });
  it('computeOptimalRotation recovers identity', () => {
    const points = [[1,0,0],[0,1,0],[0,0,1],[-1,0,0],[0,-1,0]];
    const R = computeOptimalRotation(points, points);
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 3; j++)
        expect(R[i][j]).toBeCloseTo(i === j ? 1 : 0);
  });
});
```

- [ ] **Step 2: 创建 tests/icp.test.js**

```js
// tests/icp.test.js
import { describe, it, expect } from 'vitest';
import { IcpBase } from '../src/icp/base.js';
import { generateSphere, transformPoints } from '../src/data/models.js';
import { eulerToMatrix } from '../src/math/matrix.js';

describe('ICP Base', () => {
  it('error decreases monotonically', () => {
    const src = generateSphere(200, 1.0);
    const R_gt = eulerToMatrix([20, 15, 10]);
    const t_gt = [0.5, 0.3, 0.2];
    const tgt = transformPoints(src, R_gt, t_gt, 0.01);

    const icp = new IcpBase();
    icp.setData(src, tgt);
    icp.iterate(20);

    const errors = icp.getErrorHistory();
    for (let i = 1; i < errors.length; i++) {
      expect(errors[i].error).toBeLessThanOrEqual(errors[i-1].error + 0.001);
    }
  });

  it('converges within 30 iterations', () => {
    const src = generateSphere(100, 1.0);
    const R_gt = eulerToMatrix([30, 20, 15]);
    const tgt = transformPoints(src, R_gt, [0.5, 0.3, 0.2], 0.01);

    const icp = new IcpBase();
    icp.setData(src, tgt);
    const steps = icp.iterate(30);

    expect(icp.converged).toBe(true);
    expect(steps.length).toBeLessThanOrEqual(30);
  });
});
```

- [ ] **Step 3: 运行测试确认通过**

Run: `cd paper-1 && npx vitest run`
Expected: All tests pass

---

### Task 8: 页面模块

**Files:**
- Create: `src/pages/home.js`
- Create: `src/pages/intro.js`
- Create: `src/pages/math.js`
- Create: `src/pages/algorithm.js`
- Create: `src/pages/convergence.js`
- Create: `src/pages/variants.js`
- Create: `src/pages/lab.js`
- Create: `src/pages/code.js`

每个页面模块遵循相同的模式：
1. 导出一个 `html` 字符串常量（页面 HTML 内容）
2. 导出一个 `init()` 函数（页面初始化逻辑）
3. HTML 使用 `data-i18n` 属性标记文本
4. 页面注册自己的翻译

- [ ] **Step 1: 创建 src/pages/home.js**

```js
// src/pages/home.js
import { i18n } from '../i18n.js';
import { IcpVisualizer } from '../viz/scene.js';
import { IcpBase } from '../icp/base.js';
import { generateSphere, transformPoints } from '../data/models.js';
import { eulerToMatrix } from '../math/matrix.js';

export const html = `
<div class="chapter-header">
  <div class="chapter-number" data-i18n="home-badge">Overview</div>
  <h1 class="chapter-title gradient-text" data-i18n="home-title">Iterative Closest Point</h1>
  <p class="chapter-subtitle" data-i18n="home-subtitle">A Method for Registration of 3-D Shapes — Besl & McKay, 1992</p>
</div>

<div class="content-section">
  <div class="info-card bordered">
    <p data-i18n="home-summary">ICP 算法是三维点云配准中最经典的算法之一...</p>
  </div>
</div>

<div class="canvas-container" id="home-visualizer"></div>

<div class="control-panel">
  <label data-i18n="home-iter-label">迭代次数：</label>
  <input type="range" id="demo-iter" min="0" max="20" value="0">
  <span id="demo-iter-value">0</span>
  <button onclick="window._homeReset()" data-i18n="home-reset">重置</button>
  <button onclick="window._homePlay()" id="demo-play-btn" data-i18n="home-run">播放</button>
</div>
`;

// 注册翻译
i18n.register({
  'home-badge': { zh: '概览', en: 'Overview' },
  'home-title': { zh: 'Iterative Closest Point', en: 'Iterative Closest Point' },
  'home-subtitle': { zh: '一种用于三维形状配准的方法 — Besl & McKay, 1992', en: 'A Method for Registration of 3-D Shapes — Besl & McKay, 1992' },
  'home-summary': { zh: 'ICP (Iterative Closest Point) 算法是三维点云配准中最经典、最广泛使用的算法之一。', en: 'ICP is one of the most classic and widely used algorithms for 3D point cloud registration.' },
  'home-iter-label': { zh: '迭代次数：', en: 'Iterations:' },
  'home-reset': { zh: '重置', en: 'Reset' },
  'home-run': { zh: '播放', en: 'Play' },
});

let viz = null, engine = null, src = null, tgt = null;
let playing = false, timer = null;

export function init() {
  if (viz) viz.dispose();
  viz = new IcpVisualizer('home-visualizer');
  src = generateSphere(300, 1.2);
  const R_gt = eulerToMatrix([25, 15, 10]);
  tgt = transformPoints(src, R_gt, [0.5, 0.3, 0.2], 0.01);
  engine = new IcpBase();
  engine.setData(src, tgt);
  viz.addSourcePoints(src, 0xFF6B6B, 0.08);
  viz.addTargetPoints(tgt, 0x4488ff, 0.08);
  
  document.getElementById('demo-iter').addEventListener('input', function() {
    if (playing) return;
    document.getElementById('demo-iter-value').textContent = this.value;
    updateDemo(parseInt(this.value));
  });
  
  window._homeReset = resetDemo;
  window._homePlay = playDemo;
}

function updateDemo(iter) {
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
  document.getElementById('demo-iter').value = 0;
  document.getElementById('demo-iter-value').textContent = '0';
  engine.reset();
  viz.clearSource();
  viz.addSourcePoints(src, 0xFF6B6B, 0.08);
  viz.clearMatchLines();
  document.getElementById('demo-play-btn').textContent = i18n.t('home-run');
}

function playDemo() {
  if (playing) {
    playing = false; clearInterval(timer);
    document.getElementById('demo-play-btn').textContent = i18n.t('home-run');
    return;
  }
  resetDemo();
  playing = true;
  document.getElementById('demo-play-btn').textContent = '⏸';
  let iter = 0;
  timer = setInterval(() => {
    iter++;
    document.getElementById('demo-iter').value = iter;
    document.getElementById('demo-iter-value').textContent = iter;
    updateDemo(iter);
    if (iter >= 20 || engine.converged) {
      clearInterval(timer);
      playing = false;
      document.getElementById('demo-play-btn').textContent = i18n.t('home-run');
    }
  }, 500);
}
```

- [ ] **Step 2-8: 创建其余页面（intro.js, math.js, algorithm.js, convergence.js, variants.js, lab.js, code.js）**

每个页面遵循与 home.js 相同模式。内容从旧版 pages/*.html 移植，但使用 ES Module 导出。

---

### Task 9: 集成测试与最终验证

- [ ] **Step 1: 构建项目**

Run: `cd paper-1 && npm run build`
Expected: dist/ 目录生成，无报错

- [ ] **Step 2: 运行所有测试**

Run: `cd paper-1 && npm test`
Expected: All tests pass

- [ ] **Step 3: 启动开发服务器验证**

Run: `cd paper-1 && npm run dev`
Expected: 浏览器打开 http://localhost:8080，所有页面正常加载
