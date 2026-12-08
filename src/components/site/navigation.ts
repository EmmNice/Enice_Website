
/**
 * The public site's information architecture, in one place.
 *
 * The header and the mobile drawer render from the same data, so the two cannot present different
 * navigation, they previously shared a flat four-item list (`Home · Products · About · Contact`)
 * that named "Contact" twice on desktop, once as a nav item and again as the primary CTA, and left
 * ten real pages reachable only from the footer.
 *
 * Descriptions are the one-line summaries already used on the product and resource pages
 * themselves, so nothing here is a new claim about a product.
 */

import type { NavItem as CmsNavItem } from "@/lib/cms/types";
import { isRetiredProductPath } from "@/lib/retired-products";

export interface NavItem {
  label: string;
  to: string;
  /** Shown in the desktop menu and the mobile drawer. */
  description?: string;
  /** Product lifecycle, not availability. `/status` is the only place health is asserted. */
  stage?: "available" | "building";
}

export interface NavGroup {
  label: string;
  /** Where the group's own landing page lives, if it has one. */
  to?: string;
  items: NavItem[];
  /** Optional link at the foot of the menu panel. */
  footer?: { label: string; to: string };
}

/** A nav entry that goes straight to one page, with no menu. */
export interface NavLeaf {
  label: string;
  to: string;
}

export type NavEntry = NavGroup | NavLeaf;

export function isGroup(entry: NavEntry): entry is NavGroup {
  return "items" in entry;
}

/** The inverse guard, so `filter(isLeaf)` narrows and `to` is known to be present. */
export function isLeaf(entry: NavEntry): entry is NavLeaf {
  return !("items" in entry);
}

export function isGroupActive(group: NavGroup, pathname: string): boolean {
  if (group.to && pathname.startsWith(group.to)) return true;
  return group.items.some((item) => pathname === item.to || pathname.startsWith(`${item.to}/`));
}

export const PRODUCTS: NavItem[] = [
  {
    // Still being built, not generally available. The roadmap agrees: the extended pilot is
    // complete and the developer API is in public beta, but nothing on it has launched.
    label: "PulsePay",
    to: "/portfolio/pulsepay",
    description: "",
    stage: "building",
  },
  {
    // Unlaunched: waitlist only. The roadmap carries the launch milestones.
    label: "PrideTrade",
    to: "/portfolio/pride",
    description: "",
    stage: "building",
  },
];

export const COMPANY: NavItem[] = [
  { label: "About ENICE", to: "/about", description: "" },
  { label: "Compliance", to: "/compliance", description: "" },
];

export const RESOURCES: NavItem[] = [
  {
    label: "Documentation",
    to: "/docs",
    description: "",
  },
  {
    label: "Roadmap",
    to: "/roadmap",
    description: "",
  },
  {
    label: "Blog",
    to: "/blog/",
    description: "",
  },
  {
    label: "News & Changelog",
    to: "/news/",
    description: "",
  },
  {
    label: "System Status",
    to: "/status",
    description: "",
  },
];

export const NAV_ENTRIES: NavEntry[] = [
  { label: "Home", to: "/" },
  {
    label: "Products",
    to: "/portfolio",
    items: PRODUCTS,
    footer: { label: "All products", to: "/portfolio" },
  },
  {
    label: "Company",
    to: "/about",
    items: COMPANY,
  },
  {
    label: "Resources",
    items: RESOURCES,
  },
];

/** The header's single primary action. */
export const NAV_CTA = { label: "Contact", to: "/contact" } as const;

// ─── CMS ──────────────────────────────────────────────────────────────────────

/**
 * One-line summaries, keyed by path.
 *
 * The CMS `NavItem` carries a label and a URL but no description, and the menus show one. Rather
 * than add a field to the shared settings model for it, the copy above is reused: a CMS item is
 * matched to its path and inherits the description already written for it. An item pointing
 * somewhere new simply renders without one, which the menu handles.
 */
const DESCRIPTIONS = new Map(
  [...PRODUCTS, ...RESOURCES].map((item) => [
    item.to,
    { desc: item.description, stage: item.stage },
  ]),
);

/**
 * Converts the Website Manager's navigation into the header's own shape.
 *
 * The header and the mobile drawer were reading the constants above directly, which meant
 * Website → Navigation had no effect on the live site even though it had been editable all along.
 * An item with children becomes a menu group; everything else is a plain link. Returns `null` when
 * the CMS list is empty or unusable, so the caller keeps the built-in IA rather than rendering a
 * site with no navigation.
 */
export function navFromCms(items: CmsNavItem[] | undefined): NavEntry[] | null {
  const usable = (items ?? []).filter(
    (item) =>
      item &&
      item.visible !== false &&
      item.label?.trim() &&
      item.url?.trim() &&
      !isRetiredProductPath(item.url),
  );
  if (usable.length === 0) return null;

  return usable.map((item): NavEntry => {
    const children = (item.children ?? []).filter(
      (child) =>
        child &&
        child.visible !== false &&
        child.label?.trim() &&
        child.url?.trim() &&
        !isRetiredProductPath(child.url),
    );

    const isCompany = item.label.trim().toLowerCase() === "company";
    if (children.length === 0 && !isCompany) {
      return { label: item.label.trim(), to: item.url.trim() };
    }

    return {
      label: item.label.trim(),
      // Company destinations are intentionally controlled by the frontend IA so stale CMS links
      // cannot reintroduce unimplemented routes or diverge between desktop and mobile.
      // A group whose own URL is a real page keeps it as the "see all" link; one that exists only
      // to hold children (`#`, or the same URL as a child) does not get a redundant footer link.
      to: item.url.trim(),
      items: isCompany
        ? COMPANY
        : children.map((child) => {
            const known = DESCRIPTIONS.get(child.url.trim());
            return {
              label: child.label.trim(),
              to: child.url.trim(),
              description: known?.desc,
              stage: known?.stage,
            };
          }),
      footer:
        !isCompany && /^\/[^#]/.test(item.url.trim())
          ? { label: `All ${item.label.trim().toLowerCase()}`, to: item.url.trim() }
          : undefined,
    };
  });
}
