"use client";
import { useEffect, useState } from "react";
import { postJson } from "@/lib/api";

export function ConfirmSubscription({ token }: { token: string }) {
  const [state, setState] = useState<"working" | "ok" | "error">(token ? "working" : "error");
  useEffect(() => {
    if (!token) return;
    void postJson("/api/subscribers/confirm", { token }).then((r) => setState(r.ok ? "ok" : "error"));
  }, [token]);
  return <p role="status" className="t-body-lg mt-6 text-line">{state === "working" ? "Confirming your subscription…" : state === "ok" ? "You are subscribed. Thank you!" : "This confirmation link is invalid or has expired."}</p>;
}
