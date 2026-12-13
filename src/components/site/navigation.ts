import type { NavItem as CmsNavItem } from "@/lib/cms/types";
import { isRetiredProductPath } from "@/lib/retired-products";

export interface NavItem {
  label: string;
  to: string;
  description?: string;
  stage?: "available" | "building";
}

export interface NavGroup {
  label: string;
  to?: string;
  items: NavItem[];
  footer?: { label: string; to: string };
}

export interface NavLeaf {
  label: string;
  to: string;
}

export type NavEntry = NavGroup | NavLeaf;

export function isGroup(entry: NavEntry): entry is NavGroup {
  return "items" in entry;
}

export function isLeaf(entry: NavEntry): entry is NavLeaf {
  return !("items" in entry);
}

export function isGroupActive(group: NavGroup, pathname: string): boolean {
  if (group.to && pathname.startsWith(group.to)) return true;
  return group.items.some((item) => pathname === item.to || pathname.startsWith(`${item.to}/`));
}

export const PRODUCTS: NavItem[] = [
  {
    label: "PulsePay",
    to: "/portfolio/pulsepay",
    description: "",
    stage: "building",
  },
  {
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

export const NAV_CTA = { label: "Contact", to: "/contact" } as const;

const DESCRIPTIONS = new Map(
  [...PRODUCTS, ...RESOURCES].map((item) => [
    item.to,
    { desc: item.description, stage: item.stage },
  ]),
);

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
