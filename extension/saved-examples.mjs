export const examplePrefix = 'example:';

export function savedExamples(settings) {
  return Object.entries(settings)
    .filter(([key]) => key.startsWith(examplePrefix))
    .sort(([, first], [, second]) => second.savedAt - first.savedAt);
}
