import { createFileRoute } from '@tanstack/react-router';
import { queryOptions, useSuspenseQuery } from '@tanstack/react-query';
import { ShieldCheck } from 'lucide-react';
import { AppShell } from '@/components/wardrobe/AppShell';
import { ToolHeader } from '@/components/wardrobe/ToolHeader';
import { StarterArt } from '@/components/wardrobe/StarterArt';
import { getIsOwner } from '@/lib/wardrobe/account.functions';
import { DENIM_COLOURS, STANDARD_COLOURS, STARTER_CUTS, STARTER_GROUPS } from '@/lib/wardrobe/starter';

const ownerQuery = queryOptions({ queryKey: ['starter-review-owner'], queryFn: () => getIsOwner(), staleTime: 30_000 });

export const Route = createFileRoute('/_authenticated/starter-review')({
  loader: ({ context }) => context.queryClient.ensureQueryData(ownerQuery),
  head: () => ({
    meta: [
      { title: 'Starter basics review: Wardrobe Whisper' },
      { name: 'description', content: 'Private review of the Starter basics drawings for the Wardrobe Whisper owner.' },
      { name: 'robots', content: 'noindex' },
      { property: 'og:title', content: 'Starter basics review: Wardrobe Whisper' },
      { property: 'og:description', content: 'Private review of the Starter basics drawings.' },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary' },
    ],
  }),
  errorComponent: () => <AppShell><p className="py-16 text-center text-sm text-muted-foreground">This page could not be loaded. Please try again.</p></AppShell>,
  notFoundComponent: () => <AppShell><p className="py-16 text-center text-sm text-muted-foreground">Page not found.</p></AppShell>,
  component: StarterReview,
});

function StarterReview() {
  const { data } = useSuspenseQuery(ownerQuery);
  if (!data.allowed) {
    return <AppShell><section className="mx-auto max-w-xl py-16 text-center"><ShieldCheck className="mx-auto h-8 w-8 text-muted-foreground" /><h1 className="mt-4 font-serif text-3xl">Owner access only</h1><p className="mt-3 text-sm text-muted-foreground">This review is visible only to the Wardrobe Whisper owner.</p></section></AppShell>;
  }
  return <AppShell>
    <ToolHeader title="Starter basics review" subtitle={`All ${STARTER_CUTS.length} drawings, each shown in every starter colour.`} />
    <div className="space-y-10">
      {STARTER_GROUPS.map((group) => <section key={group} aria-label={group}>
        <h2 className="mb-3 font-serif text-2xl">{group}</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {STARTER_CUTS.filter((cut) => cut.group === group).map((cut) => {
            const colours = cut.denim ? DENIM_COLOURS : STANDARD_COLOURS;
            return <figure key={cut.id} className="rounded-xl border border-border bg-card p-3">
              <StarterArt cut={cut.id} fill="#ebe5d9" title={cut.label} className="mx-auto h-44 w-full" />
              <div className="mt-2 grid grid-cols-5 gap-1">
                {colours.map((colour) => <StarterArt key={colour.name} cut={cut.id} fill={colour.hex} title={`${cut.label} in ${colour.name.toLowerCase()}`} className="h-14 w-full rounded bg-[oklch(0.95_0.012_85)]" />)}
              </div>
              <figcaption className="mt-2 text-sm font-medium">{cut.label}</figcaption>
            </figure>;
          })}
        </div>
      </section>)}
    </div>
  </AppShell>;
}
