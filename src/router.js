// src/router.js
export const router = {
  currentPage: 'home',
  container: null,

  init() {
    this.container = document.getElementById('page-container');
    window.addEventListener('hashchange', () => this.navigate());

    // Initial navigation
    if (window.location.hash && window.location.hash.length > 1) {
      this.navigate();
    } else {
      window.location.hash = '#home';
    }

    // Nav link clicks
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
    const knownPages = ['home', 'ch0-point-cloud', 'ch1-vectors', 'ch2-rotations',
      'ch3-icp', 'ch4-svd', 'ch5-convergence', 'ch6-variants',
      'ch7-lab', 'ch8-code', 'references'];
    if (!knownPages.includes(hash)) {
      return;
    }
    this.currentPage = hash;
    this.loadPage(hash);
    this.updateNav(hash);
  },

  async loadPage(pageName) {
    try {
      // Loading state
      this.container.innerHTML = '<div class="loading-spinner"></div>';

      const module = await import(`./pages/${pageName}.js`);

      // Transition animation
      this.container.style.opacity = '0';
      this.container.style.transform = 'translateY(10px)';
      this.container.style.transition = 'all 0.4s ease';

      setTimeout(() => {
        this.container.innerHTML = module.html || '';
        this.container.style.opacity = '1';
        this.container.style.transform = 'translateY(0)';

        // Re-apply i18n
        import('./i18n.js').then(({ i18n }) => i18n.apply());

        // Typeset MathJax
        const tryMathJax = () => {
          if (window.MathJax && MathJax.typesetPromise) {
            MathJax.typesetPromise().catch(() => {});
          } else {
            setTimeout(tryMathJax, 200);
          }
        };
        tryMathJax();

        if (typeof module.init === 'function') {
          module.init();
          setTimeout(() => {
            if (window.MathJax && MathJax.typesetPromise) {
              MathJax.typesetPromise().catch(() => {});
            }
          }, 500);
        }

        window.scrollTo(0, 0);
      }, 50);
    } catch (e) {
      this.container.innerHTML = `<p style="padding:40px; color: var(--red);">Error loading page: ${e.message}</p>`;
    }
  },

  updateNav(pageName) {
    document.querySelectorAll('.nav-link').forEach(link => {
      link.classList.toggle('active', link.dataset.page === pageName);
    });
  }
};
