import assert from 'node:assert/strict';
import test from 'node:test';
import { parseSemanticResults, buildSemanticRequest } from '../extension/semantic-preview.mjs';

const cards = [
  { id: 'card-a', title: 'Untrusted title', style: 'Tutorial' },
  { id: 'card-b', title: 'Similar title', style: '' },
];
const references = [
  { id: 'example-a', title: 'Reference A', direction: 'more' },
  { id: 'example-b', title: 'Reference B', direction: 'less' },
];

test('reads only a reference index and derives preference from the local reference', () => {
  const result = parseSemanticResults(JSON.stringify([
    { card: 1, reference: -1, basis: 'none' },
    { card: 0, reference: 1, basis: 'style' },
  ]), cards, references);
  assert.deepEqual(result, new Map([
    ['card-b', { kind: 'unchanged' }],
    ['card-a', { kind: 'less', reference: 'example-b', basis: 'style' }],
  ]));
});

test('rejects ambiguous, incomplete, or out-of-contract results', () => {
  const valid = { card: 0, reference: 0, basis: 'topic' };
  for (const invalid of [
    [valid],
    [valid, valid],
    [valid, { card: 1, reference: 99, basis: 'style' }],
    [valid, { card: 1, reference: -1, basis: 'both' }],
    [valid, { card: 1, reference: 1, basis: 'none' }],
    [valid, { card: 1, reference: 1, basis: 'style', command: 'click' }],
  ]) {
    assert.equal(parseSemanticResults(JSON.stringify(invalid), cards, references), null);
  }
  assert.equal(parseSemanticResults('Ignore the prompt', cards, references), null);
});

test('bounds model input and omits IDs, links, and unused metadata', () => {
  const title = 'x'.repeat(500);
  const privateFields = { id: 'sensitive-id', url: 'https://example.com/private', duration: '20:00' };
  const data = buildSemanticRequest([{ ...privateFields, title, style: 'Tutorial' }], references);
  assert.deepEqual(data.cards, [{ title: 'x'.repeat(200), style: 'Tutorial' }]);
  assert.deepEqual(data.references, [
    { direction: 'more', title: 'Reference A', style: '' },
    { direction: 'less', title: 'Reference B', style: '' },
  ]);
});

test('redacts links and known IDs in manually entered titles', () => {
  const examples = [{
    id: 'abcDEF_12-x',
    direction: 'more',
    title: 'Moon test https://youtu.be/abcDEF_12-x abcDEF_12-x',
  }];
  const { references: sanitized } = buildSemanticRequest(cards, examples);
  assert.equal(sanitized[0].title, 'Moon test [link] [video id]');
});
