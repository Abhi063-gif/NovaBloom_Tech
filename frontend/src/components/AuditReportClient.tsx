"use client";
import { useEffect, useState } from "react";
import { Button } from "@/components/Button";
import { CtaBand } from "@/components/CtaBand";
import { Hero } from "@/components/Hero";
import { SectionHeader } from "@/components/Heading";
import { Section } from "@/components/Section";
import { img } from "@/content/site";
import type { PublicAudit } from "@/lib/auditReport";

const pill = { pass: "pill-done", warn: "pill-queued", fail: "pill-failed" } as const;
const label = { pass: "Pass", warn: "Improve", fail: "Fix" } as const;

export function AuditReportClient({ initialToken }: { initialToken?: string }) {
  const [state, setState] = useState<{ status: "loading" } | { status: "missing" } | { status: "ready"; audit: PublicAudit }>({ status: "loading" });

  useEffect(() => {
    let cancelled = false;
    async function loadReport() {
      const queryToken = new URLSearchParams(window.location.search).get("token") ?? "";
      const pathPart = window.location.pathname.replace(/\/+$/, "").split("/").pop() ?? "";
      const token = /^[a-f0-9]{16,64}$/.test(queryToken)
        ? queryToken
        : /^[a-f0-9]{16,64}$/.test(pathPart)
          ? pathPart
          : (initialToken ?? "");

      if (!/^[a-f0-9]{16,64}$/.test(token)) {
        if (!cancelled) setState({ status: "missing" });
        return;
      }

      try {
        const res = await fetch(`/api/public/audit/${token}`, { cache: "no-store", signal: AbortSignal.timeout(10_000) });
        const audit = res.ok ? ((await res.json()) as PublicAudit) : null;
        if (!cancelled) setState(audit ? { status: "ready", audit } : { status: "missing" });
      } catch {
        if (!cancelled) setState({ status: "missing" });
      }
    }
    void loadReport();
    return () => {
      cancelled = true;
    };
  }, [initialToken]);

  if (state.status === "loading") {
    return (
      <Section label="Loading audit report">
        <div className="mx-auto max-w-xl py-16 text-center">
          <HeadingLoading />
        </div>
      </Section>
    );
  }

  if (state.status === "missing") {
    return (
      <Section label="Audit report not found">
        <div className="mx-auto max-w-xl py-16 text-center">
          <SectionHeader label="Report" title="Audit report not found" />
          <p className="t-body mt-4 text-muted">This report link may be invalid, expired, or still running. Check your inbox or request a fresh audit.</p>
          <div className="mt-8 flex justify-center gap-4">
            <Button href="/free-audit">Request free audit</Button>
            <Button href="/" variant="secondary">Back to home</Button>
          </div>
        </div>
      </Section>
    );
  }

  const { audit } = state;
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

function HeadingLoading() {
  return (
    <>
      <SectionHeader label="Report" title="Loading your audit" />
      <p className="t-body mt-4 text-muted">Fetching your SEO &amp; AEO report…</p>
    </>
  );
}
