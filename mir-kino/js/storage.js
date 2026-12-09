const FAVORITES_KEY = 'mir-kino-favorites';
let memoryFavorites = [];

export function getFavorites() {
  try {
    const stored = JSON.parse(localStorage.getItem(FAVORITES_KEY) || '[]');
    return Array.isArray(stored) ? [...new Set(stored.filter(id => typeof id === 'string'))] : [];
  } catch {
    return memoryFavorites.slice();
  }
}

export function saveFavorites(ids) {
  memoryFavorites = [...new Set(ids)];
  try { localStorage.setItem(FAVORITES_KEY, JSON.stringify(memoryFavorites)); }
  catch { /* Избранное остаётся доступным в текущем сеансе. */ }
  return memoryFavorites.slice();
}

export function toggleFavorite(id) {
  const ids = getFavorites();
  const added = !ids.includes(id);
  saveFavorites(added ? [...ids, id] : ids.filter(item => item !== id));
  return added;
}
