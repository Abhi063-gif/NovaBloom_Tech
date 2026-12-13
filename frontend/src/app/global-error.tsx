"use client";
import "./globals.css";

/** Last-resort screen if the root layout itself fails. Uses only token classes. */
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en-IN">
      <body>
        <main className="flex min-h-screen flex-col items-center justify-center bg-navy px-6 text-center text-bg">
          <h1 className="t-display max-w-3xl">Something went <span className="accent">wrong</span></h1>
          <p className="t-body-lg mt-6 max-w-xl text-line">Please reload the page. If the problem continues, contact us.</p>
          <button type="button" onClick={reset} className="btn btn-primary mt-8">Try again</button>
        </main>
      </body>
    </html>
  );
}
