import { useEffect, useState } from "react";
import { loadSharedBootstrap } from "./use-section";
import type { DesignSettings, FooterSettings, HeaderSettings, NavItem } from "./types";
import { isRetiredProductPath } from "@/lib/retired-products";

export interface SiteChrome {
  header: HeaderSettings | null;
  footer: FooterSettings | null;
  design: DesignSettings | null;
}

export function useSiteChrome(): SiteChrome {
  const [chrome, setChrome] = useState<SiteChrome>({ header: null, footer: null, design: null });

  useEffect(() => {
    let active = true;
    loadSharedBootstrap()
      .then((bootstrap) => {
        if (!active || bootstrap.degraded) return;
        setChrome({
          header: bootstrap.header,
          footer: bootstrap.footer,
          design: bootstrap.design,
        });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return chrome;
}

export function visibleNavItems(items: NavItem[] | undefined): NavItem[] {
  if (!Array.isArray(items)) return [];
  return items.filter(
    (item) =>
      item &&
      item.visible !== false &&
      item.label?.trim() &&
      item.url?.trim() &&
      !isRetiredProductPath(item.url),
  );
}
