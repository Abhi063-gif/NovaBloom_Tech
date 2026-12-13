import { notFound } from "next/navigation";
import { Button } from "@/components/Button";
import { CtaBand } from "@/components/CtaBand";
import { Hero } from "@/components/Hero";
import { SectionHeader } from "@/components/Heading";
import { Section } from "@/components/Section";
import { img } from "@/content/site";
import { getAuditReport } from "@/lib/auditReport";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Your SEO & AEO audit report", description: "Your private NovaBloom SEO and AEO audit report.", path: "/audit", noindex: true });
export const dynamic = "force-dynamic";

const pill = { pass: "pill-done", warn: "pill-queued", fail: "pill-failed" } as const;
const label = { pass: "Pass", warn: "Improve", fail: "Fix" } as const;

export default async function AuditReportPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const audit = await getAuditReport(token);
  if (!audit) notFound();
  const { report } = audit;
  const R = 54;
  const dash = 2 * Math.PI * R;
  return (
    <>
      <Hero label="Your report" title={`${audit.score} out of 100`} text={audit.url} image={img.hero} actions={false} />
      <Section label="Score and quick wins">
        <div className="grid items-center gap-12 lg:grid-cols-[320px_1fr]">
          <div className="mx-auto" data-reveal>
            <svg viewBox="0 0 128 128" className="size-64" role="img" aria-label={`Score ${audit.score} out of 100`}>
              <circle cx="64" cy="64" r={R} fill="none" stroke="var(--color-line)" strokeWidth="10" />
              <circle cx="64" cy="64" r={R} fill="none" stroke="var(--color-coral)" strokeWidth="10" strokeLinecap="round" strokeDasharray={`${(audit.score / 100) * dash} ${dash}`} transform="rotate(-90 64 64)" />
              <text x="64" y="72" textAnchor="middle" className="fill-navy" style={{ fontFamily: "var(--font-sora)", fontWeight: 700, fontSize: 30 }}>{audit.score}</text>
            </svg>
          </div>
          <div data-reveal>
            <SectionHeader label="Quick wins" title="Start with these" />
            <ol className="mt-8 space-y-3">
              {report.quickWins.length ? report.quickWins.map((q, i) => <li key={q} className="card flex gap-4 !p-5"><span className="flex size-8 shrink-0 items-center justify-center rounded-pill bg-coral font-bold text-navy">{i + 1}</span><span>{q}</span></li>) : <li className="card !p-5">Nothing urgent. Nicely done.</li>}
            </ol>
          </div>
        </div>
      </Section>
      <Section tone="tint" label="All checks">
        <SectionHeader label="Detail" title="Every check we ran" />
        <ul className="mt-12 grid gap-4 md:grid-cols-2" data-stagger>
          {report.checks.map((c) => (
            <li key={c.id} className="card card-lift !p-6">
              <div className="flex items-center justify-between gap-3"><h3>{c.label}</h3><span className={`pill ${pill[c.status]}`}>{label[c.status]}</span></div>
              <p className="t-small mt-2 text-muted">{c.detail}</p>
              {c.status !== "pass" && c.fix && <p className="t-small mt-3 font-semibold">How to fix: <span className="font-normal text-muted">{c.fix}</span></p>}
            </li>
          ))}
        </ul>
        <div className="mt-12 text-center"><Button href="/contact">Book a free walkthrough</Button></div>
      </Section>
      <CtaBand title="Want us to fix it for you?" text="Our SEO & AEO team can turn this report into a plan." />
    </>
  );
}
