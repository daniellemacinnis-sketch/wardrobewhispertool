import { useEffect, useRef, useState } from 'react';
import type { WardrobeItem } from '@/lib/wardrobe/types';
import { GarmentVisual } from './GarmentVisual';

// Remove only light background connected to the image edge, retaining white fabric inside garments.
function cutout(image: HTMLImageElement) {
  const canvas = document.createElement('canvas');
  const scale = Math.min(1, 1000 / Math.max(image.naturalWidth, image.naturalHeight));
  canvas.width = Math.round(image.naturalWidth * scale);
  canvas.height = Math.round(image.naturalHeight * scale);
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const { data, width, height } = pixels;
  const visited = new Uint8Array(width * height);
  const queue: number[] = [];
  const visit = (index: number) => {
    if (visited[index]) return;
    visited[index] = 1;
    const offset = index * 4;
    const r = data[offset] ?? 0, g = data[offset + 1] ?? 0, b = data[offset + 2] ?? 0;
    if (Math.min(r, g, b) > 200 && Math.max(r, g, b) - Math.min(r, g, b) < 45) {
      data[offset + 3] = 0;
      queue.push(index);
    }
  };
  for (let x = 0; x < width; x++) { visit(x); visit((height - 1) * width + x); }
  for (let y = 0; y < height; y++) { visit(y * width); visit(y * width + width - 1); }
  for (let i = 0; i < queue.length; i++) {
    const index = queue[i];
    if (index === undefined) continue;
    const x = index % width, y = Math.floor(index / width);
    if (x > 0) visit(index - 1);
    if (x < width - 1) visit(index + 1);
    if (y > 0) visit(index - width);
    if (y < height - 1) visit(index + width);
  }
  ctx.putImageData(pixels, 0, 0);
  let left = width, top = height, right = 0, bottom = 0;
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    if ((data[(y * width + x) * 4 + 3] ?? 0) > 20) {
      left = Math.min(left, x); top = Math.min(top, y); right = Math.max(right, x); bottom = Math.max(bottom, y);
    }
  }
  if (right < left || bottom < top) return canvas;
  const cropped = document.createElement('canvas');
  cropped.width = right - left + 1; cropped.height = bottom - top + 1;
  cropped.getContext('2d')?.drawImage(canvas, left, top, cropped.width, cropped.height, 0, 0, cropped.width, cropped.height);
  return cropped;
}

export function OutfitPiece({ item }: { item: WardrobeItem }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let active = true;
    setReady(false);
    if (!item.imageUrl) return;
    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.onload = () => {
      if (!active || !ref.current) return;
      try {
        const cropped = cutout(image);
        ref.current.width = cropped.width; ref.current.height = cropped.height;
        ref.current.getContext('2d')?.drawImage(cropped, 0, 0);
        setReady(true);
      } catch { /* Keep the original preview when a remote photo cannot be processed. */ }
    };
    image.src = item.imageUrl;
    return () => { active = false; };
  }, [item.imageUrl]);
  return <>
    <canvas ref={ref} role="img" aria-label={item.name} data-cutout-ready={ready} className={ready ? 'h-full w-full object-contain' : 'hidden'} />
    {!ready && <GarmentVisual item={item} showLabel={false} frame="flat" className="h-full aspect-auto rounded-none bg-transparent [&_img]:p-0" />}
  </>;
}