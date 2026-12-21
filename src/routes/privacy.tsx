import { SITE_URL } from '@/lib/site';
import { createFileRoute, Link } from '@tanstack/react-router';
import { AppShell } from '@/components/wardrobe/AppShell';
import { Button } from '@/components/ui/button';

export const Route = createFileRoute('/privacy')({
  head: () => ({
    meta: [
      { title: 'Privacy: Wardrobe Whisper' },
      { name: 'description', content: 'How Wardrobe Whisper handles your account, wardrobe photos, outfit choices and visit statistics.' },
      { property: 'og:title', content: 'Privacy: Wardrobe Whisper' },
      { property: 'og:description', content: 'Plain-English privacy information for Wardrobe Whisper.' },
      { property: 'og:type', content: 'website' },
      { property: 'og:url', content: `${SITE_URL}/privacy` },
      { name: 'twitter:card', content: 'summary' },
    ],
    links: [{ rel: 'canonical', href: `${SITE_URL}/privacy` }],
  }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return <AppShell>
    <article className="mx-auto max-w-3xl pb-8">
      <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Your information</p>
      <h1 className="mt-2 font-serif text-4xl">Privacy at Wardrobe Whisper</h1>
      <p className="mt-4 text-base leading-relaxed text-muted-foreground">Your wardrobe is personal. This page explains what we collect and the choices you have.</p>

      <Section title="What we collect">
        <p>We collect your email address and display name, the photos you upload, your wardrobe pieces, outfit choices and styling preferences. At signup you may also tell us how you heard about us and whether you want tips and new-feature emails.</p>
        <p>We save the first page’s utm_source, utm_medium and utm_campaign values, when present, to understand how people find us. We also record account visit dates so the owner can measure whether new members return.</p>
      </Section>

      <Section title="Your photos and outfits">
        <p>Your original and enhanced photos are stored in private Lovable Cloud storage in an area for your account. Your wardrobe and outfit choices are saved to your account too.</p>
        <p>Your photos are private to your account unless you deliberately choose to share or publish them. A published showcase contains only the pieces you select. We never sell personal information.</p>
        <p>If you take the Colour palette quiz, your answers and your palette result are stored only on your account. They are deleted when you delete your account.</p>
      </Section>

      <Section title="Account, email and photo services">
        <p>Lovable Cloud provides sign-in, storage and hosting. Google or Lovable receives the details needed to sign you in when you choose one of those options. When you ask us to enhance a photo, Lovable’s AI service processes that photo to create the enhanced image.</p>
        <p>We send tips and new-feature emails only if you opt in. You can unsubscribe at any time using the link in an email. Google Fonts supplies our typefaces, so your browser contacts Google to load them.</p>
      </Section>

      <Section title="Visit statistics">
        <p>Lovable’s analytics uses no cookies, stores nothing on your device, doesn’t keep IP addresses and doesn’t identify visitors. Lovable collects this data for us. <a href="https://lovable.dev/privacy" target="_blank" rel="noreferrer" className="underline underline-offset-4">Lovable’s privacy policy</a> explains how it handles it.</p>
        <p>We record clicks and other actions for every visitor, unless your browser sends a Global Privacy Control signal. This includes pages visited, where visitors came from, their country, browser, operating system and device type, how long they stay, how fast pages load, errors, and button and link clicks. Detailed data is kept for 90 days and daily summaries for a year.</p>
        <p>We count basic visit statistics for every visitor: pages visited, time on page, page speed and errors. This uses no cookies and doesn’t identify you.</p>
        <p>Our hosting provider sets one strictly necessary cookie. It makes sure every page you load comes from the same version of the site. It holds no information about you and expires within 7 days.</p>
      </Section>

      <Section title="Delete your account and photos">
        <p>Sign in, open Settings and choose “Delete my account and photos”. This permanently deletes your account, saved wardrobe and outfits, published shares and uploaded photos. It cannot be undone.</p>
        <Button asChild className="mt-4" variant="outline"><Link to="/settings">Open account settings</Link></Button>
      </Section>
      <p className="mt-8 text-xs text-muted-foreground">Last updated 21 December 2026.</p>
    </article>
  </AppShell>;
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="mt-9 border-t border-border pt-6"><h2 className="font-serif text-2xl">{title}</h2><div className="mt-3 space-y-3 text-sm leading-7 text-muted-foreground">{children}</div></section>;
}
