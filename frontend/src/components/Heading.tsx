import type { ElementType } from "react";

/** Accent: wrap the coral italic words in *asterisks*; without markup the last word is the accent. */
export function Accent({ text }: { text: string }) {
  if (text.includes("*")) {
    return <>{text.split(/(\*[^*]+\*)/).map((part, i) => (part.startsWith("*") && part.endsWith("*") && part.length > 2 ? <span key={i} className="accent">{part.slice(1, -1)}</span> : part))}</>;
  }
  const m = /^([\s\S]*?)(\S+)\s*$/.exec(text);
  if (!m) return <>{text}</>;
  return <>{m[1]}<span className="accent">{m[2]}</span></>;
}

type Props = { as?: ElementType; text: string; className?: string; id?: string };
export function Heading({ as: Tag = "h2", text, className = "t-h2", id }: Props) {
  return <Tag id={id} className={`${className} whitespace-pre-line text-balance`}><Accent text={text} /></Tag>;
}

type HeaderProps = { label?: string; title: string; text?: string; align?: "center" | "left"; dark?: boolean; as?: ElementType; size?: string; pill?: boolean; bold?: boolean };
export function SectionHeader({ label, title, text, align = "center", dark, as, size = "t-h2", pill, bold }: HeaderProps) {
  const center = align === "center";
  return (
    <div className={`${center ? "mx-auto text-center" : ""} max-w-4xl`} data-reveal>
      {label && <p className={pill ? "mb-4" : "mb-3"}><span className={pill ? "label-pill t-label" : `t-label ${dark ? "text-sky" : "text-blue"}`}>{label}</span></p>}
      <Heading as={as} text={title} className={`${size}${bold ? " t-h2-bold" : ""}`} />
      {text && <p className={`t-body-lg mx-auto mt-3 max-w-[37.5rem] ${dark ? "text-line" : "text-muted"}`}>{text}</p>}
    </div>
  );
}
