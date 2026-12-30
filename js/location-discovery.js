const searchInput = document.getElementById('place-search');
const placeCards = [...document.querySelectorAll('.place-card')];
const searchStatus = document.getElementById('search-status');
const noResults = document.getElementById('no-results');
const seasonList = document.getElementById('season-list');
const upcomingList = document.getElementById('upcoming-list');
const filterButtons = [...document.querySelectorAll('.filter-chip')];
let activeCategory = 'all';
let searchStatusTimer;

const placeSeasons = [
  {
    name: 'Kolkata',
    seasons: [
      { label: 'Durga Puja', months: [9, 10] },
      { label: 'Cooler city walks', months: [11, 12, 1, 2] }
    ]
  },
  {
    name: 'Darjeeling',
    seasons: [
      { label: 'Spring hills', months: [3, 4, 5] },
      { label: 'Autumn mountain views', months: [10, 11, 12] }
    ]
  },
  {
    name: 'Dooars',
    seasons: [
      { label: 'Cooler forest-and-river days', months: [11, 12, 1, 2] },
      { label: 'Early spring foothill walks', months: [3, 4] }
    ]
  },
  {
    name: 'Sundarbans',
    seasons: [{ label: 'Cooler boat-trip season', months: [11, 12, 1, 2] }]
  },
  {
    name: 'Digha coast',
    seasons: [{ label: 'Pleasant beach weather', months: [10, 11, 12, 1, 2] }]
  },
  {
    name: 'Santiniketan',
    seasons: [{ label: 'Winter arts & craft season', months: [12, 1, 2] }]
  }
];

const monthName = month => new Date(2025, month - 1, 1).toLocaleString(undefined, { month: 'short' });
const currentMonth = new Date().getMonth() + 1;
const currentYear = new Date().getFullYear();

function formatSeason(season, startYear) {
  const firstMonth = season.months[0];
  const lastMonth = season.months[season.months.length - 1];
  const endYear = lastMonth < firstMonth ? startYear + 1 : startYear;
  if (season.months.length === 1) return `${monthName(firstMonth)} ${startYear}`;
  if (endYear === startYear) return `${monthName(firstMonth)}–${monthName(lastMonth)} ${startYear}`;
  return `${monthName(firstMonth)} ${startYear}–${monthName(lastMonth)} ${endYear}`;
}

function getNextSeason(seasons) {
  const active = seasons.find(season => season.months.includes(currentMonth));
  if (active) return { label: `Now · ${active.label}`, window: formatSeason(active, currentYear) };

  const upcoming = seasons
    .map(season => ({
      ...season,
      nextMonth: season.months
        .map(month => (month - currentMonth + 12) % 12)
        .sort((a, b) => a - b)[0]
    }))
    .sort((a, b) => a.nextMonth - b.nextMonth)[0];
  const startYear = upcoming.months[0] < currentMonth ? currentYear + 1 : currentYear;

  return { label: `Next · ${upcoming.label}`, window: formatSeason(upcoming, startYear) };
}

function renderSeasonLists() {
  seasonList.replaceChildren();
  upcomingList.replaceChildren();

  placeSeasons.forEach(place => {
    const season = getNextSeason(place.seasons);
    const seasonItem = document.createElement('li');
    const name = document.createElement('strong');
    const period = document.createElement('span');
    name.textContent = place.name;
    period.textContent = season.label;
    seasonItem.append(name, period);
    seasonList.append(seasonItem);

    const upcomingItem = document.createElement('li');
    const upcomingName = document.createElement('strong');
    const upcomingPeriod = document.createElement('span');
    upcomingName.textContent = place.name;
    upcomingPeriod.textContent = `${season.label} · ${season.window}`;
    upcomingItem.append(upcomingName, upcomingPeriod);
    upcomingList.append(upcomingItem);
  });
}

function updatePlaceResults() {
  const query = searchInput.value.trim().toLocaleLowerCase();
  let visibleCount = 0;
  const categoryName = activeCategory === 'all'
    ? ''
    : filterButtons.find(button => button.dataset.filterCategory === activeCategory).textContent.trim().toLocaleLowerCase();

  placeCards.forEach(card => {
    const searchable = `${card.dataset.name} ${card.dataset.keywords}`.toLocaleLowerCase();
    const matchesSearch = searchable.includes(query);
    const matchesCategory = activeCategory === 'all' || card.dataset.categories.split(' ').includes(activeCategory);
    card.hidden = !matchesSearch || !matchesCategory;
    if (!card.hidden) visibleCount += 1;
  });

  noResults.hidden = visibleCount > 0;
  searchStatus.textContent = query || categoryName
    ? `${visibleCount} ${visibleCount === 1 ? 'place' : 'places'}${categoryName ? ` in ${categoryName}` : ''}${query ? ' found' : ''}`
    : 'Showing all places';
  searchStatus.classList.add('is-updating');
  window.clearTimeout(searchStatusTimer);
  searchStatusTimer = window.setTimeout(() => searchStatus.classList.remove('is-updating'), 420);
}

if (searchInput) {
  searchInput.addEventListener('input', updatePlaceResults);
  filterButtons.forEach(button => {
    button.addEventListener('click', () => {
      activeCategory = button.dataset.filterCategory;
      filterButtons.forEach(filter => {
        const isActive = filter === button;
        filter.classList.toggle('is-active', isActive);
        filter.setAttribute('aria-pressed', String(isActive));
      });
      updatePlaceResults();
    });
  });
}

renderSeasonLists();
