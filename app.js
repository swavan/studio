(() => {
  const root = document.documentElement;
  const themeButtons = document.querySelectorAll('[data-theme-toggle]');
  const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');

  function updateThemeControls() {
    const isDark = root.dataset.theme === 'dark';
    const nextLabel = isDark ? 'Switch to light theme' : 'Switch to dark theme';
    const currentLabel = isDark ? 'Dark' : 'Light';
    themeButtons.forEach((btn) => {
      btn.setAttribute('aria-label', nextLabel);
      btn.setAttribute('title', nextLabel);
      const textEl = btn.querySelector('.theme-text');
      if (textEl) textEl.textContent = currentLabel;
    });
  }

  themeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      root.dataset.theme = next;
      try {
        localStorage.setItem('swavan-theme', next);
      } catch (_) {}
      updateThemeControls();
    });
  });

  systemTheme.addEventListener('change', (event) => {
    try {
      const saved = localStorage.getItem('swavan-theme');
      if (saved === 'light' || saved === 'dark') return;
    } catch (_) {}
    root.dataset.theme = event.matches ? 'dark' : 'light';
    updateThemeControls();
  });

  updateThemeControls();

  const navToggle = document.getElementById('nav-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  if (navToggle && mobileDrawer) {
    navToggle.addEventListener('click', () => {
      const expanded = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!expanded));
      mobileDrawer.classList.toggle('open', !expanded);
    });
    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navToggle.setAttribute('aria-expanded', 'false');
        mobileDrawer.classList.remove('open');
      });
    });
  }

  document.querySelectorAll('[data-copy-target]').forEach((button) => {
    button.addEventListener('click', async () => {
      const container = button.closest('[data-copy-container]') || button.parentElement;
      const codeEl = container ? container.querySelector('code') : null;
      const text = codeEl ? codeEl.textContent.trim() : '';
      if (!text) return;
      const labelEl = button.querySelector('.copy-label');
      const originalLabel = labelEl ? labelEl.textContent : '';
      try {
        await navigator.clipboard.writeText(text);
        button.classList.add('copied');
        if (labelEl) labelEl.textContent = 'Copied';
        button.setAttribute('aria-label', 'Copied to clipboard');
        window.setTimeout(() => {
          button.classList.remove('copied');
          if (labelEl) labelEl.textContent = originalLabel;
          button.setAttribute('aria-label', 'Copy command');
        }, 1800);
      } catch (_) {
        if (labelEl) labelEl.textContent = 'Select to copy';
      }
    });
  });

  // Point download buttons at the matching files in the latest release.
  const assetLinks = document.querySelectorAll('[data-asset]');
  if (assetLinks.length) {
    fetch('https://api.github.com/repos/swavan/studio/releases/latest')
      .then((response) => response.json())
      .then(({ assets = [] }) => {
        assetLinks.forEach((link) => {
          const asset = assets.find(({ name }) => name.toLowerCase().endsWith(link.dataset.asset));
          if (asset) link.href = asset.browser_download_url;
        });
      })
      .catch(() => {});
  }
})();
