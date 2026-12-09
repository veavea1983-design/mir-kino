export const genres = [
  { name: 'Фантастика', symbol: '✦', color: '#334d75', description: 'Будущее, космос и миры за пределами привычного.' },
  { name: 'Комедия', symbol: '☼', color: '#795032', description: 'Лёгкие истории, необычные ситуации и юмор.' },
  { name: 'Драма', symbol: '◈', color: '#6b405a', description: 'Человеческие судьбы, выбор и сильные эмоции.' },
  { name: 'Триллер', symbol: '◉', color: '#385b5d', description: 'Напряжение, тайны и неожиданные повороты.' },
  { name: 'Боевик', symbol: 'ϟ', color: '#844234', description: 'Динамичные события, риск и приключения.' },
  { name: 'Ужасы', symbol: '☾', color: '#514266', description: 'Мрачная атмосфера и истории, которые пугают.' }
];

export async function loadFilms() {
  const response = await fetch(new URL('../data/films.json', import.meta.url));
  if (!response.ok) throw new Error('Не удалось загрузить каталог.');
  return response.json();
}

export function filterFilms(films, query, genre, sort) {
  const normalized = query.trim().toLocaleLowerCase('ru');
  const result = films.filter(film => {
    const matchesText = [film.title, film.originalTitle].some(title => title.toLocaleLowerCase('ru').includes(normalized));
    return matchesText && (!genre || film.genre === genre);
  });
  if (sort === 'new') result.sort((a, b) => b.year - a.year);
  if (sort === 'old') result.sort((a, b) => a.year - b.year);
  if (sort === 'title') result.sort((a, b) => a.title.localeCompare(b.title, 'ru'));
  return result;
}
