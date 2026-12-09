// Применение сохранённой темы до загрузки стилей.
try {
  document.documentElement.dataset.theme = localStorage.getItem('mir-kino-theme') === 'light' ? 'light' : 'dark';
} catch {
  document.documentElement.dataset.theme = 'dark';
}
