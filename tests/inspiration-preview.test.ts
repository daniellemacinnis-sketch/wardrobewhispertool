import { expect, test } from 'bun:test';
import { extractOpenGraphImage, isSafeImageUrl, isSupportedInspirationUrl } from '../src/lib/wardrobe/inspiration-preview';

const PIN_PAGE =
  '<html><head><meta content="https://i.pinimg.com/736x/6d/77/e2/6d77e2b31ea8eedee4631cfc0d58bc62.jpg" data-app="true" name="og:image" property="og:image"/></head><body></body></html>';

test('a saved Pinterest pin link yields its own photo', () => {
  expect(isSupportedInspirationUrl('https://www.pinterest.com/pin/544935623677550331/', 'pinterest')).toBe(true);
  expect(extractOpenGraphImage(PIN_PAGE)).toBe('https://i.pinimg.com/736x/6d/77/e2/6d77e2b31ea8eedee4631cfc0d58bc62.jpg');
});

test('links from another provider are not read', () => {
  expect(isSupportedInspirationUrl('https://www.instagram.com/p/abc/', 'pinterest')).toBe(false);
  expect(isSupportedInspirationUrl('https://evil.example/pin', 'pinterest')).toBe(false);
  expect(isSupportedInspirationUrl('http://www.pinterest.com/pin/1/', 'pinterest')).toBe(false);
});

test('only https photos from the source content hosts are shown', () => {
  expect(isSafeImageUrl('https://i.pinimg.com/736x/6d/77/e2/6d77e2b31ea8eedee4631cfc0d58bc62.jpg')).toBe(true);
  expect(isSafeImageUrl('https://cdn.example.com/a.jpg')).toBe(false);
  expect(isSafeImageUrl('http://i.pinimg.com/a.jpg')).toBe(false);
  expect(extractOpenGraphImage('<meta property="og:image" content="https://cdn.example.com/a.jpg"/>')).toBe(null);
  expect(extractOpenGraphImage('<html><body>no photo here</body></html>')).toBe(null);
});
