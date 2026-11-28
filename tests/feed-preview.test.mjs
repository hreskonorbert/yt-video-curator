import assert from 'node:assert/strict';
import test from 'node:test';
import { decideCard, resolveReferences, shouldHide } from '../extension/feed-preview.mjs';

test('resolves fixtures by ID, prefers a supplied title, and reports pending links', () => {
  const examples = [
    { id: 'known', direction: 'more', title: '' },
    { id: 'custom', direction: 'less', title: 'My title' },
    { id: 'pending', direction: 'more', title: '' },
  ];
  const metadata = new Map([
    ['known', { title: 'Mars rover documentary', style: 'Documentary' }],
    ['custom', { title: 'Fixture title', style: 'Stunt spectacle' }],
  ]);
  assert.deepEqual(resolveReferences(examples, metadata), {
    ready: [
      { id: 'known', direction: 'more', title: 'Mars rover documentary', style: 'Documentary' },
      { id: 'custom', direction: 'less', title: 'My title', style: 'Stunt spectacle' },
    ],
    pending: [examples[2]],
  });
});

test('format exclusions cover Shorts cards and shelves and skip short regular uploads', () => {
  const regular = { id: 'fast', format: 'video', title: 'Quick bread tutorial', duration: '0:28' };
  const short = { id: 'clip', format: 'short', title: 'Quick bread tutorial' };
  const shelf = { id: 'shelf', format: 'shorts-shelf' };
  for (const card of [short, shelf]) {
    assert.equal(decideCard(card, [], true).kind, 'shorts');
    assert.equal(decideCard(card, [], false).kind, 'unchanged');
  }
  assert.equal(decideCard(regular, [], true).kind, 'unchanged');
  assert.equal(decideCard({ ...short, format: 'unknown' }, [], true).kind, 'unchanged');
});

test('the same title receives opposite suggestions under opposite preferences', () => {
  const card = { id: 'candidate', format: 'video', title: 'Inside a Mars rover documentary' };
  const ref = { id: 'reference', title: 'Building a Mars rover documentary' };
  assert.deepEqual(decideCard(card, [{ ...ref, direction: 'more' }], false), { kind: 'more', reference: 'reference' });
  assert.deepEqual(decideCard(card, [{ ...ref, direction: 'less' }], false), { kind: 'less', reference: 'reference' });
});

test('the baseline abstains on equally strong opposite or weak matches', () => {
  const card = { id: 'candidate', format: 'video', title: 'Deep sea documentary octopus' };
  const more = { id: 'yes', direction: 'more', title: 'Deep sea documentary coral' };
  const less = { id: 'no', direction: 'less', title: 'Deep sea documentary fish' };
  assert.equal(decideCard(card, [more, less], false).kind, 'unchanged');
  assert.equal(decideCard(card, [{ ...more, title: 'Cooking documentary' }], false).kind, 'unchanged');
});

test('only applied explicit exclusions can hide cards, including later additions', () => {
  for (const mode of ['idle', 'preview', 'applied']) {
    const lateShort = { id: 'later', format: 'short', title: 'Late clip' };
    const shortDecision = decideCard(lateShort, [], true);
    assert.equal(shouldHide(shortDecision, mode), mode === 'applied');
    assert.equal(shouldHide({ kind: 'less' }, mode), false);
    assert.equal(shouldHide({ kind: 'more' }, mode), false);
  }
});
