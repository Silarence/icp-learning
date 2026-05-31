# ICP 算法教学网站 — 高端版设计文档

## 概述

基于 Vite + ES Module 架构，从视觉和技术两个维度全面升级现有的 ICP 算法教学网站，打造科技炫光风格（深色主题 + 渐变色 + 发光元素）的交互式教学平台。

## 技术架构

### 构建工具
- **Vite** — 开发服务器 + 构建打包
- **npm** — 依赖管理（Three.js、Chart.js、Prism.js）
- **Vitest** — 单元测试

### 目录结构

```
paper-1/
├── index.html                # Vite 入口
├── package.json              # 依赖管理
├── vite.config.js            # Vite 配置
├── src/
│   ├── main.js               # 应用入口
│   ├── style.css             # 全局样式
│   ├── i18n/index.js         # 双语引擎
│   ├── router/index.js       # SPA 路由（含过渡动画）
│   ├── math/
│   │   ├── matrix.js         # 矩阵运算
│   │   ├── quaternion.js     # 四元数
│   │   └── kdtree.js         # KD-Tree 最近邻搜索
│   ├── icp/
│   │   ├── base.js           # Point-to-Point ICP
│   │   ├── point-to-plane.js # Point-to-Plane ICP
│   │   └── generalized.js    # Generalized ICP
│   ├── viz/
│   │   ├── scene.js          # Three.js 场景管理
│   │   ├── particles.js      # 粒子背景
│   │   └── chart.js          # Chart.js 交互式图表
│   ├── pages/
│   │   ├── home/
│   │   │   ├── home.html
│   │   │   └── home.js
│   │   ├── intro/
│   │   ├── math/
│   │   ├── algorithm/
│   │   ├── convergence/
│   │   ├── variants/
│   │   ├── lab/
│   │   └── code/
│   ├── data/
│   │   ├── bunny.js          # Stanford Bunny 简化点云
│   │   └── models.js         # 数学点云生成器
│   └── utils/
│       └── helpers.js
├── public/
│   └── favicon.svg
└── tests/
    ├── math.test.js
    └── icp.test.js
```

## 视觉设计（科技炫光风）

### 色彩系统
- 背景：`#0a0a1a`（深空蓝黑） → `#1a0a2e`（紫黑渐变）
- 主色：`#6C5CE7`（紫色）— 导航、标题、强调
- 辅色：`#00D2D3`（青色）— 数据、链接、高亮
- 强调：`#FF6B6B`（红色）— 源点云
- 目标点云蓝：`#4488ff`
- 匹配线绿：`#88ff88`

### UI 组件
- **毛玻璃效果**：导航栏、卡片、控制面板使用 `backdrop-filter: blur(20px)` + 半透明背景
- **渐变文字标题**：关键标题使用 `linear-gradient` + `background-clip: text`
- **发光边框**：活跃元素使用 `box-shadow` 发光效果
- **粒子背景**：Three.js 粒子系统作为页面背景
- **页面过渡**：淡入 + 上滑动效（0.4s ease）

### 字体
- Inter（英文）+ Noto Sans SC（中文）— Google Fonts

## 技术升级

### KD-Tree 实现
- 3 维 kd-tree，支持 kNN 最近邻搜索
- 替代现有的暴力 O(n²) 搜索
- 构建时间 O(n log n)，查询时间 O(log n)

### ICP 变体实现
1. **Point-to-Point ICP**（现有）— 基础版本，使用点到点欧氏距离
2. **Point-to-Plane ICP**（新增）— 使用点到面距离，收敛更快
   - 需要计算法线（PCA 方法）
   - 最小化目标：Σ((R p_i + t - q_i) · n_i)²
3. **Generalized ICP**（新增）— 概率框架统一实现
   - 将 Point-to-Point 和 Point-to-Plane 作为特例

### 真实点云数据
- Stanford Bunny 简化版本（约 500 个点），直接嵌入为 JS 数组
- 通过 ground truth 变换生成目标点云

### 交互式图表
- 使用 Chart.js（npm 依赖）替代手绘 Canvas
- 支持鼠标悬停显示数据点
- 缩放查看细节
- 平滑动画过渡

### 3D 场景升级
- 点云发光效果（PointsMaterial 自发光 + Bloom）
- 匹配连线流动光效动画
- 半透明网格 + 环境光
- 相机自动旋转模式（可切换）

## 页面升级内容

### 首页
- 粒子背景 + 开场动画
- 快速演示：更流畅的滑块控制
- 统计卡片（总步数、收敛状态、最终误差）

### 算法页
- 步骤卡片增加展开/折叠功能
- 3D 场景中匹配连线动画（流动效果）
- 交互式误差曲线（Chart.js）

### 交互实验室
- 并排对比模式：Point-to-Point vs Point-to-Plane
- 参数调节：迭代次数、距离阈值、初始位姿
- 结果导出：显示变换矩阵

### 代码页
- 语法高亮（Prism.js）
- 语言标签页切换（Python / JavaScript）

## 运行方式

```bash
cd paper-1
npm install
npm run dev    # 开发模式
npm run build  # 生产构建
npm test       # 运行测试
```
