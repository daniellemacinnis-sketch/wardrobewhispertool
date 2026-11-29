import type { WardrobeItem } from './types';
import { createWardrobeBoard } from './export';
import { A5 } from './tools';

export async function createA5Pdf(title: string, items: WardrobeItem[], board: HTMLElement, rationale: string) {
  const {PDFDocument,StandardFonts,rgb}=await import('pdf-lib');
  const imageBlob=await createWardrobeBoard(items,board,true);
  const pdf=await PDFDocument.create();
  pdf.setTitle(title);pdf.setAuthor('Wardrobe Whisper');
  const mm=72/25.4;
  const page=pdf.addPage([A5.width*mm,A5.height*mm]);
  const sample=document.createElement('canvas');sample.width=1;sample.height=1;
  const ctx=sample.getContext('2d');if(!ctx)throw new Error('PDF export is unavailable.');
  const color=(token:string)=>{ctx.fillStyle=getComputedStyle(document.documentElement).getPropertyValue(token).trim();ctx.fillRect(0,0,1,1);const data=ctx.getImageData(0,0,1,1).data;return rgb((data[0]??0)/255,(data[1]??0)/255,(data[2]??0)/255);};
  const foreground=color('--foreground');
  page.drawRectangle({x:0,y:0,width:page.getWidth(),height:page.getHeight(),color:color('--background')});
  const font=await pdf.embedFont(StandardFonts.Helvetica);
  const printable=(text:string)=>text.replace(/[^\x20-\x7E]/g,' ');
  const image=await pdf.embedPng(await imageBlob.arrayBuffer());
  const scale=Math.min((page.getWidth()-40)/image.width,(page.getHeight()-205)/image.height);
  page.drawText(printable(title).slice(0,70),{x:20,y:page.getHeight()-32,size:15,font,color:foreground,maxWidth:page.getWidth()-40});
  page.drawImage(image,{x:20,y:page.getHeight()-55-image.height*scale,width:image.width*scale,height:image.height*scale});
  const words=printable(`${items.map(item=>item.name).join(' / ')}. ${rationale}`).split(' ');let line='';let y=page.getHeight()-75-image.height*scale;
  for(const word of words){const next=line?`${line} ${word}`:word;if(font.widthOfTextAtSize(next,8)>page.getWidth()-40&&line){if(y<25)break;page.drawText(line,{x:20,y,size:8,font,color:foreground});y-=11;line=word;}else line=next;}
  if(y>=25&&line)page.drawText(line,{x:20,y,size:8,font,color:foreground});
  const bytes=await pdf.save();return new Blob([new Uint8Array(bytes)],{type:'application/pdf'});
}