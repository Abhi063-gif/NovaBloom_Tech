import { LegalPage } from "@/components/LegalPage";
import { legal } from "@/content/legal";
import { pageMetadata } from "@/lib/seo";

const doc = legal["terms"];
export const metadata = pageMetadata({ title: doc.title, description: doc.text, path: "/terms" });

export default function Page() {
  return <LegalPage doc={doc} path="/terms" />;
}
