import { parseVideoId } from '../extension/video-link.mjs';

export const candidateLimit = 5;
export const videoIdPattern = /^[A-Za-z0-9_-]{11}$/;
const watchUrl = id => 'https://www.youtube.com/watch?v=' + id;

export class InputError extends Error {}

export function readRequest(body) {
  const goal = body?.goal;
  const links = body?.links ?? '';
  if (typeof goal !== 'string' || goal.trim().length < 3 || goal.length > 2000) {
    throw new InputError('Enter a viewing goal between 3 and 2,000 characters.');
  }
  if (typeof links !== 'string' || links.length > 6000) throw new InputError('The video link list is too long.');
  const lines = links.split(/\s+/u).filter(Boolean);
  if (lines.length > candidateLimit) throw new InputError('Enter up to five YouTube links.');
  const videos = new Map();
  for (const link of lines) {
    const id = parseVideoId(link);
    if (!id) throw new InputError('Use a YouTube video link on each line.');
    const short = new URL(link).pathname.startsWith('/shorts/');
    videos.set(id, Boolean(videos.get(id) || short));
  }
  return {
    goal: goal.trim(),
    videos: [...videos].map(([id, short]) => ({ id, short })),
    hideShorts: body.hideShorts === true,
    useAi: body.useAi === true,
    discover: body.discover === true,
  };
}

export async function curate(input, providers, signal) {
  const result = {
    mode: input.useAi && providers.review ? 'ai' : 'manual',
    queries: [input.goal.slice(0, 140)],
    criteria: [],
    videos: [],
    skipped: 0,
    uncertain: 0,
    failed: 0,
    attempted: 0,
    notices: [],
  };
  const candidates = new Set();
  for (const video of input.videos) {
    if (input.hideShorts && video.short) result.skipped++;
    else candidates.add(video.id);
  }
  if (result.mode === 'manual') {
    result.videos = [...candidates].map(id => ({
      id, url: watchUrl(id), title: 'YouTube video ' + id, evidence: 'manual',
    }));
    return result;
  }

  const plan = providers.plan && await providers.plan(input.goal, input.hideShorts, signal).catch(() => null);
  if (plan?.queries.length) {
    result.queries = plan.queries;
    result.criteria = plan.criteria;
  } else {
    result.notices.push('Search planning was unavailable. The original goal is available as a search.');
  }

  if (input.discover && providers.search && candidates.size < candidateLimit) {
    try {
      const found = await providers.search(result.queries[0], signal);
      const explicitShorts = new Set(input.videos.filter(video => video.short).map(video => video.id));
      for (const id of found) {
        if (candidates.size >= candidateLimit) break;
        if (videoIdPattern.test(id) && !candidates.has(id) && !(input.hideShorts && explicitShorts.has(id))) {
          candidates.add(id);
        }
      }
    } catch {
      result.notices.push('YouTube search was unavailable. You can open a suggested search and paste a video link.');
    }
  }

  const candidateIds = [...candidates];
  result.attempted = candidateIds.length;
  const reviewed = await Promise.allSettled(candidateIds.map(id =>
    providers.review(id, input.goal, result.criteria, signal)));
  const matched = [];
  for (const [index, rating] of reviewed.entries()) {
    if (rating.status === 'rejected') {
      result.failed++;
      continue;
    }
    const id = candidateIds[index];
    const assessment = rating.value;
    if (assessment.verdict === 'reject' || (input.hideShorts && assessment.format === 'short')) {
      result.skipped++;
    } else if (assessment.verdict !== 'match' || (input.hideShorts && assessment.format !== 'regular')) {
      result.uncertain++;
    } else {
      matched.push({ ...assessment, id, url: watchUrl(id), evidence: 'video' });
    }
  }
  result.videos = matched.sort((a, b) => b.score - a.score);
  return result;
}
