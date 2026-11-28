const youtubeHosts = new Set(['youtube.com', 'www.youtube.com', 'm.youtube.com']);
const videoIdPattern = /^[a-zA-Z0-9_-]{11}$/;

export function parseVideoId(input) {
  let url;
  try {
    url = new URL(input.trim());
  } catch {
    return null;
  }
  if (url.protocol !== 'https:' || url.username || url.password || url.port) {
    return null;
  }

  let videoId;
  if (url.hostname === 'youtu.be') {
    videoId = url.pathname.slice(1);
  } else if (youtubeHosts.has(url.hostname)) {
    if (url.pathname === '/watch') {
      const ids = url.searchParams.getAll('v');
      if (ids.length === 1) videoId = ids[0];
    } else {
      videoId = url.pathname.match(/^\/(?:shorts|live)\/([^/]+)$/)?.[1];
    }
  }
  return videoIdPattern.test(videoId ?? '') ? videoId : null;
}
