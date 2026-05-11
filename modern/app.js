const summaryEl = document.getElementById('summary');
const gridEl = document.getElementById('problemGrid');
const emptyEl = document.getElementById('emptyState');
const statsEl = document.getElementById('stats');
const searchEl = document.getElementById('searchInput');
const filterEl = document.getElementById('difficultyFilter');

const state = {
  problems: [],
  visible: []
};

function chip(value) {
  const span = document.createElement('span');
  span.className = 'tag';
  span.textContent = value;
  return span;
}

function buildCard(item) {
  const card = document.createElement('article');
  card.className = 'card';
  const tags = item.tags.slice(0, 4).map(chip);
  const meta = document.createElement('div');
  meta.className = 'meta';
  meta.append(
    Object.assign(document.createElement('span'), { textContent: `#${item.id}` }),
    Object.assign(document.createElement('span'), { textContent: `Difficulty: ${item.difficulty}` }),
    Object.assign(document.createElement('span'), { textContent: `Week: ${item.week}` })
  );

  tags.forEach((t) => meta.appendChild(t));

  const links = document.createElement('div');
  links.className = 'links';
  const notes = Object.assign(document.createElement('a'), {
    href: encodeUriPath(item.notes),
    target: '_blank',
    rel: 'noreferrer',
    textContent: 'View notes'
  });
  const solution = Object.assign(document.createElement('a'), {
    href: encodeUriPath(item.solution),
    target: '_blank',
    rel: 'noreferrer',
    textContent: 'View solution'
  });
  links.append(notes, solution);

  const title = document.createElement('h2');
  title.textContent = item.title;
  card.appendChild(title);
  card.appendChild(meta);
  card.appendChild(links);
  return card;
}

function encodeUriPath(value) {
  return encodeURI(value).replace(/#/g, '%23');
}

function render() {
  const search = searchEl.value.trim().toLowerCase();
  const diff = filterEl.value;
  state.visible = state.problems.filter((entry) => {
    const haystack = `${entry.id} ${entry.title} ${entry.difficulty} ${entry.tags.join(' ')} ${entry.week}`.toLowerCase();
    const matchesSearch = !search || haystack.includes(search);
    const matchesDiff = diff === 'all' || entry.difficulty === diff;
    return matchesSearch && matchesDiff;
  });

  gridEl.replaceChildren();
  statsEl.replaceChildren();

  if (state.visible.length === 0) {
    emptyEl.classList.remove('hidden');
  } else {
    emptyEl.classList.add('hidden');
  }

  const all = state.problems.length;
  const easy = state.problems.filter((p) => p.difficulty === 'easy').length;
  const medium = state.problems.filter((p) => p.difficulty === 'medium').length;
  const hard = state.problems.filter((p) => p.difficulty === 'hard').length;
  const summaryCounts = [
    ['Total', all],
    ['Easy', easy],
    ['Medium', medium],
    ['Hard', hard],
    ['Visible', state.visible.length]
  ];

  summaryCounts.forEach(([label, value]) => {
    const stat = document.createElement('div');
    stat.className = 'stat';
    const strong = document.createElement('strong');
    strong.textContent = value;
    const small = document.createElement('span');
    small.textContent = label;
    stat.append(strong, small);
    statsEl.appendChild(stat);
  });

  state.visible.forEach((item) => gridEl.appendChild(buildCard(item)));
  summaryEl.textContent = `${state.visible.length} of ${all} problems shown for your current filter.`;
}

function flatten(manifest) {
  const list = [];
  manifest.weeks.forEach((week) => {
    week.problems.forEach((problem) => {
      list.push({ ...problem, week: week.name, difficulty: problem.difficulty.toLowerCase() });
    });
  });
  return list.sort((a, b) => parseInt(a.id, 10) - parseInt(b.id, 10));
}

async function boot() {
  try {
    const response = await fetch('problem-manifest.json');
    if (!response.ok) throw new Error(`Failed to load manifest: ${response.status}`);
    const manifest = await response.json();
    state.problems = flatten(manifest);
    render();
  } catch (error) {
    summaryEl.textContent = `Could not initialize dashboard: ${error.message}`;
  }
}

searchEl.addEventListener('input', render);
filterEl.addEventListener('change', render);
boot();
