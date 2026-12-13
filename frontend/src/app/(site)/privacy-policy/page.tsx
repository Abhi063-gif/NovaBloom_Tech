import { LegalPage } from "@/components/LegalPage";
import { legal } from "@/content/legal";
import { pageMetadata } from "@/lib/seo";

const doc = legal["privacy-policy"];
export const metadata = pageMetadata({ title: doc.title, description: doc.text, path: "/privacy-policy" });

export default function Page() {
  return <LegalPage doc={doc} path="/privacy-policy" />;
}
