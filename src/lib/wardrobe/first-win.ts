export const FIRST_WIN_STARTED_KEY = 'ww:first-win-started:v1';
export const FIRST_OUTFIT_KEY = 'ww:first-outfit-generated:v1';

export type FirstWinProgress = {
  itemCount: number;
  hasOutfit: boolean;
  hasFeedback: boolean;
};

export function firstWinSteps(progress: FirstWinProgress) {
  return [
    { label: 'Add 5 pieces', done: progress.itemCount >= 5 },
    { label: 'Get your first outfit', done: progress.hasOutfit },
    { label: 'Tell us one thing', done: progress.hasFeedback },
  ];
}

export function firstWinComplete(progress: FirstWinProgress) {
  return firstWinSteps(progress).every((step) => step.done);
}
