import type { Permission } from "@/lib/cms/permissions";

export interface NavEntry {
  label: string;
  to: string;
  icon: string;
  permission?: Permission;
  keywords?: string[];
  description?: string;
  matchPrefix?: boolean;
}

export interface NavGroup {
  label: string;
  entries: NavEntry[];
}

export const NAV_GROUPS: NavGroup[] = [
  {
    label: "Overview",
    entries: [
      {
        label: "Dashboard",
        to: "/office-dc5zk6",
        icon: "LayoutDashboard",
        description: "Publishing activity and what is queued to go out",
        keywords: ["home", "overview", "start"],
      },
    ],
  },
  {
    label: "Content",
    entries: [
      {
        label: "Blog",
        to: "/office-dc5zk6/content/blog",
        icon: "FileText",
        permission: "content.read",
        matchPrefix: true,
        description: "Long-form articles",
        keywords: ["post", "article", "write"],
      },
      {
        label: "Announcements",
        to: "/office-dc5zk6/content/announcements",
        icon: "Megaphone",
        permission: "content.read",
        matchPrefix: true,
        description: "Company and product announcements",
        keywords: ["notice", "launch"],
      },
      {
        label: "Updates",
        to: "/office-dc5zk6/content/updates",
        icon: "Zap",
        permission: "content.read",
        matchPrefix: true,
        description: "Short notices about new services and features",
        keywords: ["changelog", "small"],
      },
      {
        label: "News",
        to: "/office-dc5zk6/content/news",
        icon: "Newspaper",
        permission: "content.read",
        matchPrefix: true,
        description: "News feed and company changelog",
        keywords: ["press", "milestone"],
      },
    ],
  },
  {
    label: "Audience",
    entries: [
      {
        label: "PulsePay waitlist",
        to: "/office-dc5zk6/waitlist",
        icon: "Users",
        permission: "waitlist.read",
        matchPrefix: true,
        description: "People registered for early access",
        keywords: ["waitlist", "early access", "signups", "registrations", "launch", "pulsepay"],
      },
    ],
  },
  {
    label: "AI training",
    entries: [
      {
        label: "Assistant knowledge",
        to: "/office-dc5zk6/knowledge",
        icon: "Sparkles",
        permission: "ai.knowledge.read",
        matchPrefix: true,
        description: "Notes the assistant is trained on",
        keywords: ["ai", "training", "knowledge", "assistant", "chatbot", "notes"],
      },
    ],
  },
  {
    label: "Account",
    entries: [
      {
        label: "Team",
        to: "/office-dc5zk6/administration/team",
        icon: "Users",
        permission: "team.manage",
        description: "Who can sign in, and what they can do",
        keywords: ["admin", "invite", "people", "colleagues", "roles", "access"],
      },
      {
        label: "Settings",
        to: "/office-dc5zk6/administration/settings",
        icon: "Settings",
        description: "Your profile, password, two-factor authentication and sessions",
        keywords: ["account", "password", "2fa", "profile", "security", "sign out"],
      },
    ],
  },
];

export const NAV_ENTRIES: NavEntry[] = NAV_GROUPS.flatMap((group) => group.entries);

export function activeEntry(pathname: string): NavEntry | null {
  let best: NavEntry | null = null;

  for (const entry of NAV_ENTRIES) {
    const matches =
      entry.to === pathname || (entry.matchPrefix && pathname.startsWith(`${entry.to}/`));
    if (!matches) continue;
    if (!best || entry.to.length > best.to.length) best = entry;
  }

  if (!best && pathname === "/office-dc5zk6") return NAV_ENTRIES[0];
  return best;
}

export function groupFor(entry: NavEntry | null): string | null {
  if (!entry) return null;
  return NAV_GROUPS.find((group) => group.entries.includes(entry))?.label ?? null;
}
