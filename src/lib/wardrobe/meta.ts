export function pageMeta(title: string, description: string) {
  return { meta: [{title:`${title} — Wardrobe Whisper`},{name:'description',content:description},{property:'og:title',content:`${title} — Wardrobe Whisper`},{property:'og:description',content:description},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}] };
}