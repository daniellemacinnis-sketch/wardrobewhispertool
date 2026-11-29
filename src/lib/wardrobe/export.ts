import type { WardrobeItem } from './types';

export function exportSelection(items: WardrobeItem[], selected: string[]) {
  const ids = new Set(selected);
  return items.filter((item) => ids.has(item.id));
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('A photo could not be exported. Please try again.'));
    image.src = url;
  });
}

export async function createWardrobeBoard(items: WardrobeItem[], board: HTMLElement, imageOnly = false): Promise<Blob> {
  await document.fonts.ready;
  const tokens = getComputedStyle(document.documentElement);
  const canvas = document.createElement('canvas');
  const cols = 3;
  const cell = 360;
  const row = 480;
  canvas.width = 1200;
  canvas.height = 200 + Math.ceil(items.length / cols) * row;
  if (imageOnly) canvas.height = canvas.width * board.offsetHeight / board.offsetWidth;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Image export is unavailable in this browser.');
  ctx.fillStyle = tokens.getPropertyValue('--background').trim();
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = tokens.getPropertyValue('--foreground').trim();
  ctx.font = '48px Fraunces, Georgia, serif';
  if (!imageOnly) ctx.fillText('Wardrobe Whisper', 60, 80);
  ctx.font = '24px sans-serif';
  if (!imageOnly) ctx.fillText(`${items.length} ${items.length === 1 ? 'piece' : 'pieces'} · My wardrobe`, 60, 125);
  const visuals = board.querySelectorAll('[data-export-piece]');
  const ordered = imageOnly ? Array.from(visuals).flatMap(visual => {
    const item = items.find(piece => piece.id === visual.getAttribute('data-piece-id'));
    return item ? [item] : [];
  }) : items;
  for (const [index, item] of ordered.entries()) {
    const x = 60 + (index % cols) * cell;
    const y = 175 + Math.floor(index / cols) * row;
    const cutout = imageOnly ? visuals[index]?.querySelector<HTMLCanvasElement>('canvas[data-cutout-ready="true"]') : null;
    let image: HTMLImageElement | HTMLCanvasElement;
    if (cutout) {
      image = cutout;
    } else if (item.imageUrl) {
      image = await loadImage(item.imageUrl);
    } else {
      const svg = visuals[index]?.querySelector('svg');
      if (!svg) throw new Error(`No preview available for ${item.name}.`);
      const copy = svg.cloneNode(true) as SVGElement;
      copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(copy)], { type: 'image/svg+xml' }));
      try { image = await loadImage(url); } finally { URL.revokeObjectURL(url); }
    }
    const bounds = visuals[index]?.getBoundingClientRect();
    const boardBounds = board.getBoundingClientRect();
    const naturalWidth = image instanceof HTMLCanvasElement ? image.width : image.naturalWidth;
    const naturalHeight = image instanceof HTMLCanvasElement ? image.height : image.naturalHeight;
    if (imageOnly && bounds) {
      const ratio = canvas.width / boardBounds.width;
      const scale = Math.min(bounds.width / naturalWidth, bounds.height / naturalHeight) * ratio;
      const width = naturalWidth * scale;
      const height = naturalHeight * scale;
      ctx.drawImage(image, (bounds.left - boardBounds.left) * ratio + (bounds.width * ratio - width) / 2, (bounds.top - boardBounds.top) * ratio + (bounds.height * ratio - height) / 2, width, height);
      continue;
    }
    const scale = Math.min(320 / naturalWidth, 360 / naturalHeight);
    const width = naturalWidth * scale;
    const height = naturalHeight * scale;
    ctx.drawImage(image, x + (320 - width) / 2, y + (360 - height) / 2, width, height);
    ctx.fillStyle = tokens.getPropertyValue('--foreground').trim();
    ctx.font = '22px sans-serif';
    const words = item.name.split(' ');
    let line = '';
    let lineY = y + 395;
    for (const word of words) {
      const next = line ? `${line} ${word}` : word;
      if (ctx.measureText(next).width > 320 && line) {
        ctx.fillText(line, x, lineY, 320);
        lineY += 27;
        line = word;
      } else line = next;
    }
    ctx.fillText(line, x, lineY, 320);
    ctx.font = '18px sans-serif';
    ctx.fillText(`${item.category} · ${item.color}`, x, lineY + 28, 320);
  }
  return new Promise((resolve, reject) => canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('Could not create your image.')), 'image/png'));
}