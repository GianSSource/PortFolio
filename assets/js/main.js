/**
 * Portfolio main script
 * Handles theme switching, mobile navigation, interactive code preview,
 * project category filtering, email copy feedback, and contact form handling.
 */

const THEME_STORAGE_KEY = 'portfolio-theme';

function getPreferredTheme() {
  const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
  if (savedTheme === 'light' || savedTheme === 'dark') {
    return savedTheme;
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function applyTheme(theme) {
  const isDark = theme === 'dark';
  document.documentElement.classList.toggle('dark', isDark);

  const toggleBtn = document.getElementById('theme-toggle');
  const labelEl = document.getElementById('theme-toggle-label');
  const sunIcon = document.getElementById('icon-sun');
  const moonIcon = document.getElementById('icon-moon');

  if (toggleBtn) {
    toggleBtn.setAttribute('aria-pressed', String(isDark));
    toggleBtn.setAttribute(
      'aria-label',
      isDark ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'
    );
  }

  if (labelEl) {
    labelEl.textContent = isDark ? 'Dark' : 'Light';
  }

  if (sunIcon && moonIcon) {
    sunIcon.classList.toggle('hidden', !isDark);
    moonIcon.classList.toggle('hidden', isDark);
  }
}

function initTheme() {
  applyTheme(getPreferredTheme());

  const toggleBtn = document.getElementById('theme-toggle');
  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      const nextTheme = document.documentElement.classList.contains('dark')
        ? 'light'
        : 'dark';
      localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
      applyTheme(nextTheme);
    });
  }

  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (event) => {
    if (!localStorage.getItem(THEME_STORAGE_KEY)) {
      applyTheme(event.matches ? 'dark' : 'light');
    }
  });
}

function initMobileMenu() {
  const menuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');

  if (!menuBtn || !mobileMenu) return;

  const toggleMenu = (forceClose = false) => {
    const isOpen = !mobileMenu.classList.contains('hidden');
    const shouldClose = forceClose || isOpen;

    mobileMenu.classList.toggle('hidden', shouldClose);
    menuBtn.setAttribute('aria-expanded', String(!shouldClose));
  };

  menuBtn.addEventListener('click', () => toggleMenu(false));

  mobileMenu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => toggleMenu(true));
  });
}

function initCodeRunner() {
  const runBtn = document.getElementById('run-code-btn');
  const outputBox = document.getElementById('terminal-output');

  if (!runBtn || !outputBox) return;

  runBtn.addEventListener('click', () => {
    const isHidden = outputBox.classList.contains('hidden');
    const labelEl = runBtn.querySelector('[data-run-label]');

    outputBox.classList.toggle('hidden', !isHidden);
    outputBox.classList.toggle('terminal-output-enter', isHidden);
    runBtn.setAttribute('aria-expanded', String(isHidden));

    if (labelEl) {
      labelEl.textContent = isHidden ? 'Ocultar' : 'Ejecutar';
    }
  });
}

function initProjectFilters() {
  const filterBtns = document.querySelectorAll('[data-filter]');
  const projectCards = document.querySelectorAll('[data-category]');

  if (!filterBtns.length || !projectCards.length) return;

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const selected = btn.dataset.filter;

      filterBtns.forEach((item) => {
        const isActive = item === btn;
        item.classList.toggle('is-active', isActive);
        item.setAttribute('aria-pressed', String(isActive));
      });

      projectCards.forEach((card) => {
        const categories = (card.dataset.category || '').split(' ');
        const matches = selected === 'all' || categories.includes(selected);
        card.classList.toggle('hidden', !matches);
      });
    });
  });
}

function initCopyEmail() {
  const copyButtons = document.querySelectorAll('[data-copy-email]');
  if (!copyButtons.length) return;

  copyButtons.forEach((btn) => {
    const labelEl = btn.querySelector('[data-copy-label]');
    const defaultText = labelEl ? labelEl.textContent : 'Copiar email';
    let resetTimer = null;

    btn.addEventListener('click', async () => {
      const email = btn.dataset.copyEmail || 'gian.dev@ejemplo.com';

      try {
        await navigator.clipboard.writeText(email);
        if (labelEl) labelEl.textContent = '¡Email copiado!';

        clearTimeout(resetTimer);
        resetTimer = setTimeout(() => {
          if (labelEl) labelEl.textContent = defaultText;
        }, 2200);
      } catch {
        window.location.href = `mailto:${email}`;
      }
    });
  });
}

function initContactForm() {
  const form = document.getElementById('contact-form');
  const statusEl = document.getElementById('form-status');

  if (!form || !statusEl) return;

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const name = form.elements.namedItem('name')?.value.trim();
    const email = form.elements.namedItem('email')?.value.trim();
    const message = form.elements.namedItem('message')?.value.trim();

    if (!name || !email || !message) {
      statusEl.textContent = 'Completa todos los campos antes de enviar.';
      statusEl.className = 'text-xs font-mono text-rose-600 dark:text-rose-400';
      return;
    }

    statusEl.textContent = `> Mensaje preparado para ${name}. ¡Gracias por contactar!`;
    statusEl.className = 'text-xs font-mono text-emerald-600 dark:text-emerald-400';
    form.reset();
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initMobileMenu();
  initCodeRunner();
  initProjectFilters();
  initCopyEmail();
  initContactForm();
});
