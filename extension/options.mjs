import { parseVideoId } from './video-link.mjs';
import { examplePrefix, savedExamples } from './saved-examples.mjs';

const storage = chrome.storage.local;
const form = document.querySelector('#example-form');
const saveButton = form.querySelector('button');
const shorts = document.querySelector('#hide-shorts');
const status = document.querySelector('#status');
const groups = {
  more: { list: document.querySelector('#more-list'), empty: document.querySelector('#more-empty') },
  less: { list: document.querySelector('#less-list'), empty: document.querySelector('#less-empty') },
};
let refreshVersion = 0;

function makeExample(key, example) {
  const id = key.slice(examplePrefix.length);
  const item = document.createElement('li');
  const link = document.createElement('a');
  const videoUrl = new URL('https://www.youtube.com/watch');
  videoUrl.searchParams.set('v', id);
  link.href = videoUrl.href;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.textContent = example.title || id;
  const remove = document.createElement('button');
  remove.type = 'button';
  remove.textContent = 'Remove';
  remove.setAttribute('aria-label', 'Remove ' + link.textContent);
  remove.addEventListener('click', async () => {
    remove.disabled = true;
    try {
      await navigator.locks.request(key, () => storage.remove(key));
      status.textContent = 'Example removed.';
      saveButton.focus();
    } catch {
      status.textContent = 'Could not remove the example.';
      remove.disabled = false;
    }
  });
  item.append(link, remove);
  return item;
}

function render(settings) {
  shorts.checked = settings.hideShorts === true;
  const examples = savedExamples(settings);
  for (const [direction, { list, empty }] of Object.entries(groups)) {
    const items = examples
      .filter(([, example]) => example.direction === direction)
      .map(([key, example]) => makeExample(key, example));
    list.replaceChildren(...items);
    empty.hidden = items.length > 0;
  }
}

async function refresh() {
  const version = ++refreshVersion;
  const settings = await storage.get();
  if (version === refreshVersion) render(settings);
}

try {
  await storage.setAccessLevel({ accessLevel: 'TRUSTED_CONTEXTS' });
  chrome.storage.onChanged.addListener(async (_changes, area) => {
    if (area === 'local') {
      try {
        await refresh();
      } catch {
        status.textContent = 'Could not refresh local preferences.';
      }
    }
  });
  await refresh();
  saveButton.disabled = false;
  shorts.disabled = false;
} catch {
  status.textContent = 'Could not load local preferences. Reload this page to try again.';
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (saveButton.disabled) return;
  const fields = new FormData(form);
  const id = parseVideoId(fields.get('link'));
  if (!id) {
    status.textContent = 'Enter a YouTube video, Shorts, or share link.';
    form.elements.link.focus();
    return;
  }

  saveButton.disabled = true;
  try {
    const key = examplePrefix + id;
    const title = fields.get('title').trim();
    await navigator.locks.request(key, async () => {
      const previous = title ? undefined : (await storage.get(key))[key];
      await storage.set({
        [key]: {
          direction: fields.get('direction'),
          title: title || previous?.title || '',
          savedAt: Date.now(),
        },
      });
    });
    form.elements.link.value = '';
    form.elements.title.value = '';
    status.textContent = 'Example saved.';
    form.elements.link.focus();
  } catch {
    status.textContent = 'Could not save the example.';
  } finally {
    saveButton.disabled = false;
  }
});

shorts.addEventListener('change', async () => {
  const enabled = shorts.checked;
  shorts.disabled = true;
  try {
    await storage.set({ hideShorts: enabled });
    status.textContent = 'Shorts preference saved.';
  } catch {
    shorts.checked = !enabled;
    status.textContent = 'Could not save the Shorts preference.';
  } finally {
    shorts.disabled = false;
  }
});
