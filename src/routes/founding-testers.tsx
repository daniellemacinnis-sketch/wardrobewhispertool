import { createFileRoute } from '@tanstack/react-router';
import { queryOptions, useSuspenseQuery } from '@tanstack/react-query';
import { AppShell } from '@/components/wardrobe/AppShell';
import { getFoundingTesters } from '@/lib/wardrobe/feedback.functions';
import { SITE_URL } from '@/lib/site';

const testersQuery = queryOptions({
  queryKey: ['founding-testers'],
  queryFn: () => getFoundingTesters(),
  staleTime: 60_000,
});

export const Route = createFileRoute('/founding-testers')({
  loader: ({ context }) => context.queryClient.ensureQueryData(testersQuery),
  head: () => ({
    meta: [
      { title: 'Founding testers: Wardrobe Whisper' },
      { name: 'description', content: 'Meet the founding testers who helped shape Wardrobe Whisper before it opened.' },
      { property: 'og:title', content: 'Founding testers: Wardrobe Whisper' },
      { property: 'og:description', content: 'The women who tested Wardrobe Whisper and shaped what it does.' },
      { property: 'og:type', content: 'website' },
      { property: 'og:url', content: `${SITE_URL}/founding-testers` },
      { name: 'twitter:card', content: 'summary' },
    ],
    links: [{ rel: 'canonical', href: `${SITE_URL}/founding-testers` }],
  }),
  component: FoundingTestersPage,
});

function FoundingTestersPage() {
  const { data } = useSuspenseQuery(testersQuery);
  return <AppShell>
    <section className="mx-auto max-w-2xl py-12 text-center sm:py-20">
      <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">With thanks</p>
      <h1 className="mt-3 font-serif text-4xl sm:text-5xl">Founding testers</h1>
      <p className="mt-5 text-base leading-relaxed text-muted-foreground">These women tested Wardrobe Whisper before it opened and shaped what it does.</p>
      {data.names.length ? <ul className="mt-10 flex flex-wrap justify-center gap-3" aria-label="Founding testers">
        {data.names.map((name, index) => <li key={`${name}-${index}`} className="rounded-full border border-border bg-card px-5 py-2 font-serif text-xl">{name}</li>)}
      </ul> : <p className="mt-10 border-y border-border py-8 text-sm text-muted-foreground">Our first founding testers will appear here soon.</p>}
    </section>
  </AppShell>;
}
