"use client";
import { useEffect, useState } from "react";
import { postJson } from "@/lib/api";

export function ConfirmSubscription({ token = "" }: { token?: string }) {
  const [state, setState] = useState<"working" | "ok" | "error">("working");
  useEffect(() => {
    let cancelled = false;
    async function confirm() {
      const resolved = token || new URLSearchParams(window.location.search).get("token") || "";
      if (!resolved) {
        if (!cancelled) setState("error");
        return;
      }
      const r = await postJson("/api/subscribers/confirm", { token: resolved });
      if (!cancelled) setState(r.ok ? "ok" : "error");
    }
    void confirm();
    return () => {
      cancelled = true;
    };
  }, [token]);
  return <p role="status" className="t-body-lg mt-6 text-line">{state === "working" ? "Confirming your subscription…" : state === "ok" ? "You are subscribed. Thank you!" : "This confirmation link is invalid or has expired."}</p>;
}
