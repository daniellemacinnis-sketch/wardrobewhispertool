import { SITE_HOST } from '@/lib/site';
import type { WardrobeItem } from './types';
import { createWardrobeBoard } from './export';
import { A5 } from './tools';
import { PALETTE_BYLINE, type Palette, type Swatch } from './colour-palette';

export const INSTAGRAM_STORY_SIZE = { width: 1080, height: 1920 } as const;
export const CARD_FOOTER = 'Made with Wardrobe Whisper';
export const APP_ADDRESS = SITE_HOST;

function canvasColor(token: string) {
  const sample = document.createElement('canvas');
  sample.width = 1; sample.height = 1;
  const context = sample.getContext('2d');
  if (!context) throw new Error('Image export is unavailable.');
  context.fillStyle = getComputedStyle(document.documentElement).getPropertyValue(token).trim();
  context.fillRect(0, 0, 1, 1);
  const data = context.getImageData(0, 0, 1, 1).data;
  return `rgb(${data[0] ?? 0}, ${data[1] ?? 0}, ${data[2] ?? 0})`;
}

function loadBlobImage(blob: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const image = new Image();
    image.onload = () => { URL.revokeObjectURL(url); resolve(image); };
    image.onerror = () => { URL.revokeObjectURL(url); reject(new Error('The outfit image could not be prepared.')); };
    image.src = url;
  });
}

function drawWrapped(context: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth: number, lineHeight: number, maxLines: number) {
  const words = text.replace(/\s+/g, ' ').trim().split(' ');
  let line = '';
  let lineNumber = 0;
  for (const [index, word] of words.entries()) {
    const next = line ? `${line} ${word}` : word;
    if (context.measureText(next).width > maxWidth && line) {
      context.fillText(line, x, y + lineNumber * lineHeight, maxWidth);
      lineNumber += 1;
      line = word;
      if (lineNumber >= maxLines - 1) {
        const remaining = [line, ...words.slice(index + 1)].join(' ');
        let last = remaining;
        while (context.measureText(`${last}…`).width > maxWidth && last.length > 1) last = last.slice(0, -1);
        context.fillText(`${last}…`, x, y + lineNumber * lineHeight, maxWidth);
        return y + (lineNumber + 1) * lineHeight;
      }
    } else line = next;
  }
  if (line && lineNumber < maxLines) {
    context.fillText(line, x, y + lineNumber * lineHeight, maxWidth);
    lineNumber += 1;
  }
  return y + lineNumber * lineHeight;
}

export async function createInstagramStory(title: string, items: WardrobeItem[], board: HTMLElement, rationale: string) {
  await document.fonts.ready;
  const arrangement = await loadBlobImage(await createWardrobeBoard(items, board, true));
  const canvas = document.createElement('canvas');
  canvas.width = INSTAGRAM_STORY_SIZE.width;
  canvas.height = INSTAGRAM_STORY_SIZE.height;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Instagram Story export is unavailable in this browser.');
  const foreground = canvasColor('--foreground');
  const muted = canvasColor('--muted-foreground');
  context.fillStyle = canvasColor('--background');
  context.fillRect(0, 0, canvas.width, canvas.height);

  context.fillStyle = muted;
  context.font = '28px sans-serif';
  context.fillText('WARDROBE WHISPER', 70, 76);
  context.fillStyle = foreground;
  context.font = '56px Fraunces, Georgia, serif';
  let y = drawWrapped(context, title, 70, 150, 940, 68, 2);

  const imageTop = y + 24;
  const scale = Math.min(900 / arrangement.naturalWidth, 920 / arrangement.naturalHeight);
  const width = arrangement.naturalWidth * scale;
  const height = arrangement.naturalHeight * scale;
  context.drawImage(arrangement, (canvas.width - width) / 2, imageTop, width, height);
  y = imageTop + height + 48;

  context.fillStyle = muted;
  context.font = '29px sans-serif';
  y = drawWrapped(context, items.map((item) => item.name).join(' · '), 70, y, 940, 42, 3);
  if (rationale.trim()) {
    context.fillStyle = foreground;
    context.font = '600 30px sans-serif';
    context.fillText('How to wear it', 70, y + 24);
    context.fillStyle = muted;
    context.font = '29px sans-serif';
    drawWrapped(context, rationale, 70, y + 70, 940, 42, 5);
  }

  context.fillStyle = muted;
  context.font = '25px sans-serif';
  context.fillText(CARD_FOOTER, 70, 1838);
  context.fillText(APP_ADDRESS, 70, 1876);
  return new Promise<Blob>((resolve, reject) => canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('Could not create your Instagram Story image.')), 'image/png'));
}

export async function createA5Pdf(title: string, items: WardrobeItem[], board: HTMLElement, rationale: string) {
  const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib');
  const imageBlob = await createWardrobeBoard(items, board, true);
  const pdf = await PDFDocument.create();
  pdf.setTitle(title); pdf.setAuthor('Wardrobe Whisper');
  const mm = 72 / 25.4;
  const page = pdf.addPage([A5.width * mm, A5.height * mm]);
  const sample = document.createElement('canvas'); sample.width = 1; sample.height = 1;
  const ctx = sample.getContext('2d'); if (!ctx) throw new Error('PDF export is unavailable.');
  const color = (token: string) => { ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue(token).trim(); ctx.fillRect(0, 0, 1, 1); const data = ctx.getImageData(0, 0, 1, 1).data; return rgb((data[0] ?? 0) / 255, (data[1] ?? 0) / 255, (data[2] ?? 0) / 255); };
  const foreground = color('--foreground');
  const muted = color('--muted-foreground');
  page.drawRectangle({ x: 0, y: 0, width: page.getWidth(), height: page.getHeight(), color: color('--background') });
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const printable = (text: string) => text.replace(/[^\x20-\x7E]/g, ' ');
  const image = await pdf.embedPng(await imageBlob.arrayBuffer());
  const scale = Math.min((page.getWidth() - 40) / image.width, (page.getHeight() - 205) / image.height);
  page.drawText(printable(title).slice(0, 70), { x: 20, y: page.getHeight() - 32, size: 15, font, color: foreground, maxWidth: page.getWidth() - 40 });
  page.drawImage(image, { x: 20, y: page.getHeight() - 55 - image.height * scale, width: image.width * scale, height: image.height * scale });
  const words = printable(`${items.map((item) => item.name).join(' / ')}. ${rationale}`).split(' '); let line = ''; let y = page.getHeight() - 75 - image.height * scale;
  for (const word of words) { const next = line ? `${line} ${word}` : word; if (font.widthOfTextAtSize(next, 8) > page.getWidth() - 40 && line) { if (y < 36) break; page.drawText(line, { x: 20, y, size: 8, font, color: foreground }); y -= 11; line = word; } else line = next; }
  if (y >= 36 && line) page.drawText(line, { x: 20, y, size: 8, font, color: foreground });
  page.drawText(`${CARD_FOOTER} · ${APP_ADDRESS}`, { x: 20, y: 13, size: 7, font, color: muted, maxWidth: page.getWidth() - 40 });
  const bytes = await pdf.save(); return new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
}


/** A printable A5 card of a colour palette: name, 16 named swatches, neutrals, metal and the byline. */
export async function createPaletteCardPdf(palette: Palette) {
  const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib');
  const pdf = await PDFDocument.create();
  pdf.setTitle(`${palette.name} colour palette`); pdf.setAuthor('Wardrobe Whisper');
  const mm = 72 / 25.4;
  const page = pdf.addPage([A5.width * mm, A5.height * mm]);
  const width = page.getWidth();
  const hex = (value: string) => { const n = parseInt(value.slice(1), 16); return rgb(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255); };
  const ink = hex('#2B2B2B'); const muted = hex('#6F6A63'); const line = hex('#D9D2C5');
  page.drawRectangle({ x: 0, y: 0, width, height: page.getHeight(), color: hex('#FAF6EE') });
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const margin = 22; const gap = 8; const cell = (width - margin * 2 - gap * 3) / 4;
  const row = (swatches: Swatch[], top: number, height: number) => swatches.forEach((swatch, index) => {
    const x = margin + (index % 4) * (cell + gap);
    const y = top - Math.floor(index / 4) * (height + 22) - height;
    page.drawRectangle({ x, y, width: cell, height, color: hex(swatch.hex), borderColor: line, borderWidth: 0.5 });
    page.drawText(swatch.name, { x, y: y - 10, size: 7, font, color: ink, maxWidth: cell });
  });
  page.drawText('MY COLOUR PALETTE', { x: margin, y: 560, size: 8, font, color: muted });
  page.drawText(palette.name, { x: margin, y: 532, size: 24, font: bold, color: ink });
  page.drawText('16 best colours', { x: margin, y: 508, size: 9, font: bold, color: ink });
  row(palette.best, 500, 46);
  page.drawText('Best neutrals', { x: margin, y: 214, size: 9, font: bold, color: ink });
  row(palette.neutrals, 206, 40);
  page.drawText('Best metal', { x: margin, y: 128, size: 9, font: bold, color: ink });
  page.drawText(palette.metal, { x: margin, y: 114, size: 11, font, color: ink });
  page.drawText('A starting point from your answers, not a professional colour draping.', { x: margin, y: 60, size: 7, font, color: muted });
  page.drawLine({ start: { x: margin, y: 44 }, end: { x: width - margin, y: 44 }, thickness: 0.5, color: line });
  page.drawText(PALETTE_BYLINE, { x: (width - bold.widthOfTextAtSize(PALETTE_BYLINE, 9)) / 2, y: 26, size: 9, font: bold, color: ink });
  const bytes = await pdf.save();
  return new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
}
