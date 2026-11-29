import { Link } from '@tanstack/react-router';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
export function ToolHeader({title,subtitle}:{title:string;subtitle:string}) {
  return <header className="mb-8"><Button asChild variant="ghost" size="sm" className="mb-4"><Link to="/tools"><ArrowLeft className="h-4 w-4"/>All tools</Link></Button><h1 className="font-serif text-3xl sm:text-4xl">{title}</h1><p className="mt-2 max-w-xl text-sm text-muted-foreground">{subtitle}</p></header>;
}