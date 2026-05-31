// src/i18n.js
const translations = {
  'site-subtitle':   { zh: '交互式教学指南', en: 'Interactive Learning Guide' },
  'nav-home':        { zh: '首页', en: 'Home' },
  'nav-part1':       { zh: 'Part I: 基础', en: 'Part I: Foundations' },
  'nav-ch0':         { zh: '什么是点云', en: 'Point Clouds' },
  'nav-ch1':         { zh: '向量与变换', en: 'Vectors & Transforms' },
  'nav-ch2':         { zh: '旋转表示', en: 'Rotations' },
  'nav-part2':       { zh: 'Part II: 算法', en: 'Part II: Algorithm' },
  'nav-ch3':         { zh: 'ICP算法', en: 'ICP Algorithm' },
  'nav-ch4':         { zh: 'SVD推导', en: 'SVD Derivation' },
  'nav-ch5':         { zh: '收敛性', en: 'Convergence' },
  'nav-part3':       { zh: 'Part III: 实践', en: 'Part III: Practice' },
  'nav-ch6':         { zh: '变体扩展', en: 'Variants' },
  'nav-ch7':         { zh: '实验室', en: 'Lab' },
  'nav-ch8':         { zh: '代码走读', en: 'Code Walkthrough' },
  'nav-refs':        { zh: '参考文献', en: 'References' },
  'theme-toggle':    { zh: '🌓 主题', en: '🌓 Theme' },
  'lang-toggle':     { zh: 'English', en: '中文' },
  'btn-reset':       { zh: '重置', en: 'Reset' },
  'btn-play':        { zh: '播放', en: 'Play' },
  'btn-step':        { zh: '单步', en: 'Step' },
  'btn-run':         { zh: '运行 ICP', en: 'Run ICP' },
  'btn-prev':        { zh: '◀ 上一步', en: '◀ Prev' },
  'btn-next':        { zh: '下一步 ▶', en: 'Next ▶' },
  'btn-run-all':     { zh: '一次完成', en: 'Run All' },
  'label-model':     { zh: '点云：', en: 'Model:' },
  'label-variant':   { zh: '变体：', en: 'Variant:' },
  'label-noise':     { zh: '噪声：', en: 'Noise:' },
  'label-angle':     { zh: '角度：', en: 'Angle:' },
  'label-threshold': { zh: '阈值：', en: 'Threshold:' },
  'label-kdtree':    { zh: 'KD-Tree', en: 'KD-Tree' },
  'label-mode':      { zh: '模式：', en: 'Mode:' },
  'label-single':    { zh: '单视图', en: 'Single' },
  'label-split':     { zh: '并排对比', en: 'Side-by-Side' },
  'label-theta':     { zh: 'θ (极角):', en: 'θ (polar):' },
  'label-phi':       { zh: 'φ (方位):', en: 'φ (azim):' },
  'label-mag':       { zh: '|b|:', en: '|b|:' },
  'label-iter':      { zh: '迭代: ', en: 'Iter: ' },
  'label-error':     { zh: '误差: ', en: 'Error: ' },
  'lab-ready':       { zh: '准备就绪', en: 'Ready' },
  'lab-results':     { zh: '结果', en: 'Results' },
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

    // Toggle bilingual .lang-content blocks
    if (this.currentLang === 'zh') {
      document.querySelectorAll('.lang-content[lang="zh"]').forEach(el => el.style.display = '');
      document.querySelectorAll('.lang-content[lang="en"]').forEach(el => el.style.display = 'none');
    } else {
      document.querySelectorAll('.lang-content[lang="zh"]').forEach(el => el.style.display = 'none');
      document.querySelectorAll('.lang-content[lang="en"]').forEach(el => el.style.display = '');
    }
  },

  register(extras) {
    Object.assign(translations, extras);
  }
};
