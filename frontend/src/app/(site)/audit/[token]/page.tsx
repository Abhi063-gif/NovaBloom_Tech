import { AuditReportClient } from "@/components/AuditReportClient";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Your SEO & AEO audit report", description: "Your private NovaBloom SEO and AEO audit report.", path: "/audit", noindex: true });

export function generateStaticParams() {
  return [{ token: "report" }];
}

export default async function AuditReportPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return <AuditReportClient initialToken={token} />;
}
