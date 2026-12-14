"use client";
import { useEffect, useState } from "react";
import { postJson } from "@/lib/api";
import { Button } from "./Button";

/** Needs a click so mail scanners that open links cannot unsubscribe people by accident. */
export function UnsubscribeForm({ token = "" }: { token?: string }) {
  const [resolvedToken, setResolvedToken] = useState(token);
  const [state, setState] = useState<"loading" | "ask" | "working" | "done" | "error">(token ? "ask" : "loading");

  useEffect(() => {
    let cancelled = false;
    async function resolveToken() {
      const t = token || new URLSearchParams(window.location.search).get("token") || "";
      if (cancelled) return;
      setResolvedToken(t);
      setState(t ? "ask" : "error");
    }
    void resolveToken();
    return () => {
      cancelled = true;
    };
  }, [token]);

  const go = async () => {
    setState("working");
    setState((await postJson("/api/subscribers/unsubscribe", { token: resolvedToken })).ok ? "done" : "error");
  };
  if (state === "loading") return <p role="status" className="t-body-lg mt-6 text-line">Checking your link…</p>;
  if (state === "done") return <p role="status" className="t-body-lg mt-6 text-line">You are unsubscribed and your email has been removed. Sorry to see you go.</p>;
  if (state === "error") return <p role="status" className="t-body-lg mt-6 text-line">This unsubscribe link is not valid. It may already have been used.</p>;
  return (
    <div className="mt-6">
      <p className="t-body-lg text-line">Stop receiving NovaBloom emails? Your address will be removed from our list.</p>
      <div className="mt-8"><Button onClick={() => void go()} disabled={state === "working"}>{state === "working" ? "Unsubscribing…" : "Yes, unsubscribe me"}</Button></div>
    </div>
  );
}
