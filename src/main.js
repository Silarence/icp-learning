import './style.css';
import { i18n } from './i18n.js';
import { router } from './router.js';
import { ParticleBackground } from './viz/particles.js';

function toggleTheme() {
  const html = document.documentElement;
  const current = html.getAttribute('data-theme') || 'dark';
  const next = current === 'dark' ? 'light' : 'dark';
  html.setAttribute('data-theme', next);
  localStorage.setItem('icp-theme', next);
}

window.addEventListener('scroll', () => {
  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
  document.getElementById('progress-bar').style.width = progress + '%';
});

let particles = null;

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
