"use client";
import { useState, type InputHTMLAttributes, type ReactNode } from "react";

type Props = { label: string; name: string; error?: string; as?: "input" | "textarea" | "select"; children?: ReactNode } & Omit<InputHTMLAttributes<HTMLInputElement>, "name">;

export function Field({ label, name, error, as = "input", children, ...rest }: Props) {
  const [shown, setShown] = useState(false);
  const id = `f-${name}`;
  const password = as === "input" && rest.type === "password";
  const common = { id, name, "aria-invalid": error ? true : undefined, "aria-describedby": error ? `${id}-err` : undefined, className: "field" };
  return (
    <div>
      <label htmlFor={id} className="field-label">{label}</label>
      {as === "textarea" ? <textarea {...common} rows={5} {...(rest as object)} /> : as === "select" ? <select {...common} {...(rest as object)}>{children}</select> : password ? (
        <div className="relative">
          <input {...common} {...rest} type={shown ? "text" : "password"} className="field pr-12" />
          <button type="button" onClick={() => setShown(!shown)} aria-label={shown ? "Hide password" : "Show password"} aria-pressed={shown} className="absolute right-1.5 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-pill text-blue hover:text-navy">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" />{shown && <path d="M4 4l16 16" />}</svg>
          </button>
        </div>
      ) : <input {...common} {...rest} />}
      {error && <p id={`${id}-err`} role="alert" className="field-error">{error}</p>}
    </div>
  );
}

/** Honeypot: hidden from people and assistive tech; bots fill it. */
export function Honeypot() {
  return <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden"><label>Leave empty<input name="hp" tabIndex={-1} autoComplete="off" /></label></div>;
}
