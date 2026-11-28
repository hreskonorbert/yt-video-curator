const stopWords = new Set(['the', 'and', 'for', 'this', 'that', 'with', 'from', 'into', 'how', 'you']);

export function resolveReferences(examples, metadata) {
  const ready = [];
  const pending = [];
  for (const example of examples) {
    const fixture = metadata.get(example.id);
    const title = example.title || fixture?.title;
    if (title) {
      ready.push({
        id: example.id,
        direction: example.direction,
        title,
        style: fixture?.style ?? '',
      });
    } else {
      pending.push(example);
    }
  }
  return { ready, pending };
}

function titleWords(title) {
  const words = title.normalize('NFKC').toLowerCase().match(/[\p{L}\p{N}]{2,}/gu) ?? [];
  return new Set(words.filter(word => !stopWords.has(word)));
}

export function decideCard(card, references, hideShorts) {
  if (hideShorts && (card.format === 'short' || card.format === 'shorts-shelf')) {
    return { kind: 'shorts' };
  }
  if (card.format !== 'video' && card.format !== 'short') return { kind: 'unchanged' };

  const words = titleWords(card.title);
  const best = { more: { score: 0 }, less: { score: 0 } };
  for (const reference of references) {
    const referenceWords = titleWords(reference.title);
    const shared = [...referenceWords].filter(word => words.has(word)).length;
    const lexicalScore = shared >= 2 ? shared / Math.max(words.size, referenceWords.size) : 0;
    const score = card.id === reference.id ? 2 : lexicalScore;
    if (score >= 0.4 && score > best[reference.direction].score) {
      best[reference.direction] = { score, reference: reference.id };
    }
  }

  const margin = best.more.score - best.less.score;
  if (Math.abs(margin) < 0.15) return { kind: 'unchanged' };
  const kind = margin > 0 ? 'more' : 'less';
  return { kind, reference: best[kind].reference };
}

export function shouldHide(decision, mode) {
  return mode === 'applied' && decision.kind === 'shorts';
}
