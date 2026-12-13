import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "ghost" | "dark";
type Props = { variant?: Variant; children: ReactNode; className?: string; href?: string } & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className">;

export function Button({ variant = "primary", href, className = "", children, ...rest }: Props) {
  const cls = `btn btn-${variant} ${className}`.trim();
  if (href) {
    return /^(https?:|mailto:|tel:)/.test(href)
      ? <a className={cls} href={href} rel="noopener noreferrer" target={href.startsWith("http") ? "_blank" : undefined}>{children}</a>
      : <Link className={cls} href={href}>{children}</Link>;
  }
  return <button className={cls} type="button" {...rest}>{children}</button>;
}
