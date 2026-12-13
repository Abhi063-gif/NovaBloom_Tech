import Image from "next/image";
import { Icon } from "./Icon";

export type Review = { quote: string; name: string; role: string; avatar: string; rating: number };

export function ReviewCard({ r }: { r: Review }) {
  return (
    <figure className="card flex h-full flex-col" data-tilt>
      <div className="flex gap-1 text-coral" role="img" aria-label={`${r.rating} out of 5 stars`}>{Array.from({ length: 5 }, (_, i) => <Icon key={i} name="star" size={18} className={i < r.rating ? "text-coral" : "text-line"} />)}</div>
      <blockquote className="mt-4 flex-1 font-serif text-xl italic leading-8">“{r.quote}”</blockquote>
      <figcaption className="mt-6 flex items-center gap-3">
        {r.avatar ? <span className="relative block size-11 overflow-hidden rounded-pill"><Image src={r.avatar} alt="" fill sizes="44px" className="object-cover" /></span> : <span className="flex size-11 items-center justify-center rounded-pill bg-navy font-semibold text-bg" aria-hidden="true">{r.name.slice(0, 1)}</span>}
        <span><span className="block font-semibold">{r.name}</span><span className="t-small text-muted">{r.role}</span></span>
      </figcaption>
    </figure>
  );
}
