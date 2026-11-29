import { useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { Link } from '@tanstack/react-router';
import { Globe,Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { myShares,removeShare } from '@/lib/wardrobe/showcase.functions';
import { useAuth } from '@/lib/auth';
export function ManageShares(){const {user}=useAuth();const read=useServerFn(myShares);const remove=useServerFn(removeShare);const [rows,setRows]=useState<{id:string;title:string}[]|null>(null);const [error,setError]=useState('');const [busy,setBusy]=useState(false);
 const load=async()=>{setBusy(true);try{setRows(await read());setError('');}catch(e){setError(e instanceof Error?e.message:'Could not load shares.');}finally{setBusy(false);}};
 if(!user)return null;
 return <section className="border-b border-border pb-6"><h2 className="font-serif text-xl">Shared wardrobes</h2><Button className="mt-4" variant="outline" disabled={busy} onClick={load}><Globe className="h-4 w-4"/>Manage shared wardrobes</Button>{rows&&<div className="mt-4 space-y-3">{!rows.length&&<p className="text-sm text-muted-foreground">You haven’t published a wardrobe yet.</p>}{rows.map(row=><div key={row.id} className="flex items-center justify-between gap-3"><Link className="break-words text-sm underline" to="/showcase/$id" params={{id:row.id}}>{row.title}</Link><Button variant="outline" disabled={busy} onClick={async()=>{if(!window.confirm(`Stop sharing “${row.title}”? Friends will no longer be able to view this wardrobe.`))return;setBusy(true);try{await remove({data:{id:row.id}});setRows(rows.filter(r=>r.id!==row.id));}catch(e){setError(e instanceof Error?e.message:'Could not stop sharing.');}finally{setBusy(false);}}}><Trash2 className="h-4 w-4"/>Stop sharing</Button></div>)}</div>}{error&&<p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}</section>;
}