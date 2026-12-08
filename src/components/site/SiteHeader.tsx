import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { ArrowUpRight, Menu } from "lucide-react";
import { cn } from "@/lib/utils";
import { Logo } from "./Logo";
import {
  NAV_CTA,
  NAV_ENTRIES,
  isGroup,
  isGroupActive,
  navFromCms,
  type NavEntry,
} from "./navigation";
import { useSiteChrome } from "@/lib/cms/use-chrome";
import { ThemeToggle } from "./header/ThemeToggle";
import { MenuButton, MobileNav } from "./header/NavigationMenus";

/**
 * The site header.
 *
 * ## Navigation
 *
 * Renders from `navigation.ts`, so the desktop menus and the mobile drawer cannot disagree.
 * Home is explicit, Company and Resources are grouped, and the primary Contact action remains
 * visually distinct from the navigation links.
 *
 * ## Accessibility
 *
 * The previous drawer was a `div` with `aria-hidden` toggled on it: no dialog semantics, no
 * Escape, no focus containment, and focus could tab into the page behind the scrim. Both the
 * desktop menus and the drawer now expose real state (`aria-expanded`, `aria-controls`), close on
 * Escape, restore focus to whatever opened them, and the drawer traps Tab while it is open.
 *
 * Menus open on click rather than hover. Hover-only menus are unusable by keyboard and hostile on
 * touch, and a pointer crossing the header should not fire navigation UI.
 */
export function SiteHeader() {
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navRef = useRef<HTMLDivElement | null>(null);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  /*
   * Navigation comes from Website → Navigation when the CMS answers, and from the built-in IA
   * until it does. `navFromCms` returns null for an empty or unusable list, so a misconfigured
   * settings document leaves the site navigable rather than blank.
   */
  const { header } = useSiteChrome();
  const entries: NavEntry[] = useMemo(() => {
    const configured = navFromCms(header?.items) ?? NAV_ENTRIES;
    return configured.some((entry) => !isGroup(entry) && entry.to === "/")
      ? configured
      : [{ label: "Home", to: "/" }, ...configured];
  }, [header]);
  const cta =
    header && header.showCta === false
      ? null
      : {
          label: header?.ctaLabel?.trim() || NAV_CTA.label,
          to: header?.ctaUrl?.trim() || NAV_CTA.to,
        };

  // Lift the header onto a stronger surface once the page has moved beneath it.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Any navigation dismisses whatever is open. Without this a menu survives the route change
  // that its own link triggered.
  useEffect(() => {
    setOpenMenu(null);
    setDrawerOpen(false);
  }, [pathname]);

  // Escape closes the topmost layer; a click outside the nav closes the desktop menus.
  useEffect(() => {
    if (!openMenu) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenMenu(null);
    };
    const onPointerDown = (e: PointerEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setOpenMenu(null);
    };

    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [openMenu]);

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-foreground"
      >
        Skip to content
      </a>

      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 border-b transition-colors duration-300",
          scrolled
            ? "border-border bg-background/85 backdrop-blur-xl"
            : "border-transparent bg-background/60 backdrop-blur-sm",
        )}
      >
        <div ref={navRef} className="page-shell flex h-16 items-center justify-between gap-6">
          <Logo />

          {/* Desktop navigation */}
          <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
            {entries.map((entry) =>
              isGroup(entry) ? (
                <MenuButton
                  key={entry.label}
                  group={entry}
                  open={openMenu === entry.label}
                  onToggle={() => setOpenMenu((cur) => (cur === entry.label ? null : entry.label))}
                  onClose={() => setOpenMenu(null)}
                  active={isGroupActive(entry, pathname)}
                />
              ) : (
                <Link
                  key={entry.label}
                  to={entry.to as "/"}
                  className={cn(
                    "rounded-md px-3.5 py-2 text-[13px] font-medium transition-colors",
                    "text-bone-strong hover:bg-surface-2 hover:text-foreground",
                    "[&.active]:text-foreground",
                  )}
                  activeProps={{ className: "active" }}
                >
                  {entry.label}
                </Link>
              ),
            )}
          </nav>

          <div className="flex items-center gap-2.5">
            <div className="hidden sm:block">
              <ThemeToggle compact />
            </div>
            {cta && (
              <Link
                to={cta.to as "/"}
                className="btn btn-primary btn-sm group hidden lg:inline-flex"
                data-cta="header"
              >
                {cta.label}
                <ArrowUpRight
                  aria-hidden
                  className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-px group-hover:translate-x-px"
                />
              </Link>
            )}

            <button
              type="button"
              aria-label="Open navigation menu"
              aria-expanded={drawerOpen}
              aria-controls="site-mobile-nav"
              onClick={() => setDrawerOpen(true)}
              className="grid h-11 w-11 place-items-center rounded-md border border-border text-foreground transition-colors hover:bg-surface-2 lg:hidden"
            >
              <Menu aria-hidden className="h-4 w-4" strokeWidth={2} />
            </button>
          </div>
        </div>
      </header>

      <div aria-hidden className="h-16 shrink-0" />

      <MobileNav
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        pathname={pathname}
        entries={entries}
        cta={cta}
      />
    </>
  );
}
