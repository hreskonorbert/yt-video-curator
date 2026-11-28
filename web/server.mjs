import { createHash, timingSafeEqual } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { pathToFileURL } from 'node:url';
import { curate, InputError, readRequest } from './curator.mjs';
import { makeProviders } from './providers.mjs';

const assets = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/style.css', ['style.css', 'text/css; charset=utf-8']],
  ['/app.js', ['app.js', 'text/javascript; charset=utf-8']],
]);
const requestLimit = 16_384;
const securityHeaders = {
  'Cache-Control': 'no-store',
  'Content-Security-Policy': "default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; img-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
  'Referrer-Policy': 'no-referrer',
  'X-Content-Type-Options': 'nosniff',
};

function reply(response, status, body) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  response.end(JSON.stringify(body));
}

function hash(value) {
  return createHash('sha256').update(value).digest();
}

function isSameOrigin(request) {
  if (request.headers['x-curator-request'] !== '1') return false;
  if (request.headers['sec-fetch-site'] && request.headers['sec-fetch-site'] !== 'same-origin') return false;
  if (!request.headers.origin) return true;
  try {
    return new URL(request.headers.origin).host === request.headers.host;
  } catch {
    return false;
  }
}

async function readJson(request) {
  const chunks = [];
  let size = 0;
  for await (const chunk of request.iterator({ destroyOnReturn: false })) {
    size += chunk.length;
    if (size > requestLimit) {
      request.resume();
      throw new InputError('The request is too large.');
    }
    chunks.push(chunk);
  }
  try {
    return JSON.parse(Buffer.concat(chunks));
  } catch {
    throw new InputError('Send a valid JSON request.');
  }
}

export function makeServer({ username, password, providers }) {
  if (!username || username.includes(':') || !password || password.length < 16) {
    throw new Error('Set APP_PASSWORD to at least 16 characters and use a username without a colon.');
  }
  const expected = hash(username + ':' + password);
  let busy = false;
  return createServer({ requestTimeout: 15_000, headersTimeout: 10_000 }, async (request, response) => {
    for (const [name, value] of Object.entries(securityHeaders)) response.setHeader(name, value);
    if (request.method === 'GET' && request.url === '/healthz') return reply(response, 200, { status: 'ok' });

    const authorization = request.headers.authorization;
    const supplied = authorization?.match(/^Basic ([A-Za-z0-9+/]+={0,2})$/i)?.[1];
    if (!supplied || !timingSafeEqual(hash(Buffer.from(supplied, 'base64')), expected)) {
      response.setHeader('WWW-Authenticate', 'Basic realm="Video Curator", charset="UTF-8"');
      return reply(response, 401, { error: 'Sign in to Video Curator.' });
    }

    try {
      if (request.method === 'GET' && assets.has(request.url)) {
        const [file, contentType] = assets.get(request.url);
        const content = await readFile(new URL('./public/' + file, import.meta.url));
        response.writeHead(200, { 'Content-Type': contentType });
        return response.end(content);
      }
      if (request.method === 'GET' && request.url === '/api/config') {
        return reply(response, 200, { ai: Boolean(providers.review), discovery: Boolean(providers.review && providers.search) });
      }
      if (request.method === 'POST' && request.url === '/api/curate') {
        if (!isSameOrigin(request)) return reply(response, 403, { error: 'Open the curator directly to run a search.' });
        if (request.headers['content-type']?.split(';')[0] !== 'application/json') {
          return reply(response, 415, { error: 'This endpoint accepts JSON.' });
        }
        if (Number(request.headers['content-length']) > requestLimit) {
          request.resume();
          return reply(response, 413, { error: 'The request is too large.' });
        }
        const input = readRequest(await readJson(request));
        if (busy) return reply(response, 429, { error: 'Another queue is running. Try again in a moment.' });
        const controller = new AbortController();
        response.on('close', () => controller.abort());
        busy = true;
        try {
          const results = await curate(input, providers, AbortSignal.any([controller.signal, AbortSignal.timeout(55_000)]));
          if (!response.destroyed) return reply(response, 200, results);
        } finally {
          busy = false;
        }
        return;
      }
      reply(response, 404, { error: 'Page not found.' });
    } catch (error) {
      if (response.destroyed) return;
      if (error instanceof InputError) return reply(response, 400, { error: error.message });
      reply(response, 500, { error: 'The curator could not complete this request.' });
    }
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { APP_USER = 'curator', APP_PASSWORD, GEMINI_API_KEY, GEMINI_MODEL = 'gemini-3.6-flash',
    YOUTUBE_API_KEY, PORT = '3000', HOST = '0.0.0.0' } = process.env;
  const providers = makeProviders({ geminiKey: GEMINI_API_KEY, geminiModel: GEMINI_MODEL, youtubeKey: YOUTUBE_API_KEY });
  const port = Number(PORT);
  if (!Number.isInteger(port) || port < 1 || port > 65_535) throw new Error('PORT must be between 1 and 65535.');
  makeServer({ username: APP_USER, password: APP_PASSWORD, providers }).listen(port, HOST, () => {
    console.log('Video Curator listening on port ' + port);
  });
}
