import { useState } from 'react';
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { ArrowLeft, ArrowRight, Check, LogIn, RefreshCcw, Save, Shirt } from 'lucide-react';
import { toast, Toaster } from 'sonner';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { AppShell } from '@/components/wardrobe/AppShell';
import { ToolHeader } from '@/components/wardrobe/ToolHeader';
import { PaletteExample, PaletteResult } from '@/components/wardrobe/PaletteResult';
import { flushAccount, recordColourQuizFinished, useAccountState } from '@/lib/wardrobe/account-store';
import { useSavedPalette } from '@/lib/wardrobe/tools';
import {
  COLOUR_QUESTIONS, COMPLIMENT_LIMIT, COMPLIMENT_SWATCHES, COMPLIMENT_TITLE, DYED_HAIR_INDEX, DYED_HAIR_OPTIONS, DYED_HAIR_TITLE,
  EMPTY_ANSWERS, PALETTES, QUESTION_COUNT, SAMPLE_SEASON, answerComplete, answersComplete, scoreColourAnswers,
  type ColourAnswers, type ColourResult,
} from '@/lib/wardrobe/colour-palette';
import { pageMeta } from '@/lib/wardrobe/meta';

export const Route = createFileRoute('/colour-palette')({
  head: () => pageMeta('Colour palette', 'Answer seven short questions to find your seasonal colour palette: your best colours, neutrals and metal, with no photo needed.'),
  component: ColourPalettePage,
});

function ColourPalettePage() {
  const account = useAccountState();
  return <AppShell><Toaster />
    <ToolHeader title="Colour palette" subtitle="Find the colours that love you back. Seven short questions, no photo and no face scan." />
    {!account.ready ? <p className="text-sm text-muted-foreground">Loading your account.</p> : account.userId ? <ColourQuiz key={account.userId} /> : <SampleResult />}
  </AppShell>;
}

function SampleResult() {
  return <>
    <aside className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-secondary bg-secondary/40 px-4 py-3">
      <p className="text-sm text-secondary-foreground">This is a sample result. Sign in to answer the seven questions and get your own palette.</p>
      <Button asChild><Link to="/auth"><LogIn className="h-4 w-4" />Sign in</Link></Button>
    </aside>
    <PaletteResult palette={PALETTES[SAMPLE_SEASON]} eyebrow={<><Badge variant="secondary">Sample</Badge><span>A sample palette</span></>} />
  </>;
}

function ColourQuiz() {
  const { saved, save } = useSavedPalette();
  const navigate = useNavigate();
  const [answers, setAnswers] = useState<ColourAnswers>(EMPTY_ANSWERS);
  const [step, setStep] = useState(0);
  const [fresh, setFresh] = useState<ColourResult | null>(null);
  const [retaking, setRetaking] = useState(false);

  const result = fresh ?? (retaking ? null : saved?.result ?? null);
  const isSaved = Boolean(saved && result && saved.result.season === result.season && (!fresh || JSON.stringify(saved.answers) === JSON.stringify(answers)));
  const saveResult = () => {
    if (!result || isSaved) return true;
    try { save({ answers, result, savedAt: new Date().toISOString() }); void flushAccount().catch(() => {}); return true; }
    catch (error) { toast.error(error instanceof Error ? error.message : 'Your palette could not be saved.'); return false; }
  };
  const retake = () => { setAnswers(EMPTY_ANSWERS); setStep(0); setFresh(null); setRetaking(true); };

  if (result && PALETTES[result.season]) {
    return <PaletteResult palette={PALETTES[result.season]} eyebrow={<span>Your palette: {result.undertone} undertone, {result.depth} depth, {result.clarity} clarity</span>}>
      <Button disabled={isSaved} onClick={() => { if (saveResult()) toast.success('Saved to your profile.'); }}>{isSaved ? <Check className="h-4 w-4" /> : <Save className="h-4 w-4" />}{isSaved ? 'Saved to my profile' : 'Save to my profile'}</Button>
      <Button variant="outline" onClick={retake}><RefreshCcw className="h-4 w-4" />Retake the quiz</Button>
      <Button variant="secondary" onClick={() => { if (saveResult()) void navigate({ to: '/wardrobe' }); }}><Shirt className="h-4 w-4" />See my wardrobe in my palette</Button>
    </PaletteResult>;
  }

  const question = COLOUR_QUESTIONS[step];
  const last = step === QUESTION_COUNT - 1;
  const choice = answers.choices[step] ?? -1;
  const choose = (index: number) => { const choices = [...answers.choices]; choices[step] = index; setAnswers({ ...answers, choices, ...(step === 3 && index !== DYED_HAIR_INDEX ? { dyedHair: -1 } : {}) }); };
  const toggleCompliment = (name: string) => {
    const picked = answers.compliments.includes(name);
    if (!picked && answers.compliments.length >= COMPLIMENT_LIMIT) return;
    setAnswers({ ...answers, compliments: picked ? answers.compliments.filter((entry) => entry !== name) : [...answers.compliments, name] });
  };
  const finish = () => {
    if (!answersComplete(answers)) return;
    setFresh(scoreColourAnswers(answers));
    setRetaking(false);
    void recordColourQuizFinished();
    window.__lovableEvents?.track?.('project.colour_quiz_finished', {});
  };
  const title = question?.title ?? COMPLIMENT_TITLE;

  return <section className="max-w-3xl">
    {step === 0 && <details className="mb-7 rounded-lg border border-border bg-secondary/20 p-4">
      <summary className="cursor-pointer text-sm font-medium">See an example result</summary>
      <p className="mt-2 text-sm text-muted-foreground">This is what your answers could reveal. Your own result may be different.</p>
      <div className="mt-4"><PaletteExample full /></div>
    </details>}
    <div className="flex items-center justify-between text-xs uppercase text-muted-foreground"><span>Question {step + 1} of {QUESTION_COUNT}</span>{saved && <Button variant="ghost" size="sm" onClick={() => { setRetaking(false); setFresh(null); }}>Keep my saved palette</Button>}</div>
    <Progress className="mt-3" value={((step + 1) / QUESTION_COUNT) * 100} aria-label={`Question ${step + 1} of ${QUESTION_COUNT}`} />
    <h2 className="mt-6 font-serif text-2xl sm:text-3xl">{title}</h2>
    {question ? <>
      <div role="radiogroup" aria-label={title} className="mt-6 grid gap-3 sm:grid-cols-2">
        {question.options.map((option, index) => <Button key={option.label} role="radio" aria-checked={choice === index} variant={choice === index ? 'secondary' : 'outline'} className="h-auto min-h-14 justify-between gap-3 whitespace-normal px-5 py-3 text-left" onClick={() => choose(index)}><span>{option.label}</span>{choice === index && <Check className="h-4 w-4 shrink-0" />}</Button>)}
      </div>
      {step === 3 && choice === DYED_HAIR_INDEX && <div className="mt-7">
        <h3 className="font-serif text-xl">{DYED_HAIR_TITLE}</h3>
        <div role="radiogroup" aria-label={DYED_HAIR_TITLE} className="mt-4 grid gap-3 sm:grid-cols-2">
          {DYED_HAIR_OPTIONS.map((label, index) => <Button key={label} role="radio" aria-checked={answers.dyedHair === index} variant={answers.dyedHair === index ? 'secondary' : 'outline'} className="h-auto min-h-12 justify-between gap-3 whitespace-normal px-5 py-3 text-left" onClick={() => setAnswers({ ...answers, dyedHair: index })}><span>{label}</span>{answers.dyedHair === index && <Check className="h-4 w-4 shrink-0" />}</Button>)}
        </div>
      </div>}
    </> : <>
      <p className="mt-2 text-sm text-muted-foreground">Pick up to three. {answers.compliments.length} of {COMPLIMENT_LIMIT} chosen.</p>
      <div role="group" aria-label={COMPLIMENT_TITLE} className="mt-5 grid grid-cols-3 gap-3 sm:grid-cols-4">
        {COMPLIMENT_SWATCHES.map((swatch) => {
          const picked = answers.compliments.includes(swatch.name);
          return <button key={swatch.name} type="button" aria-pressed={picked} disabled={!picked && answers.compliments.length >= COMPLIMENT_LIMIT} onClick={() => toggleCompliment(swatch.name)} className={`overflow-hidden rounded-lg border-2 bg-card text-left transition-opacity disabled:opacity-50 ${picked ? 'border-primary' : 'border-border'}`}>
            <span className="relative block h-16" style={{ background: swatch.hex }}>{picked && <span className="absolute right-1.5 top-1.5 grid h-6 w-6 place-items-center rounded-full bg-background text-foreground"><Check className="h-4 w-4" /></span>}</span>
            <span className="block px-2 py-1.5 text-xs font-medium">{swatch.name}</span>
          </button>;
        })}
      </div>
    </>}
    <div className="mt-8 flex flex-wrap justify-between gap-3 border-t border-border pt-5">
      <Button variant="ghost" disabled={step === 0} onClick={() => setStep(step - 1)}><ArrowLeft className="h-4 w-4" />Back</Button>
      {last ? <Button disabled={!answersComplete(answers)} onClick={finish}>See my palette<ArrowRight className="h-4 w-4" /></Button> : <Button disabled={!answerComplete(answers, step)} onClick={() => setStep(step + 1)}>Next<ArrowRight className="h-4 w-4" /></Button>}
    </div>
  </section>;
}
