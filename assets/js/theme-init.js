(function () {
  const storageKey = 'portfolio-theme';
  let saved = null;

  try {
    saved = window.localStorage.getItem(storageKey);
  } catch {
    saved = null;
  }

  const theme = saved === 'light' || saved === 'dark' ? saved : 'dark';
  const root = document.documentElement;

  root.classList.toggle('dark', theme === 'dark');
  root.setAttribute('data-theme', theme);
})();
