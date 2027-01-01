import Image from "next/image";

/** A picture in a white frame that overlaps the bottom of a compact hero. Give the hero <FramedCoverGap /> as its child. */
export function FramedCover({ src, alt, width = "max-w-6xl", className = "max-h-180 object-top" }: { src: string; alt: string; width?: string; className?: string }) {
  return (
    <div className={`relative z-10 mx-auto -mt-20 rounded-hero bg-bg p-4 shadow-soft max-md:p-2 md:-mt-44 ${width}`}>
      <Image src={src} alt={alt} width={1600} height={900} sizes="(min-width:1200px) 1120px, 100vw" className={`h-auto w-full rounded-card object-cover ${className}`} priority />
    </div>
  );
}

export const FramedCoverGap = () => <div className="h-16 md:h-36" aria-hidden="true" />;
