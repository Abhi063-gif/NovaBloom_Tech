"use client";
import type { ReactNode } from "react";
import { mapSettings, mapSite } from "@/lib/cmsTransform";
import { Heading } from "./Heading";
import { LiveCmsProvider, useLiveCms } from "./LiveCms";
import { Section } from "./Section";

type SiteInfo = ReturnType<typeof mapSite>;

function MaintenanceGate({ initialMaintenance, initialSite, nav, footer, tracker, children }: {
  initialMaintenance: boolean;
  initialSite: SiteInfo;
  nav: ReactNode;
  footer: ReactNode;
  tracker: ReactNode;
  children: ReactNode;
}) {
  const live = useLiveCms();
  const maintenance = live ? mapSettings(live).maintenance_mode === "1" : initialMaintenance;
  const site = live ? mapSite(live) : initialSite;

  if (maintenance) {
    return (
      <main id="main" className="flex min-h-svh items-center bg-navy text-bg">
        <Section tone="bg" label="Maintenance">
          <div className="mx-auto max-w-xl text-center">
            <Heading as="h1" text="We’ll be back soon" className="t-h1" />
            <p className="t-body-lg mt-4 text-muted">NovaBloom is being updated. Email <a className="font-semibold text-blue underline" href={`mailto:${site.email}`}>{site.email}</a> and we’ll get right back to you.</p>
          </div>
        </Section>
      </main>
    );
  }

  return (
    <>
      {nav}
      <main id="main">{children}</main>
      {footer}
      {tracker}
    </>
  );
}

export function SiteChrome(props: {
  initialMaintenance: boolean;
  initialSite: SiteInfo;
  nav: ReactNode;
  footer: ReactNode;
  tracker: ReactNode;
  children: ReactNode;
}) {
  return (
    <LiveCmsProvider>
      <MaintenanceGate {...props} />
    </LiveCmsProvider>
  );
}
