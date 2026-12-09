import { genres, loadFilms, filterFilms } from './data.js';
import { getFavorites, saveFavorites, toggleFavorite } from './storage.js';
import { renderFilms, renderGenres, syncFavoriteButtons, notify, escapeHtml, genreUrl } from './ui.js';

const $ = selector => document.querySelector(selector);
const page = document.body.dataset.page;
let films = [];

function initHeader() {
  const themeToggle = $('#theme-toggle');
  function updateThemeButton() {
    const dark = document.documentElement.dataset.theme !== 'light';
    $('#theme-icon').textContent = dark ? '☀' : '☾';
    themeToggle.setAttribute('aria-label', dark ? 'Включить светлую тему' : 'Включить тёмную тему');
    themeToggle.title = themeToggle.getAttribute('aria-label');
  }
  updateThemeButton();
  themeToggle.addEventListener('click', () => {
    const theme = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem('mir-kino-theme', theme); } catch { /* Настройка действует на текущей странице. */ }
    updateThemeButton();
  });
  const menu = $('#menu-toggle');
  const nav = $('#navigation');
  function setMenu(open) {
    nav.classList.toggle('nav--open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    menu.firstElementChild.textContent = open ? '×' : '☰';
  }
  menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', event => { if (event.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') { setMenu(false); menu.focus(); } });
  window.matchMedia('(min-width: 851px)').addEventListener('change', event => { if (event.matches) setMenu(false); });
}

function initCatalog() {
  const form = $('#filters');
  const search = $('#search');
  const genre = $('#genre');
  const sort = $('#sort');
  genres.forEach(item => genre.add(new Option(item.name, item.name)));
  const params = new URLSearchParams(location.search);
  if (genres.some(item => item.name === params.get('genre'))) genre.value = params.get('genre');
  function update() {
    const result = filterFilms(films, search.value, genre.value, sort.value);
    renderFilms($('#catalog-grid'), result);
    $('#result-count').textContent = `Найдено: ${result.length} из ${films.length}`;
    $('#catalog-empty').hidden = result.length !== 0;
  }
  form.addEventListener('submit', event => { event.preventDefault(); update(); });
  search.addEventListener('input', update);
  genre.addEventListener('change', update);
  sort.addEventListener('change', update);
  form.addEventListener('reset', () => requestAnimationFrame(update));
  $('#clear-filters').addEventListener('click', () => form.reset());
  update();
}

function initMovie() {
  const id = new URLSearchParams(location.search).get('id');
  const film = films.find(item => item.id === id);
  if (!film) {
    $('#movie-detail').innerHTML = '<div class="empty"><h1>Фильм не найден</h1><p>Проверьте ссылку или выберите фильм в каталоге.</p><a class="button button--primary" href="catalog.html">К каталогу</a></div>';
    return;
  }
  const title = escapeHtml(film.title);
  document.title = `${film.title} — Мир кино`;
  $('#movie-crumb').textContent = film.title;
  $('#movie-detail').innerHTML = `<article class="movie-detail"><img class="movie-detail__poster" src="${escapeHtml(film.image)}" alt="Графическая обложка фильма ${title}" width="420" height="600"><div><span class="eyebrow">КАРТОЧКА ФИЛЬМА</span><h1>${title}</h1><p class="movie-detail__original">${escapeHtml(film.originalTitle)}</p><div class="movie-detail__tags"><span class="tag">${film.year}</span><a class="tag" href="${genreUrl(film.genre)}">${escapeHtml(film.genre)}</a></div><h2>О фильме</h2><p class="movie-detail__description">${escapeHtml(film.description)}</p><dl class="movie-detail__facts"><dt>Режиссёр</dt><dd>${escapeHtml(film.director)}</dd><dt>В ролях</dt><dd>${escapeHtml(film.cast)}</dd><dt>Год выпуска</dt><dd>${film.year}</dd></dl><div class="movie-detail__actions"><button class="button button--primary" type="button" data-favorite="${escapeHtml(film.id)}" data-title="${title}">♡ В избранное</button><a class="button button--secondary" href="catalog.html">← К каталогу</a></div></div></article>`;
  const related = films.filter(item => item.genre === film.genre && item.id !== film.id);
  $('#related-section').hidden = !related.length;
  $('#related-link').href = genreUrl(film.genre);
  renderFilms($('#related-grid'), related);
  syncFavoriteButtons();
}

function renderFavorites() {
  const ids = getFavorites();
  const saved = ids.map(id => films.find(film => film.id === id)).filter(Boolean);
  renderFilms($('#favorites-grid'), saved);
  $('#favorite-count').textContent = `В коллекции: ${saved.length}`;
  $('#favorites-empty').hidden = saved.length > 0;
  $('#clear-favorites').hidden = saved.length === 0;
}

function initFeedback() {
  const form = $('#feedback');
  const status = $('#feedback-status');
  form.addEventListener('input', event => {
    if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) event.target.setCustomValidity('');
    status.hidden = true;
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const name = form.elements.namedItem('name');
    const message = form.elements.namedItem('message');
    name.setCustomValidity(name.value.trim().length < 2 ? 'Введите имя (не менее двух символов).' : '');
    message.setCustomValidity(message.value.trim().length < 10 ? 'Введите сообщение (не менее десяти символов).' : '');
    if (!form.reportValidity()) return;
    status.textContent = `Спасибо, ${name.value.trim()}! Форма заполнена корректно. В учебной версии сообщение не отправляется на сервер.`;
    status.hidden = false;
    form.reset();
  });
}

function initFavoriteEvents() {
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-favorite]');
    if (!button || !films.some(film => film.id === button.dataset.favorite)) return;
    const added = toggleFavorite(button.dataset.favorite);
    if (page === 'favorites') {
      renderFavorites();
      const next = $('#favorites-grid [data-favorite]') || $('#favorites-empty a');
      next?.focus();
    } else syncFavoriteButtons();
    notify(added ? 'Фильм добавлен в избранное' : 'Фильм удалён из избранного');
  });
  window.addEventListener('storage', event => {
    if (event.key === 'mir-kino-favorites' || event.key === null) {
      if (page === 'favorites') renderFavorites();
      else syncFavoriteButtons();
    }
  });
}

async function init() {
  initHeader();
  if (page === 'about') { initFeedback(); return; }
  try {
    films = await loadFilms();
    initFavoriteEvents();
    if (page === 'index') {
      const featuredIds = ['interstellar', 'grand-budapest', 'shawshank', 'shutter-island', 'mad-max', 'alien'];
      renderFilms($('#featured'), featuredIds.map(id => films.find(film => film.id === id)).filter(Boolean));
      renderGenres($('#home-genres'), genres, films);
    }
    if (page === 'catalog') initCatalog();
    if (page === 'genres') renderGenres($('#genres-grid'), genres, films, true);
    if (page === 'movie') initMovie();
    if (page === 'favorites') {
      renderFavorites();
      $('#clear-favorites').addEventListener('click', () => {
        if (window.confirm('Удалить все фильмы из избранного?')) {
          saveFavorites([]); renderFavorites(); $('#favorites-empty a').focus(); notify('Избранное очищено');
        }
      });
    }
  } catch (error) {
    console.error(error);
    const message = document.createElement('p');
    message.className = 'empty';
    message.textContent = 'Не удалось загрузить каталог. Откройте сайт через локальный HTTP-сервер или GitHub Pages.';
    $('#main').append(message);
  }
}

init();
