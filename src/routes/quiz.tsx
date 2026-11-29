import { useState } from 'react';
import { createFileRoute, Link } from '@tanstack/react-router';
import { ArrowLeft, ArrowRight, Bookmark, Check, RefreshCcw, Sparkles } from 'lucide-react';
import { toast, Toaster } from 'sonner';
import { Button } from '@/components/ui/button';
import { AppShell } from '@/components/wardrobe/AppShell';
import { ToolHeader } from '@/components/wardrobe/ToolHeader';
import { OutfitCard } from '@/components/wardrobe/OutfitCard';
import { SavePrintCard } from '@/components/wardrobe/SavePrintCard';
import { useWardrobe, useHistory, usePreferences } from '@/lib/wardrobe/store';
import { useAccountState } from '@/lib/wardrobe/account-store';
import { useToolState } from '@/lib/wardrobe/tools';
import { DEFAULT_QUIZ, QUIZ_QUESTIONS, rankStyles, quizOutfits, type QuizAnswers } from '@/lib/wardrobe/style-quiz';
import { pageMeta } from '@/lib/wardrobe/meta';
import type { Occasion, Weather, Outfit, Preferences } from '@/lib/wardrobe/types';

export const Route = createFileRoute('/quiz')({
  head: () => pageMeta('Your style quiz', 'Discover your match among ten personal styles and find complete outfits in your own wardrobe.'),
  component: QuizPage,
});

function QuizPage() {
  const account = useAccountState();
  return <AppShell><Toaster /><Quiz key={account.userId ?? 'guest'} /></AppShell>;
}

function Quiz() {
  const account = useAccountState();
  const [answers, setAnswers] = useToolState<QuizAnswers>('ww:style-quiz:v1', DEFAULT_QUIZ);
  const { items, ready } = useWardrobe();
  const { prefs } = usePreferences();
  const { save, saved, markWorn } = useHistory();
  const [step, setStep] = useState(0);
  const [results, setResults] = useState<Outfit[] | null>(null);
  const [showResult, setShowResult] = useState(false);
  const ranked = rankStyles(answers.choices);
  const top = ranked[0];
  const question = QUIZ_QUESTIONS[step];
  const complete = QUIZ_QUESTIONS.every((q, i) => { const choice = answers.choices[i]; return choice !== undefined && Boolean(q.options[choice]); });
  const update = (patch: Partial<QuizAnswers>) => { setAnswers({ ...answers, ...patch }); setResults(null); };
  const suggest = () => {
    if (!complete || !ready) return;
    setResults(quizOutfits(items, answers, prefs, Math.floor(Math.random() * 1e6)));
    setShowResult(true);
  };
  const itemsById = Object.fromEntries(items.map(item => [item.id, item]));
  return <>
    <ToolHeader title="Your style, your way" subtitle="A little instinct. A little inspiration. All you." />
    {!showResult ? <section className="max-w-3xl">
      <div className="mb-8 flex gap-2" aria-label={`Question ${step + 1} of 4`}>{[0, 1, 2, 3].map(n => <span key={n} className={`h-1 flex-1 rounded-sm ${n <= step ? 'bg-primary' : 'bg-muted'}`} />)}</div>
      <p className="text-xs uppercase text-muted-foreground">{step + 1} / 4</p>
      <h2 className="mt-3 font-serif text-2xl sm:text-3xl">{question?.title ?? 'What are you dressing for?'}</h2>
      {question ? <div role="radiogroup" aria-label={question.title} className="mt-6 grid gap-3 sm:grid-cols-2">{question.options.map((option, index) => <Button key={option.label} role="radio" aria-checked={answers.choices[step] === index} variant={answers.choices[step] === index ? 'secondary' : 'outline'} disabled={!account.ready} className="min-h-20 h-auto justify-between gap-3 whitespace-normal px-5 py-4 text-left" onClick={() => { const choices = [...answers.choices]; choices[step] = index; update({ choices }); }}><span>{option.label}</span>{answers.choices[step] === index && <Check className="h-4 w-4 shrink-0" />}</Button>)}</div> : <div className="mt-6 space-y-7">
        <Choices label="Occasion" options={['Casual', 'Work', 'Client meeting', 'Dinner', 'Travel'] as Occasion[]} value={answers.occasion} disabled={!account.ready} onChange={occasion => update({ occasion })} />
        <Choices label="Weather" options={['Cold', 'Mild', 'Warm', 'Rainy'] as Weather[]} value={answers.weather} disabled={!account.ready} onChange={weather => update({ weather })} />
        <Choices label="Comfort priority" options={['low', 'medium', 'high'] as Preferences['comfortPriority'][]} value={answers.comfort} disabled={!account.ready} onChange={comfort => update({ comfort })} />
      </div>}
      <div className="mt-8 flex flex-wrap justify-between gap-3 border-t border-border pt-5">
        <Button variant="ghost" disabled={step === 0} onClick={() => setStep(step - 1)}><ArrowLeft className="h-4 w-4" />Back</Button>
        {step < 3 ? <Button disabled={!account.ready || answers.choices[step] === undefined} onClick={() => setStep(step + 1)}>Next<ArrowRight className="h-4 w-4" /></Button> : <Button disabled={!complete || !ready} onClick={suggest}><Sparkles className="h-4 w-4" />Find my style & outfits</Button>}
      </div>
      {complete && step === 0 && <Button className="mt-4" variant="outline" disabled={!ready} onClick={suggest}>Use my saved answers<ArrowRight className="h-4 w-4" /></Button>}
    </section> : <>
      <section className="border-y border-border py-7 sm:py-10">
        <p className="text-xs uppercase text-muted-foreground">Your strongest match</p>
        <h2 className="mt-2 font-serif text-4xl">{top?.name}</h2>
        <p className="mt-3 max-w-2xl text-muted-foreground">{top?.influences}</p>
        <div className="mt-5 flex flex-wrap gap-2">{ranked.filter(s => s.score > 0).slice(1, 3).map(s => <span key={s.name} className="border-l-2 border-rose pl-3 text-sm">Also drawn to {s.name}</span>)}</div>
        <div className="mt-6 flex flex-wrap gap-3"><Button variant="outline" onClick={() => { setShowResult(false); setStep(0); }}><RefreshCcw className="h-4 w-4" />Edit answers</Button><Button variant="secondary" disabled={!ready} onClick={suggest}><Sparkles className="h-4 w-4" />New outfit ideas</Button><Button asChild variant="ghost"><Link to="/style">Explore ten styles<ArrowRight className="h-4 w-4" /></Link></Button></div>
      </section>
      <h2 className="mt-9 font-serif text-2xl">From your wardrobe</h2>
      {!results?.length ? <div className="mt-5 border-b border-border py-8"><p className="text-muted-foreground">A complete look needs a top and bottom (or a dress), plus shoes. Add more pieces to find your match.</p><Button asChild className="mt-5" variant="outline"><Link to="/wardrobe">My wardrobe<ArrowRight className="h-4 w-4" /></Link></Button></div> : <div className="mt-6 space-y-8">{results.map(outfit => {
        const isSaved = saved.some(entry => entry.outfit.id === outfit.id);
        return <section key={outfit.id}><OutfitCard outfit={outfit} itemsById={itemsById} /><div className="mt-3 flex flex-wrap gap-2"><Button variant="outline" disabled={isSaved || !ready} onClick={() => { save({ outfit }); toast.success('Saved to your outfits.'); }}><Bookmark className="h-4 w-4" />{isSaved ? 'Saved outfit' : 'Save outfit'}</Button><SavePrintCard outfit={outfit} /><Button variant="ghost" disabled={!ready} onClick={() => { markWorn({ outfit }); toast.success('Logged as worn today.'); }}><Check className="h-4 w-4" />Mark as worn</Button></div></section>;
      })}</div>}
    </>}
  </>;
}

function Choices<T extends string>({ label, options, value, disabled, onChange }: { label: string; options: T[]; value: T; disabled: boolean; onChange: (value: T) => void }) {
  return <fieldset><legend className="mb-3 text-sm font-medium">{label}</legend><div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">{options.map(option => <Button key={option} role="radio" aria-checked={option === value} disabled={disabled} variant={option === value ? 'secondary' : 'outline'} className="capitalize" onClick={() => onChange(option)}>{option}</Button>)}</div></fieldset>;
}