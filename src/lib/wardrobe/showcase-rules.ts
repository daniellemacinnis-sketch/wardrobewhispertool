/** Where a showcase was published from decides whether it joins the public gallery. */
export type ShowcaseSource = 'website' | 'iphone';

/** Showcases published from the iPhone app are private share links only: never in the public gallery. */
export function listedInGallery(source: ShowcaseSource) {
  return source === 'website';
}
