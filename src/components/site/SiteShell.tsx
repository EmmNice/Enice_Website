
import { useEffect, useLayoutEffect, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import { ScrollProgress } from "./ScrollProgress";

function usePublicPageMotion() {
  useEffect(() => {
    const main = document.querySelector<HTMLElement>("#main");
    if (!main || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const splitText = (element: HTMLElement, delayOffset = 0) => {
      if (element.dataset.motionTextReady === "true") return;

      const fullText = element.textContent?.trim();
      if (!fullText) return;

      element.dataset.motionTextReady = "true";
      element.setAttribute("aria-label", fullText);

      const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
      const textNodes: Text[] = [];

      while (walker.nextNode()) {
        textNodes.push(walker.currentNode as Text);
      }

      let index = delayOffset;

      for (const node of textNodes) {
        const value = node.nodeValue ?? "";
        if (!value) continue;

        const fragment = document.createDocumentFragment();

        for (const character of value) {
          const span = document.createElement("span");
          span.className = "motion-character";
          span.setAttribute("aria-hidden", "true");
          span.textContent = character;
          span.style.setProperty("--character-index", String(index++));
          fragment.append(span);
        }

        node.parentNode?.replaceChild(fragment, node);
      }

      element.classList.add("motion-character-reveal");
    };

    const isPrerenderedHome =
      document.documentElement.dataset.prerenderedHomeHero === "true";

    const heading = isPrerenderedHome
      ? null
      : main.querySelector<HTMLElement>("h1");

    if (heading) {
      const headingLength = heading.textContent?.length ?? 0;

      // Keep the formatted About heading out of character splitting.
      // This preserves its highlighted text and prevents duplication.
      if (heading.id !== "about-heading") {
        splitText(heading);
      }

      const intro = heading.parentElement?.querySelector<HTMLElement>("p");

      if (intro) {
        splitText(intro, headingLength + 18);
      }
    }

    const revealTargets = Array.from(
      main.querySelectorAll<HTMLElement>(
        "section:not([data-motion-static]), [data-motion-reveal], main > article, main > div > article",
      ),
    ).filter(
      (element) =>
        !element.contains(heading) && !element.querySelector("section"),
    );

    const cards = Array.from(
      main.querySelectorAll<HTMLElement>(
        ".grid > *, [data-motion-card], .product-card, .feature-card",
      ),
    );

    if (typeof IntersectionObserver === "undefined") {
      revealTargets.forEach((element) =>
        element.classList.add("is-motion-visible"),
      );

      cards.forEach((element) =>
        element.classList.add("is-motion-visible"),
      );

      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          const element = entry.target as HTMLElement;
          element.classList.add("is-motion-visible");
          observer.unobserve(element);
        });
      },
      { threshold: 0, rootMargin: "0px" },
    );

    revealTargets.forEach((element) => {
      element.classList.add("motion-scroll-reveal");
      observer.observe(element);
    });

    cards.forEach((element, index) => {
      element.classList.add("motion-stagger-item");
      element.style.setProperty("--stagger-index", String(index % 8));
      observer.observe(element);
    });

    const counters = main.querySelectorAll<HTMLElement>("[data-count-up]");

    counters.forEach((element) => {
      const raw = element.textContent?.trim() ?? "";
      const match = raw.match(/^([^0-9-]*)(-?\d[\d,]*(?:\.\d+)?)(.*)$/);

      if (!match) return;

      const target = Number(match[2].replaceAll(",", ""));
      if (!Number.isFinite(target)) return;

      element.dataset.countTarget = String(target);
      element.dataset.countPrefix = match[1];
      element.dataset.countSuffix = match[3];
      element.textContent = `${match[1]}0${match[3]}`;

      const countObserver = new IntersectionObserver(
        (entries) => {
          if (!entries.some((entry) => entry.isIntersecting)) return;

          countObserver.disconnect();

          const start = performance.now();
          const duration = 1400;

          const tick = (now: number) => {
            const progress = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - progress, 4);
            const value = target * eased;

            const formatted = Number.isInteger(target)
              ? Math.round(value).toLocaleString()
              : value.toFixed(2);

            element.textContent = `${match[1]}${formatted}${match[3]}`;

            if (progress < 1) {
              requestAnimationFrame(tick);
            }
          };

          requestAnimationFrame(tick);
        },
        { threshold: 0.5 },
      );

      countObserver.observe(element);
    });

    return () => observer.disconnect();
  }, []);
}

export function SiteShell({
  children,
  progress = true,
  className,
}: {
  children: ReactNode;
  progress?: boolean;
  className?: string;
}) {
  usePublicPageMotion();

  useLayoutEffect(() => {
    if (document.documentElement.dataset.prerenderedHomeHero !== "true") {
      return;
    }

    document
      .querySelectorAll<HTMLElement>("#main .hero-brand .animate-hero-up")
      .forEach((element) => {
        element.classList.remove("animate-hero-up");
      });
  }, []);

  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground antialiased">
      {progress && <ScrollProgress />}

      <SiteHeader />

      <main id="main" className={cn("flex-1", className)}>
        {children}
      </main>

      <SiteFooter />
    </div>
  );
}
