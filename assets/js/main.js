/**
 * Portfolio main script
 * Handles theme switching, navigation drawer, scroll section counter,
 * interactive code runner, project filters, email copy, and contact form.
 */

const THEME_STORAGE_KEY = 'portfolio-theme';

function readStoredTheme() {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    return saved === 'light' || saved === 'dark' ? saved : null;
  } catch {
    return null;
  }
}

function writeStoredTheme(theme) {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage errors in restricted environments
  }
}

function getPreferredTheme() {
  return readStoredTheme() || 'dark';
}

function applyTheme(theme) {
  const isDark = theme === 'dark';
  const root = document.documentElement;

  root.classList.toggle('dark', isDark);
  root.setAttribute('data-theme', theme);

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
    labelEl.textContent = isDark ? 'DARK' : 'LIGHT';
  }

  if (sunIcon && moonIcon) {
    sunIcon.classList.toggle('hidden', !isDark);
    moonIcon.classList.toggle('hidden', isDark);
  }
}

function initTheme() {
  applyTheme(getPreferredTheme());

  const toggleBtn = document.getElementById('theme-toggle');
  if (!toggleBtn) return;

  toggleBtn.addEventListener('click', () => {
    const isCurrentlyDark =
      document.documentElement.classList.contains('dark') ||
      document.documentElement.getAttribute('data-theme') === 'dark';
    const nextTheme = isCurrentlyDark ? 'light' : 'dark';

    writeStoredTheme(nextTheme);
    applyTheme(nextTheme);
  });
}

function initNavigationDrawer() {
  const drawer = document.getElementById('nav-drawer');
  const closeBtn = document.getElementById('drawer-close-btn');
  const triggers = document.querySelectorAll('[data-drawer-toggle]');

  if (!drawer || !triggers.length) return;

  const setOpen = (open) => {
    drawer.classList.toggle('hidden', !open);
    triggers.forEach((btn) => btn.setAttribute('aria-expanded', String(open)));
  };

  triggers.forEach((btn) => {
    btn.addEventListener('click', () => {
      const isHidden = drawer.classList.contains('hidden');
      setOpen(isHidden);
    });
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', () => setOpen(false));
  }

  drawer.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setOpen(false));
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !drawer.classList.contains('hidden')) {
      setOpen(false);
    }
  });
}

function initSectionCounter() {
  const counterEl = document.getElementById('rail-section-index');
  const sections = document.querySelectorAll('main section[data-section-index]');

  if (!counterEl || !sections.length || typeof IntersectionObserver === 'undefined') return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          counterEl.textContent = `${entry.target.dataset.sectionIndex} / 05`;
        }
      });
    },
    { threshold: 0.35 }
  );

  sections.forEach((section) => observer.observe(section));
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
      const email = btn.dataset.copyEmail || 'giansacco.dev@gmail.com';

      try {
        await navigator.clipboard.writeText(email);
        if (labelEl) labelEl.textContent = '¡Copiado!';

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
      statusEl.textContent = '> Completa todos los campos antes de enviar.';
      statusEl.className = 'text-xs font-mono text-rose-500';
      return;
    }

    statusEl.textContent = `> Mensaje listo para ${name}. ¡Gracias por contactar!`;
    statusEl.className = 'text-xs font-mono text-emerald-500';
    form.reset();
  });
}

function initPortfolio() {
  initTheme();
  initNavigationDrawer();
  initSectionCounter();
  initCodeRunner();
  initProjectFilters();
  initCopyEmail();
  initContactForm();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initPortfolio);
} else {
  initPortfolio();
}
