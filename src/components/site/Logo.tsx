import { useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { useSiteChrome } from "@/lib/cms/use-chrome";
import { cn } from "@/lib/utils";

const BUILT_IN_MARK_DARK = "/brand/enice-mark.svg";
const BUILT_IN_MARK_LIGHT = "/brand/enice-mark-light.svg";

export function Logo({ size = "md", className }: { size?: "md" | "sm"; className?: string }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { design } = useSiteChrome();
  const [markFailed, setMarkFailed] = useState(false);

  const markDarkSrc = design?.logoDarkUrl || design?.logoUrl || BUILT_IN_MARK_DARK;
  const markLightSrc = design?.logoUrl || BUILT_IN_MARK_LIGHT;
  const showMark = !markFailed;

  const wordmark = size === "md" ? "text-[1.3rem]" : "text-base";
  const tag = size === "md" ? "text-[10px]" : "text-[9px]";
  const markSize = size === "md" ? "h-8" : "h-7";

  const handleClick = (e: React.MouseEvent) => {
    if (pathname === "/") {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <Link
      to="/"
      onClick={handleClick}
      aria-label="ENICE Group — home"
      className={cn("tap group flex items-center gap-2.5 rounded-sm", className)}
    >
      {showMark && (
        <>
          <img
            src={markDarkSrc}
            alt=""
            aria-hidden
            className={cn("logo-mark-dark w-auto shrink-0", markSize)}
            onError={() => setMarkFailed(true)}
          />
          <img
            src={markLightSrc}
            alt=""
            aria-hidden
            className={cn("logo-mark-light w-auto shrink-0", markSize)}
            onError={() => setMarkFailed(true)}
          />
        </>
      )}
      <span aria-hidden className={cn("flex items-baseline tracking-tight", wordmark)}>
        <span className={cn("font-extrabold", showMark ? "text-foreground" : "enice-mark")}>E</span>
        <span className="-ml-px font-light tracking-[0.28em] text-foreground">NICE</span>
      </span>
      <span
        aria-hidden
        className={cn(
          "border-l border-border pl-2.5 font-semibold uppercase tracking-[0.32em] text-bone-faint",
          "transition-colors duration-200 group-hover:text-bone-soft",
          tag,
        )}
      >
        Group
      </span>
    </Link>
  );
}
