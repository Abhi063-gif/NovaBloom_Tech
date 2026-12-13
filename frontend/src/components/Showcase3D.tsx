"use client";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";

export type ShowcaseCard = { title: string; tag: string; image: string; href: string };

/** Pointer-tilting 3D stack of the three services. Transforms only; static for touch and reduced motion. */
export function Showcase3D({ cards }: { cards: ShowcaseCard[] }) {
  const scene = useRef<HTMLDivElement>(null);
  const move = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = scene.current;
    if (!el || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    el.style.setProperty("--ry", `${(((e.clientX - r.left) / r.width) - 0.5) * 24 - 16}deg`);
    el.style.setProperty("--rx", `${-(((e.clientY - r.top) / r.height) - 0.5) * 16 + 8}deg`);
  };
  const leave = () => { scene.current?.style.setProperty("--ry", "-16deg"); scene.current?.style.setProperty("--rx", "8deg"); };
  return (
    <div className="[perspective:1400px]" onPointerMove={move} onPointerLeave={leave} data-reveal>
      <div ref={scene} className="relative mx-auto h-[28rem] w-full max-w-[34rem] transition-transform duration-500 ease-out [transform-style:preserve-3d] [transform:rotateX(var(--rx,8deg))_rotateY(var(--ry,-16deg))] motion-reduce:transition-none sm:h-[32rem]" style={{ ["--rx" as string]: "8deg", ["--ry" as string]: "-16deg" }}>
        {cards.map((c, i) => (
          <Link key={c.title} data-fly data-bob href={c.href} className="absolute block w-[66%] overflow-hidden rounded-hero border border-line bg-bg shadow-soft [transform-style:preserve-3d] focus-visible:outline-2" style={{ left: `${i * 16}%`, top: `${i * 17}%`, transform: `translateZ(${i * 70}px)` }}>
            <span className="relative block aspect-[4/3]">
              <Image src={c.image} alt="" fill sizes="(min-width:1024px) 24rem, 70vw" className="object-cover" loading="lazy" />
              <span className="glass-pill t-label absolute left-4 top-4 !py-1">{c.tag}</span>
            </span>
            <span className="block p-4 font-semibold text-navy">{c.title}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
