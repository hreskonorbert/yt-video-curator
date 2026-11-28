import assert from 'node:assert/strict';
import test from 'node:test';
import { curate, readRequest } from '../web/curator.mjs';
import { makeServer } from '../web/server.mjs';
import { makeProviders } from '../web/providers.mjs';

test('validates YouTube links, deduplicates by ID, and keeps explicit Shorts evidence', () => {
  const result = readRequest({
    goal: 'Engineering tutorials',
    links: 'https://youtu.be/12345678901\nhttps://www.youtube.com/shorts/12345678901',
    hideShorts: true,
  });
  assert.deepEqual(result.videos, [{ id: '12345678901', short: true }]);
  assert.throws(() => readRequest({ goal: 'Video styles', links: 'https://localhost/watch?v=12345678901' }), /YouTube video link/);
});

test('only evaluated matches enter the AI queue and unknown formats honor Hide Shorts', async () => {
  const input = readRequest({
    goal: 'Calm electronics demonstrations',
    links: 'https://youtu.be/12345678901',
    hideShorts: true,
    useAi: true,
    discover: true,
  });
  const candidates = ['abcdefghijk', '98765432100', 'hideShort01', 'errorVideo1'];
  const result = await curate(input, {
    plan: async () => ({ queries: ['bench electronics tutorial'], criteria: ['demonstration'] }),
    search: async () => candidates,
    review: async id => {
      if (id === 'errorVideo1') throw new Error('provider offline');
      return {
        title: id, reason: 'Reason', score: 90,
        verdict: id === '98765432100' ? 'uncertain' : 'match',
        format: id === 'hideShort01' ? 'short' : id === 'abcdefghijk' ? 'unknown' : 'regular',
      };
    },
  });
  assert.deepEqual(result.videos.map(video => video.id), ['12345678901']);
  assert.equal(result.videos[0].url, 'https://www.youtube.com/watch?v=12345678901');
  assert.equal(result.uncertain, 2);
  assert.equal(result.skipped, 1);
  assert.equal(result.failed, 1);
});

test('search retrieves only candidate IDs and video review uses the Gemini video input contract', async () => {
  const payload = {
    title: 'A hands-on tutorial', reason: 'The instructor demonstrates the assembly at 02:30.',
    verdict: 'match', format: 'regular', score: 87,
  };
  const fetcher = async (url, options) => {
    const endpoint = new URL(url);
    if (endpoint.hostname === 'www.googleapis.com') {
      assert.equal(endpoint.pathname, '/youtube/v3/search');
      assert.equal(endpoint.searchParams.get('part'), 'snippet');
      assert.equal(endpoint.searchParams.get('fields'), 'items(id/videoId)');
      assert.equal(endpoint.searchParams.get('q'), 'electronics');
      return Response.json({ items: [{ id: { videoId: '12345678901' } }, { id: { videoId: 'unsafe/id' } }] });
    }
    assert.equal(endpoint.href, 'https://generativelanguage.googleapis.com/v1beta/interactions');
    assert.equal(options.headers['x-goog-api-key'], 'fake-gemini-key');
    const body = JSON.parse(options.body);
    assert.equal(body.store, false);
    assert.equal(body.response_format.mime_type, 'application/json');
    assert.deepEqual(body.input[1], { type: 'video', uri: 'https://www.youtube.com/watch?v=12345678901' });
    return Response.json({
      status: 'completed',
      steps: [{ type: 'model_output', content: [{ type: 'text', text: JSON.stringify(payload) }] }],
    });
  };
  const providers = makeProviders({
    youtubeKey: 'fake-youtube-key', geminiKey: 'fake-gemini-key', geminiModel: 'test-model',
  }, fetcher);
  const signal = new AbortController().signal;
  assert.deepEqual(await providers.search('electronics', signal), ['12345678901']);
  assert.deepEqual(await providers.review('12345678901', 'tutorials', [], signal), payload);
});

test('explicit consent gates all providers and preserves a separate manual queue', async () => {
  const input = readRequest({ goal: 'Long explanations of bicycles', links: 'https://youtu.be/12345678901' });
  const unexpected = () => assert.fail('A provider was called without consent');
  const result = await curate(input, { plan: unexpected, search: unexpected, review: unexpected });
  assert.equal(result.mode, 'manual');
  assert.equal(result.videos[0].id, '12345678901');
  assert.deepEqual(result.queries, ['Long explanations of bicycles']);
});

test('serves health separately, requires authentication, and rejects cross-site work', async t => {
  const config = { username: 'curator', password: 'integration-test-only-pass', providers: {} };
  const server = makeServer(config);
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const endpoint = 'http://127.0.0.1:' + server.address().port;
  const authorization = 'Basic ' + Buffer.from('curator:integration-test-only-pass').toString('base64');
  assert.equal((await fetch(endpoint + '/healthz')).status, 200);
  assert.equal((await fetch(endpoint)).status, 401);
  assert.equal((await fetch(endpoint, { headers: { authorization } })).status, 200);
  const request = {
    method: 'POST',
    headers: { authorization, 'content-type': 'application/json', 'x-curator-request': '1' },
    body: JSON.stringify({ goal: 'Learn electronics' }),
  };
  assert.equal((await fetch(endpoint + '/api/curate', {
    ...request, headers: { ...request.headers, origin: 'https://elsewhere.invalid' },
  })).status, 403);
  const valid = await fetch(endpoint + '/api/curate', request);
  assert.equal(valid.status, 200);
  assert.equal((await valid.json()).mode, 'manual');
});
