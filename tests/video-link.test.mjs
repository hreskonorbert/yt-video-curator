import assert from 'node:assert/strict';
import test from 'node:test';
import { parseVideoId } from '../extension/video-link.mjs';

test('extracts the same video ID from watch, share, Shorts, and live links', () => {
  const id = 'abcDEF_12-x';
  for (const link of [
    ' https://www.youtube.com/watch?v=abcDEF_12-x&t=90s ',
    'https://m.youtube.com/watch?v=abcDEF_12-x',
    'https://youtu.be/abcDEF_12-x?si=private',
    'https://www.youtube.com/shorts/abcDEF_12-x',
    'https://www.youtube.com/live/abcDEF_12-x',
  ]) {
    assert.equal(parseVideoId(link), id);
  }
});

test('rejects ambiguous, non-video, and impersonating URLs', () => {
  for (const link of [
    'https://www.youtube.com/watch?v=abcDEF_12-x&v=00000000000',
    'https://www.youtube.com/watch?v=invalid',
    'https://www.youtube.com/playlist?list=abcDEF_12-x',
    'https://www.youtube.com/@abcDEF_12-x',
    'https://youtu.be/abcDEF_12-x/extra',
    'https://youtube.com.example.org/watch?v=abcDEF_12-x',
    'https://user@www.youtube.com/watch?v=abcDEF_12-x',
    'https://www.youtube.com:123/watch?v=abcDEF_12-x',
    'javascript:alert(1)',
  ]) {
    assert.equal(parseVideoId(link), null, link);
  }
});
