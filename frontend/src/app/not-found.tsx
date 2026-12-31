import { Button } from "@/components/Button";
import { Footer } from "@/components/Footer";
import { Hero } from "@/components/Hero";
import { Nav } from "@/components/Nav";
import { img } from "@/content/site";
import { getProjects } from "@/lib/cms";

export const metadata = { title: "Page not found", robots: { index: false, follow: false } };

export default async function NotFound() {
  const projects = await getProjects();
  return (
    <>
      <Nav hasWork={projects.length > 0} />
      <main id="main">
        <Hero display="404" title="This page didn’t *bloom*" text="The page you’re looking for has moved or doesn’t exist." image={img.hero} actions={false} tall overlay="bg-navy/75">
          <div className="mt-8 flex flex-wrap justify-center gap-4"><Button href="/">Back to home</Button><Button href="/contact" variant="ghost">Contact us</Button></div>
        </Hero>
      </main>
      <Footer />
    </>
  );
}
