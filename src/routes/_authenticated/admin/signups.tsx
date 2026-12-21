import { createFileRoute } from '@tanstack/react-router';
import { queryOptions, useSuspenseQuery } from '@tanstack/react-query';
import { Download, ShieldCheck, Users, Shirt, CalendarCheck, Palette } from 'lucide-react';
import { AppShell } from '@/components/wardrobe/AppShell';
import { ToolHeader } from '@/components/wardrobe/ToolHeader';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { getSignupAnalytics } from '@/lib/wardrobe/account.functions';
import { getAdminFeedback } from '@/lib/wardrobe/feedback.functions';
import { downloadBlob } from '@/lib/wardrobe/export';
import { signupReportCsv, type CountEntry, type SignupReport } from '@/lib/wardrobe/signup-report';
import { feedbackCsv, type FeedbackAdminRow } from '@/lib/wardrobe/feedback';

const reportQuery = queryOptions({
  queryKey: ['admin-signup-report'],
  queryFn: () => getSignupAnalytics(),
  staleTime: 30_000,
});

const feedbackQuery = queryOptions({
  queryKey: ['admin-feedback'],
  queryFn: () => getAdminFeedback(),
  staleTime: 30_000,
});

export const Route = createFileRoute('/_authenticated/admin/signups')({
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(reportQuery),
      context.queryClient.ensureQueryData(feedbackQuery),
    ]);
  },
  head: () => ({
    meta: [
      { title: 'Signup insights: Wardrobe Whisper' },
      { name: 'description', content: 'Private account and signup-source insights for the Wardrobe Whisper owner.' },
      { name: 'robots', content: 'noindex' },
      { property: 'og:title', content: 'Signup insights: Wardrobe Whisper' },
      { property: 'og:description', content: 'Private Wardrobe Whisper signup insights.' },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary' },
    ],
  }),
  component: SignupInsights,
});

function SignupInsights() {
  const { data } = useSuspenseQuery(reportQuery);
  const { data: feedback } = useSuspenseQuery(feedbackQuery);
  if (!data.allowed || !feedback.allowed) {
    return <AppShell><section className="mx-auto max-w-xl py-16 text-center"><ShieldCheck className="mx-auto h-8 w-8 text-muted-foreground" /><h1 className="mt-4 font-serif text-3xl">Owner access only</h1><p className="mt-3 text-sm text-muted-foreground">This report is visible only to the Wardrobe Whisper owner.</p></section></AppShell>;
  }
  return <AppShell>
    <ToolHeader title="Signup insights" subtitle="Private account, discovery, early-return and feedback reporting." />
    <Tabs defaultValue="signups" className="mt-6">
      <TabsList><TabsTrigger value="signups">Signups</TabsTrigger><TabsTrigger value="feedback">Feedback</TabsTrigger></TabsList>
      <TabsContent value="signups" className="mt-6"><Report report={data.report} /></TabsContent>
      <TabsContent value="feedback" className="mt-6"><FeedbackReport rows={feedback.rows} /></TabsContent>
    </Tabs>
  </AppShell>;
}

function Report({ report }: { report: SignupReport }) {
  const download = () => {
    const blob = new Blob([signupReportCsv(report.rows)], { type: 'text/csv;charset=utf-8' });
    downloadBlob(blob, `wardrobe-whisper-signups-${new Date().toISOString().slice(0, 10)}.csv`);
  };
  return <>
    <div className="mb-6 flex justify-end"><Button onClick={download}><Download className="h-4 w-4" />Download CSV</Button></div>
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <Metric icon={Users} label="Total accounts" value={report.totalAccounts} />
      <Metric icon={Shirt} label="5+ wardrobe items" value={report.fiveOrMoreItems} />
      <Metric icon={CalendarCheck} label="Returned within 7 days" value={report.returnedWithin7Days} />
      <Metric icon={Palette} label="Finished the colour quiz" value={report.colourQuizFinished} />
    </div>
    <p className="mt-3 text-xs text-muted-foreground">A return means a visit on a later calendar day, no more than seven days after signup.</p>
    <div className="mt-8 grid gap-6 lg:grid-cols-3">
      <Breakdown title="Accounts per day" entries={report.accountsPerDay} />
      <Breakdown title="How they heard" entries={report.byHowHeard} />
      <Breakdown title="First utm_source" entries={report.byUtmSource} />
    </div>
    <section className="mt-10">
      <h2 className="font-serif text-2xl">Account details</h2>
      <p className="mt-1 text-sm text-muted-foreground">Email consent and its answer date are included here and in the CSV.</p>
      <div className="mt-4 overflow-x-auto rounded-lg border border-border">
        <table className="w-full min-w-[1100px] text-left text-xs">
          <thead className="bg-muted text-muted-foreground"><tr>{['Email', 'Joined', 'How heard', 'UTM source', 'Items', 'Returned', 'Email consent', 'Consent date', 'Brevo sync'].map((heading) => <th key={heading} className="px-3 py-3 font-medium">{heading}</th>)}</tr></thead>
          <tbody className="divide-y divide-border">{report.rows.map((row) => <tr key={row.userId}>
            <td className="px-3 py-3">{row.email || 'No email'}<span className="block text-muted-foreground">{row.displayName}</span></td>
            <td className="px-3 py-3">{new Date(row.createdAt).toLocaleDateString()}</td>
            <td className="px-3 py-3">{row.howHeard || 'Not answered'}</td>
            <td className="px-3 py-3">{row.utmSource || 'Direct / unknown'}</td>
            <td className="px-3 py-3">{row.wardrobeItems}</td>
            <td className="px-3 py-3">{row.returnedWithin7Days ? 'Yes' : 'No'}</td>
            <td className="px-3 py-3">{row.emailConsent ? 'Yes' : 'No'}</td>
            <td className="px-3 py-3">{row.emailConsentAt ? new Date(row.emailConsentAt).toLocaleString() : 'Not recorded'}</td>
            <td className="px-3 py-3">{row.brevoSync === 'synced' ? 'Synced' : row.brevoSync === 'failed' ? 'Failed' : 'Not opted in'}</td>
          </tr>)}</tbody>
        </table>
      </div>
    </section>
  </>;
}

function FeedbackReport({ rows }: { rows: FeedbackAdminRow[] }) {
  const download = () => {
    const blob = new Blob([feedbackCsv(rows)], { type: 'text/csv;charset=utf-8' });
    downloadBlob(blob, `wardrobe-whisper-feedback-${new Date().toISOString().slice(0, 10)}.csv`);
  };
  return <section>
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><h2 className="font-serif text-2xl">Feedback responses</h2><p className="mt-1 text-sm text-muted-foreground">Newest first, with the page and source captured at submission.</p></div>
      <Button onClick={download} disabled={!rows.length}><Download className="h-4 w-4" />Download CSV</Button>
    </div>
    {!rows.length ? <p className="mt-6 border-y border-border py-10 text-center text-sm text-muted-foreground">No feedback yet.</p> : <div className="mt-6 overflow-x-auto rounded-lg border border-border">
      <table className="w-full min-w-[1500px] text-left text-xs">
        <thead className="bg-muted text-muted-foreground"><tr>{['Date', 'Person', 'Page', 'UTM source', 'Hoped for', 'Annoyed or stopped', 'Score', 'Quote', 'Founding tester'].map((heading) => <th key={heading} className="px-3 py-3 font-medium">{heading}</th>)}</tr></thead>
        <tbody className="divide-y divide-border">{rows.map((row) => <tr key={row.id} className="align-top">
          <td className="whitespace-nowrap px-3 py-3">{new Date(row.createdAt).toLocaleString()}</td>
          <td className="px-3 py-3">{row.userId ? row.displayName || 'Signed-in user' : 'Anonymous'}<span className="mt-1 block max-w-40 break-all text-muted-foreground">{row.userId ?? ''}</span></td>
          <td className="px-3 py-3">{row.pagePath}</td>
          <td className="px-3 py-3">{row.utmSource || 'Direct / unknown'}</td>
          <td className="min-w-56 whitespace-pre-wrap px-3 py-3">{row.hopedFor}</td>
          <td className="min-w-56 whitespace-pre-wrap px-3 py-3">{row.annoyance}</td>
          <td className="px-3 py-3">{row.recommendation}/10</td>
          <td className="px-3 py-3">{row.quoteWithFirstName ? 'Yes' : 'No'}</td>
          <td className="px-3 py-3">{row.foundingTester ? 'Yes' : 'No'}</td>
        </tr>)}</tbody>
      </table>
    </div>}
  </section>;
}

function Metric({ icon: Icon, label, value }: { icon: typeof Users; label: string; value: number }) {
  return <div className="card-elevated p-5"><Icon className="h-5 w-5 text-primary" /><p className="mt-4 font-serif text-3xl">{value}</p><p className="mt-1 text-sm text-muted-foreground">{label}</p></div>;
}

function Breakdown({ title, entries }: { title: string; entries: CountEntry[] }) {
  return <section className="card-elevated max-h-96 overflow-y-auto p-5"><h2 className="font-serif text-xl">{title}</h2>{entries.length ? <div className="mt-4 divide-y divide-border">{entries.map((entry) => <div key={entry.label} className="flex items-center justify-between gap-3 py-2 text-sm"><span className="break-words">{entry.label}</span><span className="font-medium">{entry.count}</span></div>)}</div> : <p className="mt-4 text-sm text-muted-foreground">No accounts yet.</p>}</section>;
}
