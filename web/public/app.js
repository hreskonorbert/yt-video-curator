const get = id => document.getElementById(id);
const form = get('curate');
const goal = get('goal');
const shorts = get('shorts');
const useAi = get('use-ai');
const discover = get('discover');
const submit = get('submit');
const feedback = get('feedback');
const results = get('results');
const saveKey = 'video-curator-goal';

function saveGoal() {
  try {
    localStorage.setItem(saveKey, JSON.stringify({ goal: goal.value, hideShorts: shorts.checked }));
  } catch {
    // Private browsing may disable local storage.
  }
}

try {
  const saved = JSON.parse(localStorage.getItem(saveKey));
  if (saved && typeof saved.goal === 'string') goal.value = saved.goal;
  if (typeof saved?.hideShorts === 'boolean') shorts.checked = saved.hideShorts;
} catch {
  // The form remains usable if preferences cannot be restored.
}

function request(path, options) {
  return fetch(path, options).then(async response => {
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.error || 'The request could not be completed.');
    return payload;
  });
}

function linkTo(url, text, className) {
  const link = document.createElement('a');
  link.href = url;
  link.textContent = text;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  if (className) link.className = className;
  return link;
}

function textElement(tag, text, className) {
  const element = document.createElement(tag);
  element.textContent = text;
  if (className) element.className = className;
  return element;
}

function show(result) {
  const videoList = get('videos');
  videoList.replaceChildren(...result.videos.map(video => {
    const item = document.createElement('li');
    const source = video.evidence === 'video' ? 'YouTube · AI reviewed' : 'YouTube · Added by you';
    item.append(textElement('p', source, 'hint'), textElement('h3', video.title));
    if (video.reason) item.append(textElement('p', video.reason));
    item.append(linkTo(video.url, 'Watch on YouTube', 'watch'));
    return item;
  }));
  videoList.hidden = !result.videos.length;
  get('empty').hidden = true;

  get('criteria').replaceChildren(...result.criteria.map(criterion => textElement('li', criterion)));
  get('criteria-section').hidden = !result.criteria.length;
  get('queries').replaceChildren(...result.queries.map(query => {
    const item = document.createElement('li');
    const url = new URL('https://www.youtube.com/results');
    url.searchParams.set('search_query', query);
    item.append(linkTo(url.href, query));
    return item;
  }));
  get('search-section').hidden = !result.queries.length;

  const notes = [...result.notices];
  if (result.mode === 'ai') {
    if (result.videos.length) notes.unshift('Showing matches from the videos reviewed.');
    else if (!result.attempted) notes.unshift('Add a public video link or enable candidate search to review videos.');
    else if (result.failed === result.attempted) notes.unshift('None of the candidates could be analyzed. Try a different public link.');
    else notes.unshift('No reviewed videos met this goal.');
    if (result.skipped) notes.push(result.skipped + ' excluded.');
    if (result.uncertain) notes.push(result.uncertain + ' uncertain and left out.');
    if (result.failed) notes.push(result.failed + ' could not be analyzed.');
  } else {
    notes.unshift('Manual queue. Shorts are excluded only when pasted as a Shorts link.');
    if (result.skipped) notes.push(result.skipped + ' confirmed Shorts excluded.');
  }
  feedback.textContent = notes.join(' ');
}

useAi.addEventListener('change', () => { discover.disabled = !useAi.checked; });

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (submit.disabled) return;
  saveGoal();
  submit.disabled = true;
  submit.textContent = 'Building queue…';
  results.setAttribute('aria-busy', 'true');
  feedback.textContent = 'Building your queue…';
  try {
    const payload = await request('/api/curate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Curator-Request': '1' },
      body: JSON.stringify({
        goal: goal.value, links: get('links').value, hideShorts: shorts.checked,
        useAi: useAi.checked, discover: useAi.checked && !discover.disabled && discover.checked,
      }),
    });
    show(payload);
  } catch (error) {
    feedback.textContent = error.message;
  } finally {
    results.setAttribute('aria-busy', 'false');
    submit.textContent = 'Build watch queue';
    submit.disabled = false;
  }
});

request('/api/config').then(config => {
  get('provider-options').hidden = !config.ai;
  get('discovery-option').hidden = !config.discovery;
  get('config-status').textContent = config.ai ? '' : 'Gemini is unconfigured. You can use a manual queue and open a YouTube search.';
  submit.disabled = false;
}).catch(() => {
  get('config-status').textContent = 'Could not load the curator. Reload this page to try again.';
});
