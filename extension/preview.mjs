import { batches, fixtureReferences, samples } from './feed-fixtures.mjs';
import { decideCard, resolveReferences, shouldHide } from './feed-preview.mjs';
import { examplePrefix, savedExamples } from './saved-examples.mjs';
import { compareWithModel } from './semantic-preview.mjs';

const storage = chrome.storage.local;
const profile = document.querySelector('#profile');
const shorts = document.querySelector('#preview-shorts');
const preview = document.querySelector('#preview');
const apply = document.querySelector('#apply');
const reveal = document.querySelector('#reveal');
const loadMore = document.querySelector('#load-more');
const status = document.querySelector('#feed-status');
const compare = document.querySelector('#compare-ai');
const modelStatus = document.querySelector('#model-status');
const pending = document.querySelector('#pending');
const matches = document.querySelector('#matches');
const matchList = document.querySelector('#match-list');
const noMatches = document.querySelector('#no-matches');
const feed = document.querySelector('#feed');

let settings = {};
let shortOverride = false;
let mode = 'idle';
let batchCount = 1;
let ready = false;
let settingsVersion = 0;
let settingsPending = false;
let modelRequest;
let modelDecisions;

function currentCards() {
  return batches.slice(0, batchCount).flat();
}

function getReferences() {
  const examples = profile.value === 'saved'
    ? savedExamples(settings).map(([key, example]) => ({ ...example, id: key.slice(examplePrefix.length) }))
    : samples.map((id, index) => ({
        id,
        direction: (profile.value === 'documentaries') === (index === 0) ? 'more' : 'less',
      }));
  return resolveReferences(examples, fixtureReferences);
}

function cardItem(card, decision, title) {
  const item = document.createElement('li');
  item.dataset.cardId = card.id;
  item.hidden = shouldHide(decision, mode);

  const name = document.createElement('strong');
  name.textContent = card.title;
  item.append(name);
  if (card.duration) {
    item.append(document.createTextNode(' · ' + card.duration + (card.format === 'short' ? ' · Short' : '')));
  }
  if (card.clips) {
    const clips = document.createElement('ul');
    for (const clip of card.clips) {
      const child = document.createElement('li');
      child.textContent = clip;
      clips.append(child);
    }
    item.append(clips);
  }

  if (decision.kind !== 'unchanged') {
    const note = document.createElement('p');
    note.className = 'decision';
    const label = decision.kind === 'more' ? 'More like' : 'Less like';
    const basis = { topic: 'topic', style: 'style', both: 'topic and style' }[decision.basis];
    const source = basis ? 'On-device AI · ' + basis : 'Title match';
    note.textContent = decision.kind === 'shorts' ? 'Would hide · Shorts' : label + ' “' + title + '” · ' + source;
    item.append(note);
  }
  return item;
}

function render() {
  const { ready: references, pending: unresolved } = getReferences();
  const titles = new Map(references.map(reference => [reference.id, reference.title]));
  const matchesToShow = [];
  let exclusions = 0;
  const items = currentCards().map(card => {
    const baseline = mode === 'idle' ? { kind: 'unchanged' } : decideCard(card, references, shorts.checked);
    const decision = baseline.kind === 'shorts' ? baseline : modelDecisions?.get(card.id) ?? baseline;
    if (decision.kind === 'shorts') exclusions++;
    const title = titles.get(decision.reference);
    if (decision.kind === 'more') {
      const suggestion = document.createElement('li');
      suggestion.textContent = card.title + ' · Like “' + title + '”';
      matchesToShow.push(suggestion);
    }
    return cardItem(card, decision, title);
  });

  feed.replaceChildren(...items);
  matchList.replaceChildren(...matchesToShow);
  matches.hidden = mode === 'idle';
  noMatches.hidden = matchesToShow.length > 0;
  pending.hidden = mode === 'idle' || unresolved.length === 0;
  pending.textContent = 'Waiting for a title or fixture metadata: ' +
    unresolved.slice(0, 5).map(reference => reference.id).join(', ') +
    (unresolved.length > 5 ? ' and ' + (unresolved.length - 5) + ' more' : '') + '.';
  apply.disabled = mode !== 'preview' || !shorts.checked;
  reveal.disabled = mode !== 'applied';
  loadMore.disabled = !ready || batchCount >= batches.length;
  compare.disabled = !ready || settingsPending || mode === 'idle' || !references.length ||
    !!modelRequest || !globalThis.LanguageModel;
  if (ready) {
    if (mode === 'idle') status.textContent = 'Choose your examples and preview the sample feed.';
    else if (mode === 'preview') status.textContent = exclusions + ' Shorts cards or shelves marked. All cards are visible.';
    else status.textContent = exclusions + ' Shorts cards or shelves hidden.';
  }
}

function clearModel() {
  modelRequest?.abort();
  modelRequest = undefined;
  modelDecisions = undefined;
  modelStatus.textContent = globalThis.LanguageModel
    ? 'Optional AI preview. Chrome may download its model. It uses up to four recent examples from each list.'
    : 'On-device AI is unavailable in this browser. Title matching still works.';
}

async function syncSettings() {
  const version = ++settingsVersion;
  settingsPending = true;
  clearModel();
  render();
  try {
    const latest = await storage.get();
    if (version !== settingsVersion) return;
    settings = latest;
    if (!shortOverride) {
      const hideShorts = settings.hideShorts === true;
      if (shorts.checked !== hideShorts && mode === 'applied') mode = 'preview';
      shorts.checked = hideShorts;
    }
  } finally {
    if (version === settingsVersion) {
      settingsPending = false;
      render();
    }
  }
}

preview.addEventListener('click', () => {
  clearModel();
  mode = 'preview';
  render();
});
apply.addEventListener('click', () => {
  mode = 'applied';
  render();
});
reveal.addEventListener('click', () => {
  mode = 'preview';
  render();
});
loadMore.addEventListener('click', () => {
  clearModel();
  batchCount++;
  render();
});
profile.addEventListener('change', () => {
  clearModel();
  if (mode !== 'idle') mode = 'preview';
  render();
});
shorts.addEventListener('change', () => {
  clearModel();
  shortOverride = true;
  if (mode === 'applied') mode = 'preview';
  render();
});

compare.addEventListener('click', async () => {
  const model = globalThis.LanguageModel;
  if (!model || compare.disabled) return;
  const { ready: allReferences } = getReferences();
  const references = ['more', 'less'].flatMap(direction =>
    allReferences.filter(reference => reference.direction === direction).slice(0, 4));
  const candidates = currentCards().filter(card =>
    card.format === 'video' || (card.format === 'short' && !shorts.checked));

  clearModel();
  const request = new AbortController();
  modelRequest = request;
  modelStatus.textContent = 'Preparing on-device AI… Select Preview to cancel.';
  render();
  try {
    const result = await compareWithModel(model, candidates, references, request.signal, progress => {
      if (!request.signal.aborted) modelStatus.textContent = 'Preparing browser model · ' + progress + '%.';
    });
    if (request.signal.aborted) return;
    if (result.kind === 'ready') {
      modelDecisions = result.decisions;
      modelStatus.textContent = 'Showing on-device suggestions. Only the Shorts filter can hide cards.';
    } else if (result.kind === 'unavailable') {
      modelStatus.textContent = 'This device could not run Chrome’s model. Showing title matches.';
    } else {
      modelStatus.textContent = 'The AI response could not be used. Showing title matches.';
    }
  } catch {
    if (!request.signal.aborted) modelStatus.textContent = 'The AI comparison did not finish. Showing title matches.';
  } finally {
    if (modelRequest === request) {
      modelRequest = undefined;
      render();
    }
  }
});

clearModel();
render();
try {
  await storage.setAccessLevel({ accessLevel: 'TRUSTED_CONTEXTS' });
  chrome.storage.onChanged.addListener(async (_changes, area) => {
    if (area !== 'local') return;
    try {
      await syncSettings();
    } catch {
      status.textContent = 'Could not refresh your saved preferences.';
    }
  });
  await syncSettings();
  ready = true;
  for (const control of [profile, shorts, preview]) control.disabled = false;
  render();
} catch {
  status.textContent = 'Could not load your preferences. Reload this page to try again.';
}
