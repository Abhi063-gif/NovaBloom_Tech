import type { Metadata, Viewport } from "next";
import { Fraunces, Sora } from "next/font/google";
import "./globals.css";
import { CookieBanner } from "@/components/CookieBanner";
import { JsonLd } from "@/components/JsonLd";
import { Motion } from "@/components/Motion";
import { site } from "@/content/site";
import { orgJsonLd } from "@/lib/seo";

const sora = Sora({ subsets: ["latin"], weight: ["400", "600", "700"], variable: "--font-sora", display: "swap" });
const fraunces = Fraunces({ subsets: ["latin"], weight: ["400", "600", "700"], style: ["normal", "italic"], variable: "--font-fraunces", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name}: Web Development, SEO & AEO, Social Media`, template: `%s | ${site.name}` },
  description: site.description,
  applicationName: site.name,
  alternates: { canonical: "/" },
  openGraph: { siteName: site.name, type: "website", locale: "en_IN" },
};
// themeColor needs a literal value; it mirrors --color-navy in tokens.css.
export const viewport: Viewport = { themeColor: "#01214D", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN"data-scroll-behavior="smooth" className={`${sora.variable} ${fraunces.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js');setTimeout(function(){var d=document.documentElement;if(!d.dataset.motion)d.classList.remove('js')},6000)" }} /></head>
      <body>
        <JsonLd data={orgJsonLd} />
        {children}
        <CookieBanner />
        <Motion />
      </body>
    </html>
  );
}
