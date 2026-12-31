"use client";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { usePathname } from "next/navigation";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const rise = { y: 24, opacity: 0 };
const ease = "power2.out";
/** The first page is already painted when motion starts: fading it again would hide it and delay the largest paint. */
let firstPage = true;

/** One place for all scroll/entrance motion. Transform + opacity only; reduced motion shows everything instantly. */
export function Motion() {
  const pathname = usePathname();

  useGSAP(() => {
    const mm = gsap.matchMedia();
    const start = () => {
      document.documentElement.dataset.motion = "1"; // tells the page-level safety net that motion is running
      mm.add("(prefers-reduced-motion: no-preference)", (ctx) => {
        const main = document.querySelector("main");

        gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
          gsap.fromTo(el, rise, { y: 0, opacity: 1, duration: 0.6, ease, scrollTrigger: { trigger: el, start: "top 88%", toggleActions: "restart none restart reset" } });
        });
        gsap.utils.toArray<HTMLElement>("[data-stagger]").forEach((group) => {
          if (!group.children.length) return;
          gsap.fromTo(group.children, { y: 40, opacity: 0, scale: 0.94, rotationX: 10, transformPerspective: 900 }, { y: 0, opacity: 1, scale: 1, rotationX: 0, duration: 0.75, ease: "back.out(1.2)", stagger: 0.1, scrollTrigger: { trigger: group, start: "top 85%", toggleActions: "restart none restart reset" } });
        });
        // Coral accent words pop in; headings underline-draw is avoided to keep motion on transform/opacity only.
        gsap.utils.toArray<HTMLElement>("main h1 .accent, main h2 .accent").forEach((el) => {
          gsap.fromTo(el, { opacity: 0, scale: 0.8, y: 10, display: "inline-block", transformOrigin: "left bottom" }, { opacity: 1, scale: 1, y: 0, duration: 0.7, ease: "back.out(1.7)", delay: 0.2, scrollTrigger: { trigger: el, start: "top 92%", toggleActions: "restart none restart reset" } });
        });
        // Scroll progress bar.
        const bar = document.getElementById("nb-progress") ?? document.createElement("div");
        bar.id = "nb-progress";
        bar.setAttribute("aria-hidden", "true");
        Object.assign(bar.style, { position: "fixed", left: "0", top: "0", height: "3px", width: "100%", background: "var(--color-coral)", transformOrigin: "left", transform: "scaleX(0)", zIndex: "60", pointerEvents: "none" });
        if (!bar.isConnected) document.body.appendChild(bar);
        gsap.to(bar, { scaleX: 1, ease: "none", scrollTrigger: { trigger: document.documentElement, start: "top top", end: "bottom bottom", scrub: 0.3 } });
        // 3D showcase: cards fly in from the side, then bob gently.
        gsap.utils.toArray<HTMLElement>("[data-fly]").forEach((el, i) => {
          gsap.fromTo(el, { x: 120, rotationY: -35, opacity: 0 }, { x: 0, rotationY: 0, opacity: 1, duration: 0.8, ease, delay: i * 0.12, scrollTrigger: { trigger: el.parentElement, start: "top 80%", toggleActions: "restart none restart reset" } });
        });
        gsap.utils.toArray<HTMLElement>("[data-bob]").forEach((el, i) => gsap.to(el, { yPercent: -3, duration: 2.6 + i * 0.5, ease: "sine.inOut", yoyo: true, repeat: -1, delay: 1.2 }));
        gsap.utils.toArray<HTMLElement>("[data-count]").forEach((el) => {
          const raw = (el.dataset.raw ??= el.textContent ?? "");
          const m = /^([^\d]*)([\d,.]+)(.*)$/.exec(raw);
          if (!m) return;
          const [, pre, num, post] = m;
          const target = parseFloat((num ?? "0").replace(/,/g, ""));
          const decimals = (num ?? "").includes(".") ? (num ?? "").split(".")[1]?.length ?? 0 : 0;
          const state = { v: 0 };
          gsap.to(state, { v: target, duration: 1.4, ease, scrollTrigger: { trigger: el, start: "top 90%", toggleActions: "restart none restart reset" }, onUpdate: () => { el.textContent = `${pre}${state.v.toFixed(decimals)}${post}`; }, onComplete: () => { el.textContent = `${pre}${num}${post}`; } });
        });
        gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
          gsap.fromTo(el, { yPercent: -5 }, { yPercent: 5, ease: "none", scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true } });
        });
        // 3D tilt on cards, a tilting scene and magnetic buttons: pointer devices only, transforms only.
        if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
          gsap.utils.toArray<HTMLElement>("[data-tilt]").forEach((el) => {
            gsap.set(el, { transformPerspective: 900, transformOrigin: "center" });
            const rx = gsap.quickTo(el, "rotationX", { duration: 0.4, ease }), ry = gsap.quickTo(el, "rotationY", { duration: 0.4, ease }), y = gsap.quickTo(el, "y", { duration: 0.4, ease });
            const move = (e: PointerEvent) => { const r = el.getBoundingClientRect(); ry(((e.clientX - r.left) / r.width - 0.5) * 10); rx(-((e.clientY - r.top) / r.height - 0.5) * 8); y(-4); };
            const leave = () => { rx(0); ry(0); y(0); };
            el.addEventListener("pointermove", move); el.addEventListener("pointerleave", leave);
          });
          gsap.utils.toArray<HTMLElement>("[data-magnetic]").forEach((el) => {
            const x = gsap.quickTo(el, "x", { duration: 0.4, ease }), yy = gsap.quickTo(el, "y", { duration: 0.4, ease });
            el.addEventListener("pointermove", (e) => { const r = el.getBoundingClientRect(); x((e.clientX - (r.left + r.width / 2)) * 0.2); yy((e.clientY - (r.top + r.height / 2)) * 0.25); });
            el.addEventListener("pointerleave", () => { x(0); yy(0); });
          });
        }
        gsap.utils.toArray<HTMLElement>("[data-float]").forEach((el, i) => gsap.to(el, { y: -10, duration: 3 + i * 0.4, ease: "sine.inOut", yoyo: true, repeat: -1 }));
        // Site-wide automatic motion runs after first paint (idle) so it never delays the hero or the main thread at load.
        const phone = window.matchMedia("(max-width: 767px)").matches;
        const auto = () => {
        // Site-wide automatic motion so every page moves: rise-up blocks, left/right pans for two-column rows,
        // zoom-out images and a slow hero zoom. Skips anything already animated by data-* attributes.
        const skip = "[data-hero], [data-reveal], [data-stagger], [data-fly], [data-tilt]";
        const taken = new Set<Element>();
        const free = (el: Element) => !(phone && el.getBoundingClientRect().top < window.innerHeight) && !el.closest(skip) && ![...taken].some((t) => t.contains(el) || el.contains(t));
        const onScroll = (el: Element, start = "top 90%") => ({ trigger: el, start, toggleActions: "restart none restart reset" });
        if (!phone) gsap.utils.toArray<HTMLElement>("main section [class*='grid-cols-']").forEach((row) => {
          const kids = [...row.children] as HTMLElement[];
          if (kids.length !== 2 || !free(row)) return;
          kids.forEach((k, i) => { taken.add(k); gsap.fromTo(k, { x: i ? 70 : -70, opacity: 0 }, { x: 0, opacity: 1, duration: 0.8, ease, scrollTrigger: onScroll(row, "top 85%") }); });
        });
        gsap.utils.toArray<HTMLElement>("main :is(section, div.container-nb) :is(h1, h2, h3, p, ul, ol, figure, form, table, blockquote, .card, details)").forEach((el) => {
          if (!free(el) || el.closest("nav, footer, [aria-hidden='true']")) return;
          taken.add(el);
          gsap.fromTo(el, { y: 32, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease, scrollTrigger: onScroll(el) });
        });
        if (!phone) gsap.utils.toArray<HTMLElement>("main img").forEach((im) => {
          if (im.closest("[data-hero], [data-fly], section:has([data-hero])")) return;
          gsap.fromTo(im, { scale: 1.2 }, { scale: 1, duration: 1.1, ease, scrollTrigger: onScroll(im, "top 92%") });
        });
        gsap.utils.toArray<HTMLElement>("main section:has([data-hero]) img").forEach((im) => {
          gsap.fromTo(im, { scale: 1.14 }, { scale: 1, duration: 1.6, ease: "power2.out" });
        });
        gsap.utils.toArray<HTMLElement>("footer .container-nb > *").forEach((c, i) => gsap.fromTo(c, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease, delay: i * 0.08, scrollTrigger: onScroll(c, "top 98%") }));
        ScrollTrigger.refresh();
        };
        const ric = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 300));
        // Phones set these up on the first scroll, so loading the page stays light.
        let idle = 0;
        const begin = () => { idle = ric(() => ctx.add(auto), { timeout: 1200 } as never) as number; };
        if (phone) window.addEventListener("scroll", begin, { once: true, passive: true });
        else begin();
        if (main && !firstPage) gsap.fromTo(main, { opacity: 0.001 }, { opacity: 1, duration: 0.4, ease, clearProps: "opacity" });
        firstPage = false;
        return () => { window.removeEventListener("scroll", begin); if (window.cancelIdleCallback) window.cancelIdleCallback(idle); else window.clearTimeout(idle); };
      });

      mm.add("(prefers-reduced-motion: reduce)", () => {
        const hidden = document.querySelectorAll("[data-reveal], [data-hero] > *, [data-stagger] > *");
        if (hidden.length) gsap.set(hidden, { opacity: 1, y: 0 });
      });

    };

    // Late images, fonts and layout shifts move sections after the scroll triggers were measured: re-measure so nothing stays hidden.
    let refreshTimer = 0;
    const refresh = () => { window.clearTimeout(refreshTimer); refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 150); };
    const root = document.querySelector("main");
    const ro = root && "ResizeObserver" in window ? new ResizeObserver(refresh) : null;
    if (root) ro?.observe(root);
    const onCms = () => {
      const hidden = document.querySelectorAll("main [data-reveal], main [data-stagger] > *");
      hidden.forEach((el) => {
        // Added by live content after motion was set up, so no scroll trigger will ever reveal it.
        const added = document.documentElement.dataset.motion && !(el as HTMLElement).style.opacity;
        if (added) gsap.set(el, { opacity: 1 });
        else if (getComputedStyle(el).opacity === "0" && el.getBoundingClientRect().top < window.innerHeight * 0.95) {
          gsap.to(el, { opacity: 1, y: 0, scale: 1, rotationX: 0, duration: 0.4, ease });
        }
      });
      refresh();
    };
    window.addEventListener("nb-cms-updated", onCms);
    if (document.readyState === "complete") refresh(); else window.addEventListener("load", refresh);
    void document.fonts?.ready.then(refresh);

    // Wait until React has hydrated the page: animating server HTML before that causes hydration mismatches.
    let raf = 0;
    let cancelled = false;
    const t0 = performance.now();
    const hydrated = () => [document.querySelector("main"), document.querySelector("[data-hero]")].every((el) => !el || Object.keys(el).some((k) => k.startsWith("__react")));
    const tick = () => {
      if (cancelled) return;
      if (hydrated() || performance.now() - t0 > 4000) start();
      else raf = requestAnimationFrame(tick);
    };
    tick();

    return () => { cancelled = true; cancelAnimationFrame(raf); mm.revert(); ro?.disconnect(); window.removeEventListener("nb-cms-updated", onCms); window.removeEventListener("load", refresh); window.clearTimeout(refreshTimer); };
  }, { dependencies: [pathname], revertOnUpdate: true });

  return null;
}
