export const ADMIN_ROLES = ["owner", "administrator", "editor"] as const;
export type AdminRole = (typeof ADMIN_ROLES)[number];

export interface RoleMeta {
  label: string;
  description: string;
  rank: number;
}

export const ROLE_META: Record<AdminRole, RoleMeta> = {
  owner: {
    label: "Owner",
    description:
      "Complete control, including administrators, critical website settings and deploying code changes.",
    rank: 0,
  },
  administrator: {
    label: "Administrator",
    description:
      "Manages all website content, pages, sections, media and design. Can approve AI changes but cannot deploy code or manage administrators.",
    rank: 1,
  },
  editor: {
    label: "Editor",
    description:
      "Writes and publishes blog posts, news, announcements and updates, and manages media. Cannot change website settings or deploy.",
    rank: 2,
  },
};

export const PERMISSIONS = [
  "content.read",
  "content.write",
  "content.publish",
  "content.delete",

  "ai.knowledge.read",
  "ai.knowledge.write",

  "waitlist.read",
  "waitlist.write",
  "waitlist.export",

  "team.manage",
] as const;
export type Permission = (typeof PERMISSIONS)[number];

export interface PermissionMeta {
  label: string;
  group: string;
  sensitive?: boolean;
}

export const PERMISSION_META: Record<Permission, PermissionMeta> = {
  "content.read": { label: "View content", group: "Content" },
  "content.write": { label: "Create and edit content", group: "Content" },
  "content.publish": { label: "Publish, schedule and archive content", group: "Content" },
  "content.delete": { label: "Delete content", group: "Content", sensitive: true },

  "ai.knowledge.read": { label: "View the assistant knowledge base", group: "AI training" },
  "ai.knowledge.write": {
    label: "Edit what the assistant knows",
    group: "AI training",
    sensitive: true,
  },

  "waitlist.read": { label: "View waitlist registrations", group: "Waitlist" },
  "waitlist.write": {
    label: "Update waitlist status, notes and consent",
    group: "Waitlist",
  },
  "waitlist.export": {
    label: "Export waitlist data to CSV",
    group: "Waitlist",
    sensitive: true,
  },

  "team.manage": { label: "Invite and manage administrators", group: "Team", sensitive: true },
};

export const ROLE_PERMISSIONS: Record<AdminRole, readonly Permission[]> = {
  owner: PERMISSIONS,

  administrator: [
    "content.read",
    "content.write",
    "content.publish",
    "content.delete",
    "ai.knowledge.read",
    "ai.knowledge.write",
    "waitlist.read",
    "waitlist.write",
    "waitlist.export",
    "team.manage",
  ],

  editor: ["content.read", "content.write", "content.publish", "ai.knowledge.read"],
};

export function can(role: AdminRole | null | undefined, permission: Permission): boolean {
  if (!role) return false;
  const granted = ROLE_PERMISSIONS[role];
  return granted ? granted.includes(permission) : false;
}

export function canAll(role: AdminRole | null | undefined, permissions: Permission[]): boolean {
  return permissions.every((permission) => can(role, permission));
}

export function canAny(role: AdminRole | null | undefined, permissions: Permission[]): boolean {
  return permissions.some((permission) => can(role, permission));
}

export function canManageRole(actor: AdminRole, target: AdminRole): boolean {
  return ROLE_META[actor].rank < ROLE_META[target].rank;
}

export function assignableRoles(actor: AdminRole): AdminRole[] {
  return ADMIN_ROLES.filter((role) => ROLE_META[role].rank > ROLE_META[actor].rank);
}

export function permissionsByGroup(): { group: string; permissions: Permission[] }[] {
  const groups = new Map<string, Permission[]>();
  for (const permission of PERMISSIONS) {
    const { group } = PERMISSION_META[permission];
    const list = groups.get(group);
    if (list) list.push(permission);
    else groups.set(group, [permission]);
  }
  return Array.from(groups, ([group, permissions]) => ({ group, permissions }));
}
