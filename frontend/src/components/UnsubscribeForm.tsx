"use client";
import { useState } from "react";
import { postJson } from "@/lib/api";
import { Button } from "./Button";

/** Needs a click so mail scanners that open links cannot unsubscribe people by accident. */
export function UnsubscribeForm({ token }: { token: string }) {
  const [state, setState] = useState<"ask" | "working" | "done" | "error">(token ? "ask" : "error");
  const go = async () => { setState("working"); setState((await postJson("/api/subscribers/unsubscribe", { token })).ok ? "done" : "error"); };
  if (state === "done") return <p role="status" className="t-body-lg mt-6 text-line">You are unsubscribed and your email has been removed. Sorry to see you go.</p>;
  if (state === "error") return <p role="status" className="t-body-lg mt-6 text-line">This unsubscribe link is not valid. It may already have been used.</p>;
  return (
    <div className="mt-6">
      <p className="t-body-lg text-line">Stop receiving NovaBloom emails? Your address will be removed from our list.</p>
      <div className="mt-8"><Button onClick={() => void go()} disabled={state === "working"}>{state === "working" ? "Unsubscribing…" : "Yes, unsubscribe me"}</Button></div>
    </div>
  );
}
