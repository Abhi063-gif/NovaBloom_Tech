import { LegalPage } from "@/components/LegalPage";
import { legal } from "@/content/legal";
import { pageMetadata } from "@/lib/seo";

const doc = legal["cookie-policy"];
export const metadata = pageMetadata({ title: doc.title, description: doc.text, path: "/cookie-policy" });

export default function Page() {
  return <LegalPage doc={doc} path="/cookie-policy" />;
}
