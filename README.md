# ICP 算法：从零到掌握

基于 Besl & McKay 1992 年论文的交互式教学网站。

## 本地开发

```bash
npm install
npm run dev     # → localhost:8080
npm test        # 运行测试
npm run build   # 构建 → dist/
```

## 部署到 GitHub Pages

1. 在 GitHub 上创建仓库（如 `icp-learning`）
2. 本地推送到 `main` 分支
3. 打开仓库 → Settings → Pages → Source: **GitHub Actions**
4. 推送 `main` 后自动部署到 `https://你的用户名.github.io/icp-learning/`

## 技术栈

- Vite + vanilla JS (ES Modules)
- Three.js (3D 可视化)
- MathJax 3 (LaTeX 公式)
- Chart.js (误差图表)
