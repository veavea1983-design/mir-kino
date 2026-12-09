import { getFavorites } from './storage.js';

export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}

export const filmUrl = id => `movie.html?id=${encodeURIComponent(id)}`;
export const genreUrl = genre => `catalog.html?genre=${encodeURIComponent(genre)}`;

export function posterMarkup(film, className, lazy = true) {
  const title = escapeHtml(film.title);
  return `<img class="${className}" src="${escapeHtml(film.image)}" data-poster-backup="${escapeHtml(film.posterBackup || '')}" alt="Постер фильма ${title}" width="500" height="750" ${lazy ? 'loading="lazy"' : ''} decoding="async">`;
}

export function initPosterFallback() {
  document.addEventListener('error', event => {
    const image = event.target;
    if (!(image instanceof HTMLImageElement) || !image.hasAttribute('data-poster-backup')) return;
    const backup = image.dataset.posterBackup;
    if (backup) { image.dataset.posterBackup = ''; image.src = backup; }
    else { image.removeAttribute('data-poster-backup'); image.src = 'images/poster-unavailable.svg'; }
  }, true);
}

export function filmCard(film) {
  const title = escapeHtml(film.title);
  const url = filmUrl(film.id);
  const saved = getFavorites().includes(film.id);
  return `<article class="film-card">
    <a class="film-card__poster" href="${url}" aria-label="Подробнее: ${title}">${posterMarkup(film, 'film-card__image')}</a>
    <button class="favorite-button" type="button" data-favorite="${escapeHtml(film.id)}" data-title="${title}" aria-pressed="${saved}" aria-label="${saved ? 'Удалить из избранного' : 'Добавить в избранное'}: ${title}">${saved ? '♥' : '♡'}</button>
    <div class="film-card__body"><a class="film-card__title" href="${url}">${title}</a><p class="film-card__meta"><span>${film.year}</span><span aria-hidden="true">·</span><span>${escapeHtml(film.genre)}</span></p></div>
  </article>`;
}

export function renderFilms(container, films) {
  container.innerHTML = films.map(filmCard).join('');
}

export function renderGenres(container, genres, films, detailed = false) {
  container.innerHTML = genres.map(genre => {
    const count = films.filter(film => film.genre === genre.name).length;
    return `<a class="genre-card" href="${genreUrl(genre.name)}" ><div class="genre-card__top"><span class="genre-card__symbol" aria-hidden="true">${genre.symbol}</span><span class="genre-card__count">${count} фильма →</span></div><div><h3>${escapeHtml(genre.name)}</h3>${detailed ? `<p>${escapeHtml(genre.description)}</p>` : ''}</div></a>`;
  }).join('');
}

export function syncFavoriteButtons() {
  const favorites = getFavorites();
  document.querySelectorAll('[data-favorite]').forEach(button => {
    const saved = favorites.includes(button.dataset.favorite);
    button.setAttribute('aria-pressed', String(saved));
    button.setAttribute('aria-label', `${saved ? 'Удалить из избранного' : 'Добавить в избранное'}: ${button.dataset.title}`);
    button.textContent = button.classList.contains('favorite-button') ? (saved ? '♥' : '♡') : (saved ? '♥ В избранном' : '♡ В избранное');
  });
}

let toastTimer;
export function notify(message) {
  const toast = document.querySelector('#toast');
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, 2500);
}
