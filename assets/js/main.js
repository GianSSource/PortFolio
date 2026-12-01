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
  const submitBtn = document.getElementById('contact-submit-btn');

  if (!form || !statusEl) return;

  const setStatus = (text, tone) => {
    const toneClasses = {
      neutral: 'text-xs font-mono text-muted-copy',
      error: 'text-xs font-mono text-rose-500',
      success: 'text-xs font-mono text-emerald-500',
    };
    statusEl.textContent = text;
    statusEl.className = toneClasses[tone] || toneClasses.neutral;
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const botcheck = form.elements.namedItem('botcheck');
    if (botcheck && botcheck.checked) return;

    const name = form.elements.namedItem('name')?.value.trim();
    const email = form.elements.namedItem('email')?.value.trim();
    const message = form.elements.namedItem('message')?.value.trim();
    const accessKey = form.elements.namedItem('access_key')?.value.trim();
    const subject = form.elements.namedItem('subject')?.value.trim();
    const fromName = form.elements.namedItem('from_name')?.value.trim();

    if (!name || !email || !message) {
      setStatus('> Completa todos los campos antes de enviar.', 'error');
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email)) {
      setStatus('> Ingresa un correo electrónico válido.', 'error');
      return;
    }

    if (!accessKey || accessKey.startsWith('REEMPLAZA_')) {
      setStatus('> Configura tu access_key de Web3Forms en index.html para habilitar el envío.', 'error');
      return;
    }

    const defaultBtnText = submitBtn ? submitBtn.textContent : 'Enviar mensaje';
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Enviando...';
    }
    setStatus('> Enviando mensaje...', 'neutral');

    try {
      const response = await fetch(form.action || 'https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          access_key: accessKey,
          subject: subject || 'Nuevo mensaje desde tu Portfolio',
          from_name: fromName || 'Portfolio',
          name,
          email,
          message,
        }),
      });

      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Error al enviar el formulario');
      }

      setStatus(`> Mensaje enviado correctamente. ¡Gracias, ${name}!`, 'success');
      form.reset();
    } catch {
      setStatus('> No se pudo enviar. Inténtalo de nuevo o escribe a giansacco.dev@gmail.com.', 'error');
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = defaultBtnText;
      }
    }
  });
}

function initIntroCurtain() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (document.querySelector('.intro-curtain')) return;

  const curtain = document.createElement('div');
  curtain.className = 'intro-curtain';
  curtain.setAttribute('aria-hidden', 'true');
  curtain.innerHTML = `
    <div class="intro-curtain__code">
      <span><i>01</i><b>const</b> interface = {</span>
      <span><i>02</i>  <em>clarity</em>: <strong>true</strong>,</span>
      <span><i>03</i>  <em>ideas</em>: [<u>"design"</u>, <u>"build"</u>],</span>
      <span><i>04</i>  <em>details</em>: <b>carefully</b></span>
      <span><i>05</i>}; <b>return</b> <em>possibilities</em>;</span>
    </div>
    <span class="intro-curtain__glyphs">{ } &lt; / &gt; ; =&gt; _ 01 01</span>
    <span class="intro-curtain__edge"></span>
    <span class="intro-curtain__drip" style="--drop-x: 7%; --drop-delay: 0ms; --drop-size: 23px"></span>
    <span class="intro-curtain__drip" style="--drop-x: 19%; --drop-delay: 100ms; --drop-size: 18px"></span>
    <span class="intro-curtain__drip" style="--drop-x: 34%; --drop-delay: 40ms; --drop-size: 25px"></span>
    <span class="intro-curtain__drip" style="--drop-x: 52%; --drop-delay: 160ms; --drop-size: 20px"></span>
    <span class="intro-curtain__drip" style="--drop-x: 68%; --drop-delay: 70ms; --drop-size: 28px"></span>
    <span class="intro-curtain__drip" style="--drop-x: 84%; --drop-delay: 130ms; --drop-size: 21px"></span>
    <span class="intro-curtain__drip" style="--drop-x: 96%; --drop-delay: 20ms; --drop-size: 24px"></span>`;
  document.body.append(curtain);

  const splashLayer = document.createElement('div');
  splashLayer.className = 'intro-splash-layer';
  splashLayer.setAttribute('aria-hidden', 'true');
  splashLayer.innerHTML = `
    <span class="intro-curtain__splash" style="--splash-x: 7%; --splash-delay: 1260ms; --splash-width: 150px"></span>
    <span class="intro-curtain__splash" style="--splash-x: 19%; --splash-delay: 1360ms; --splash-width: 118px"></span>
    <span class="intro-curtain__splash" style="--splash-x: 34%; --splash-delay: 1300ms; --splash-width: 170px"></span>
    <span class="intro-curtain__splash" style="--splash-x: 52%; --splash-delay: 1420ms; --splash-width: 125px"></span>
    <span class="intro-curtain__splash" style="--splash-x: 68%; --splash-delay: 1330ms; --splash-width: 185px"></span>
    <span class="intro-curtain__splash" style="--splash-x: 84%; --splash-delay: 1390ms; --splash-width: 135px"></span>
    <span class="intro-curtain__splash" style="--splash-x: 96%; --splash-delay: 1280ms; --splash-width: 115px"></span>`;
  document.body.append(splashLayer);

  window.setTimeout(() => {
    requestAnimationFrame(() => curtain.classList.add('is-leaving'));
  }, 420);
  curtain.addEventListener('transitionend', (event) => {
    if (event.target === curtain && event.propertyName === 'transform') {
      window.setTimeout(() => curtain.remove(), 250);
    }
  });
  window.setTimeout(() => curtain.remove(), 3000);
  window.setTimeout(() => splashLayer.remove(), 2400);
}

function initPortfolio() {
  initIntroCurtain();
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
