import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { Globe,Copy,Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/lib/auth';
import { flushAccount } from '@/lib/wardrobe/account-store';
import { publishWardrobe } from '@/lib/wardrobe/showcase.functions';
import type { WardrobeItem } from '@/lib/wardrobe/types';
export function PublicShare({items}:{items:WardrobeItem[]}){
 const {user}=useAuth();const publish=useServerFn(publishWardrobe);const [title,setTitle]=useState('My wardrobe');const [confirmed,setConfirmed]=useState(false);const [busy,setBusy]=useState(false);const [share,setShare]=useState('');const [error,setError]=useState('');
 const publishNow=async()=>{setBusy(true);setError('');try{await flushAccount();const result=await publish({data:{title,itemIds:items.map(i=>i.id)}});setShare(`${window.location.origin}/showcase/${result.id}`);}catch(e){setError(e instanceof Error?e.message:'Sharing failed.');}finally{setBusy(false);}};
 return <section className="mt-5 border-t border-border pt-5"><h3 className="font-serif text-xl">Share with friends</h3>{!user?<Button className="mt-3" asChild variant="outline"><Link to="/auth">Sign in to publish a wardrobe</Link></Button>:<><Label htmlFor="public-title" className="mt-3 block">Public wardrobe title</Label><Input id="public-title" className="mt-2" value={title} onChange={e=>setTitle(e.target.value)} maxLength={100}/><label className="mt-3 flex items-start gap-2 text-sm"><input type="checkbox" checked={confirmed} onChange={e=>setConfirmed(e.target.checked)} className="mt-1"/>Publish these {items.length} selected pieces and enhanced photos publicly. Original photos and private notes stay private.</label><Button className="mt-4" disabled={busy||!confirmed||!title.trim()||!items.length||items.length>30} onClick={publishNow}>{busy?<Loader2 className="h-4 w-4 animate-spin"/>:<Globe className="h-4 w-4"/>}{busy?'Publishing…':'Publish to showcase'}</Button>{items.length>30&&<p className="mt-2 text-sm text-muted-foreground">Select up to 30 pieces for each shared wardrobe.</p>}{share&&<div className="mt-4 space-y-2"><Input aria-label="Shared wardrobe link" value={share} readOnly/><div className="flex gap-2"><Button variant="outline" onClick={async()=>{try{await navigator.clipboard.writeText(share);}catch{setError('Select and copy the link above.');}}}><Copy className="h-4 w-4"/>Copy link</Button><Button asChild variant="ghost"><a href={share} target="_blank" rel="noopener noreferrer">Open shared wardrobe</a></Button></div></div>}{error&&<p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}</>}</section>;
}