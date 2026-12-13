"use client";
import { Button } from "@/components/Button";
import { Heading } from "@/components/Heading";

/** Shown when a page throws while rendering. The visitor can retry or go home. */
export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="main" className="on-dark flex min-h-screen flex-col items-center justify-center bg-navy px-6 text-center text-bg">
      <p className="t-label mb-4">Error</p>
      <Heading as="h1" text="Something went wrong" className="t-display max-w-3xl" />
      <p className="t-body-lg mt-6 max-w-xl text-line">We hit an unexpected problem loading this page. Please try again, or head back to the home page.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <Button onClick={reset}>Try again</Button>
        <Button href="/" variant="ghost">Back to home</Button>
      </div>
    </main>
  );
}
