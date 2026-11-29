export function isSampleSelection(signedOut: boolean, itemIds: readonly string[]): boolean {
  return signedOut && itemIds.some((id) => id.startsWith('seed-'));
}