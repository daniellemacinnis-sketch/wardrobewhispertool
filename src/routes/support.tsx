import { createFileRoute, Link } from '@tanstack/react-router';
import { AppShell } from '@/components/wardrobe/AppShell';
import { useFeedback } from '@/components/wardrobe/Feedback';
import { Button } from '@/components/ui/button';
import { CONTACT_EMAIL, OPERATOR_NAME, SITE_URL } from '@/lib/site';

export const Route = createFileRoute('/support')({
  head: () => ({
    meta: [
      { title: 'Support: Wardrobe Whisper' },
      { name: 'description', content: 'Get help with Wardrobe Whisper on the website or the iPhone app. Email us or send feedback.' },
      { property: 'og:title', content: 'Support: Wardrobe Whisper' },
      { property: 'og:description', content: 'How to get help with Wardrobe Whisper.' },
      { property: 'og:type', content: 'website' },
      { property: 'og:url', content: `${SITE_URL}/support` },
      { name: 'twitter:card', content: 'summary' },
    ],
    links: [{ rel: 'canonical', href: `${SITE_URL}/support` }],
  }),
  component: SupportPage,
});

function SupportPage() {
  const { openFeedback } = useFeedback();
  return <AppShell>
    <article className="mx-auto max-w-2xl pb-8">
      <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Here to help</p>
      <h1 className="mt-2 font-serif text-4xl">Support</h1>
      <p className="mt-4 text-base leading-relaxed text-muted-foreground">Stuck, or something not working on the website or the iPhone app? Email us and a real person will reply.</p>

      <section className="mt-9 border-t border-border pt-6">
        <h2 className="font-serif text-2xl">Email us</h2>
        <p className="mt-3 text-sm leading-7 text-muted-foreground">Write to <a href={`mailto:${CONTACT_EMAIL}`} className="break-all underline underline-offset-4">{CONTACT_EMAIL}</a>. Tell us what you were doing and whether you were on the website or the iPhone app.</p>
      </section>

      <section className="mt-9 border-t border-border pt-6">
        <h2 className="font-serif text-2xl">Tell us what you think</h2>
        <p className="mt-3 text-sm leading-7 text-muted-foreground">Ideas and annoyances are welcome too. It takes about a minute.</p>
        <Button className="mt-4" variant="outline" onClick={openFeedback}>Give feedback</Button>
      </section>

      <section className="mt-9 border-t border-border pt-6">
        <h2 className="font-serif text-2xl">Your account and privacy</h2>
        <p className="mt-3 text-sm leading-7 text-muted-foreground">You can delete your account and photos yourself in Settings. For anything else about your information, see the <Link to="/privacy" className="underline underline-offset-4">Privacy page</Link>.</p>
      </section>

      <p className="mt-8 text-xs text-muted-foreground">Wardrobe Whisper is run by {OPERATOR_NAME}.</p>
    </article>
  </AppShell>;
}
