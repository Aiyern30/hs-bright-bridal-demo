"use client";

import { useEffect, type RefObject } from "react";

const cards = [
  ".collection-grid > *",
  ".product-grid > *",
  ".package-grid > *",
  ".journey-grid > *",
  ".gallery-grid > *",
  ".article-grid > *",
].join(",");

const content = [
  ".section-top",
  ".section-heading",
  ".editorial-image",
  ".editorial-copy",
  ".tailor-image",
  ".tailor-content",
  ".review-band > .wrap",
  ".location > *",
  ".final-cta > .wrap",
  ".product-gallery",
  ".product-summary",
  ".footer-grid > *",
].join(",");

export function useStorefrontMotion(
  root: RefObject<HTMLDivElement | null>,
  path: string,
  enabled: boolean,
) {
  useEffect(() => {
    const element = root.current;
    if (
      !element ||
      !enabled ||
      !("IntersectionObserver" in window) ||
      !Element.prototype.animate
    )
      return;

    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (preference.matches) return;

    const blocks = new Set([
      ...element.querySelectorAll<HTMLElement>(content),
      ...element.querySelectorAll<HTMLElement>(cards),
    ]);

    for (const section of element.querySelectorAll<HTMLElement>(
      "#main > .section, #main > .section-soft > .section, #main > .prose",
    )) {
      if (!section.querySelector(content + "," + cards)) blocks.add(section);
    }

    const running = new Set<Animation>();
    function play(
      block: HTMLElement,
      distance: number,
      duration: number,
      delay = 0,
      alpha = 0.45,
    ) {
      if (block.matches(":focus-within")) return;
      const animation = block.animate(
        [
          { opacity: alpha, transform: "translateY(" + distance + "px)" },
          { opacity: 1, transform: "none" },
        ],
        {
          duration,
          delay,
          easing: "cubic-bezier(.2,.7,.25,1)",
          fill: "backwards",
        },
      );
      running.add(animation);
      animation.onfinish = () => running.delete(animation);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const block = entry.target as HTMLElement;
          observer.unobserve(block);
          const isCard = block.matches(cards);
          const index =
            isCard && block.parentElement
              ? Array.prototype.indexOf.call(
                  block.parentElement.children,
                  block,
                )
              : 0;
          play(
            block,
            isCard ? 13 : 22,
            isCard ? 460 : 610,
            Math.max(0, index % 3) * 55,
          );
        }
      },
      { threshold: 0.05 },
    );

    for (const block of blocks) {
      // An outer heading wrapper already animates its nested heading.
      if (!block.parentElement?.closest(".section-top"))
        observer.observe(block);
    }

    const hero = element.querySelector<HTMLElement>(
      ".hero-content, .page-hero-content",
    );
    if (hero) play(hero, 10, 600, 0, 0.78);

    function cancel() {
      observer.disconnect();
      for (const animation of running) animation.cancel();
      running.clear();
    }
    function onPreferenceChange(event: MediaQueryListEvent) {
      if (event.matches) cancel();
    }
    preference.addEventListener("change", onPreferenceChange);
    return () => {
      cancel();
      preference.removeEventListener("change", onPreferenceChange);
    };
  }, [root, path, enabled]);
}
