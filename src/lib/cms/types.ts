export const CONTENT_KINDS = ["blog", "announcement", "update", "news"] as const;
export type ContentKind = (typeof CONTENT_KINDS)[number];

export interface ContentKindMeta {
  singular: string;
  plural: string;
  route: string;
  publicPrefix: string | null;
  description: string;
}

export const CONTENT_KIND_META: Record<ContentKind, ContentKindMeta> = {
  blog: {
    singular: "Blog post",
    plural: "Blog",
    route: "/office-dc5zk6/content/blog",
    publicPrefix: "/blog",
    description: "Long-form articles published to the ENICE Group blog.",
  },
  announcement: {
    singular: "Announcement",
    plural: "Announcements",
    route: "/office-dc5zk6/content/announcements",
    publicPrefix: "/announcements",
    description: "Company, product and partnership announcements, with an optional call to action.",
  },
  update: {
    singular: "Update",
    plural: "Updates",
    route: "/office-dc5zk6/content/updates",
    publicPrefix: null,
    description: "Short notices about new services, features and expansions.",
  },
  news: {
    singular: "News entry",
    plural: "News",
    route: "/office-dc5zk6/content/news",
    publicPrefix: "/news",
    description: "The ENICE news feed and changelog of milestones and platform changes.",
  },
};

export const CONTENT_STATUSES = ["draft", "scheduled", "published", "archived"] as const;
export type ContentStatus = (typeof CONTENT_STATUSES)[number];

export const CONTENT_STATUS_META: Record<
  ContentStatus,
  { label: string; description: string; tone: StatusTone }
> = {
  draft: {
    label: "Draft",
    description: "Only visible inside the Website Manager.",
    tone: "neutral",
  },
  scheduled: {
    label: "Scheduled",
    description: "Publishes automatically at the chosen date and time.",
    tone: "info",
  },
  published: { label: "Published", description: "Live on the ENICE website.", tone: "success" },
  archived: {
    label: "Archived",
    description: "Removed from the website but kept on record.",
    tone: "warning",
  },
};

export type StatusTone = "neutral" | "info" | "success" | "warning" | "danger";

export interface SeoFields {
  title?: string;
  description?: string;
  canonicalUrl?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  index?: boolean;
}

export interface ResolvedSeo {
  title: string;
  description: string;
  canonicalUrl: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  index: boolean;
}

export interface ContentAuthor {
  name: string;
  role?: string;
  avatarUrl?: string;
}

export interface ContentCta {
  label: string;
  url: string;
}

export interface ContentExtras {
  cta?: ContentCta;
  startsAt?: string | null;
  endsAt?: string | null;
  featured?: boolean;
  icon?: string;
}

export interface ContentItem {
  id: string;
  kind: ContentKind;
  status: ContentStatus;
  title: string;
  slug: string;
  excerpt: string;
  body: unknown;
  coverImageUrl: string | null;
  author: ContentAuthor | null;
  category: string | null;
  tags: string[];
  seo: SeoFields;
  extras: ContentExtras;
  publishedAt: string | null;
  scheduledFor: string | null;
  archivedAt: string | null;
  createdAt: string;
  updatedAt: string;
  createdByEmail: string | null;
  updatedByEmail: string | null;
  revision: number;
}

export interface ContentSummary {
  id: string;
  kind: ContentKind;
  status: ContentStatus;
  title: string;
  slug: string;
  excerpt: string;
  coverImageUrl: string | null;
  category: string | null;
  tags: string[];
  author: ContentAuthor | null;
  extras: ContentExtras;
  seo: SeoFields;
  publishedAt: string | null;
  scheduledFor: string | null;
  updatedAt: string;
  updatedByEmail: string | null;
  readingMinutes: number;
}

export const CONTENT_KIND_SEGMENT: Record<ContentKind, string> = {
  blog: "blog",
  announcement: "announcements",
  update: "updates",
  news: "news",
};

const KIND_BY_SEGMENT = new Map(
  Object.entries(CONTENT_KIND_SEGMENT).map(([kind, segment]) => [segment, kind as ContentKind]),
);

export function kindFromSegment(segment: string): ContentKind | null {
  return KIND_BY_SEGMENT.get(segment) ?? null;
}

export const CONTENT_CATEGORIES: Record<ContentKind, readonly string[]> = {
  blog: ["Engineering", "Product", "Company", "Industry", "Research"],
  announcement: ["Company", "Product", "Service", "Launch", "Partnership", "Event", "Notice"],
  update: ["Service", "Feature", "Partnership", "Expansion", "Platform"],
  news: ["Announcement", "New", "Update", "Partnership", "Milestone", "News"],
};

export interface ManagedPage {
  id: string;
  path: string;
  title: string;
  summary: string;
  status: ContentStatus;
  sections: PageSection[];
  seo: SeoFields;
  systemRoute: boolean;
  publishedAt: string | null;
  scheduledFor: string | null;
  archivedAt: string | null;
  createdAt: string;
  updatedAt: string;
  updatedByEmail: string | null;
  revision: number;
}

export interface PageSection {
  id: string;
  type: SectionType;
  label: string;
  visible: boolean;
  fields: Record<string, unknown>;
}

export const SECTION_TYPES = [
  "hero",
  "prose",
  "richText",
  "featureGrid",
  "statistics",
  "logoStrip",
  "testimonials",
  "cta",
  "faq",
  "contact",
  "mediaSplit",
  "pricing",
  "steps",
] as const;
export type SectionType = (typeof SECTION_TYPES)[number];

export interface SectionField {
  key: string;
  label: string;
  type: "text" | "textarea" | "richtext" | "image" | "url" | "boolean" | "select" | "repeater";
  help?: string;
  required?: boolean;
  options?: readonly string[];
  of?: readonly SectionField[];
  max?: number;
}

export interface SectionSchema {
  type: SectionType;
  label: string;
  description: string;
  icon: string;
  fields: readonly SectionField[];
}

export const SECTION_SCHEMAS: Record<SectionType, SectionSchema> = {
  hero: {
    type: "hero",
    label: "Hero",
    description: "Page-opening headline with supporting copy and up to two actions.",
    icon: "Sparkles",
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text", help: "Small label above the headline." },
      {
        key: "heading",
        label: "Headline",
        type: "text",
        required: true,
        help: "Style with **bold** and [[highlight]] (highlight shows in the accent colour). A new line splits the headline.",
      },
      {
        key: "subheading",
        label: "Supporting copy",
        type: "textarea",
        help: "Supports **bold** and [[highlight]].",
      },
      { key: "primaryCtaLabel", label: "Primary button label", type: "text" },
      { key: "primaryCtaUrl", label: "Primary button URL", type: "url" },
      { key: "secondaryCtaLabel", label: "Secondary button label", type: "text" },
      { key: "secondaryCtaUrl", label: "Secondary button URL", type: "url" },
      { key: "image", label: "Accompanying image", type: "image" },
    ],
  },
  prose: {
    type: "prose",
    label: "Text band",
    description: "A heading with one or more paragraphs.",
    icon: "AlignLeft",
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text", help: "Small label above the heading." },
      {
        key: "heading",
        label: "Heading",
        type: "text",
        help: "Style with **bold** and [[highlight]].",
      },
      {
        key: "body",
        label: "Paragraphs",
        type: "textarea",
        required: true,
        help: "Leave a blank line between paragraphs. Supports **bold** and [[highlight]].",
      },
    ],
  },
  richText: {
    type: "richText",
    label: "Rich text",
    description: "A block of formatted prose, using the full editor.",
    icon: "AlignLeft",
    fields: [
      { key: "heading", label: "Heading", type: "text" },
      { key: "body", label: "Content", type: "richtext", required: true },
    ],
  },
  featureGrid: {
    type: "featureGrid",
    label: "Feature grid",
    description: "A grid of capabilities, services or products.",
    icon: "LayoutGrid",
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text" },
      {
        key: "heading",
        label: "Heading",
        type: "text",
        required: true,
        help: "Style with **bold** and [[highlight]]. A new line splits the heading.",
      },
      {
        key: "subheading",
        label: "Supporting copy",
        type: "textarea",
        help: "Supports **bold** and [[highlight]].",
      },
      {
        key: "items",
        label: "Features",
        type: "repeater",
        max: 12,
        of: [
          {
            key: "icon",
            label: "Icon name",
            type: "text",
            help: "A lucide icon, e.g. ShieldCheck",
          },
          { key: "kicker", label: "Kicker", type: "text", help: "Small label above the title." },
          { key: "title", label: "Title", type: "text", required: true },
          { key: "description", label: "Description", type: "textarea" },
          {
            key: "bullets",
            label: "Bullet points",
            type: "textarea",
            help: "One per line. Rendered as a ticked list.",
          },
          { key: "url", label: "Link", type: "url" },
        ],
      },
    ],
  },
  statistics: {
    type: "statistics",
    label: "Company statistics",
    description: "A band of headline numbers.",
    icon: "BarChart3",
    fields: [
      { key: "heading", label: "Heading", type: "text" },
      {
        key: "items",
        label: "Statistics",
        type: "repeater",
        max: 6,
        of: [
          { key: "value", label: "Value", type: "text", required: true },
          { key: "label", label: "Label", type: "text", required: true },
        ],
      },
    ],
  },
  logoStrip: {
    type: "logoStrip",
    label: "Partners",
    description: "A strip of partner or customer logos.",
    icon: "Handshake",
    fields: [
      { key: "heading", label: "Heading", type: "text" },
      {
        key: "items",
        label: "Partners",
        type: "repeater",
        max: 24,
        of: [
          { key: "name", label: "Name", type: "text", required: true },
          { key: "tagline", label: "Tagline (sub-line)", type: "text" },
          { key: "logo", label: "Logo", type: "image" },
          { key: "url", label: "Website", type: "url" },
        ],
      },
    ],
  },
  testimonials: {
    type: "testimonials",
    label: "Testimonials",
    description: "Quotes from customers or partners.",
    icon: "Quote",
    fields: [
      { key: "heading", label: "Heading", type: "text" },
      {
        key: "items",
        label: "Testimonials",
        type: "repeater",
        max: 9,
        of: [
          { key: "quote", label: "Quote", type: "textarea", required: true },
          { key: "name", label: "Name", type: "text", required: true },
          { key: "role", label: "Role and company", type: "text" },
          { key: "avatar", label: "Photo", type: "image" },
        ],
      },
    ],
  },
  cta: {
    type: "cta",
    label: "Call to action",
    description: "A closing band that drives one action.",
    icon: "MousePointerClick",
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text", help: "Small label above the heading." },
      { key: "heading", label: "Heading", type: "text", required: true },
      { key: "subheading", label: "Supporting copy", type: "textarea" },
      { key: "ctaLabel", label: "Button label", type: "text", required: true },
      { key: "ctaUrl", label: "Button URL", type: "url", required: true },
      {
        key: "style",
        label: "Emphasis",
        type: "select",
        options: ["standard", "prominent"],
        help: "Both styles are brand-approved.",
      },
    ],
  },
  faq: {
    type: "faq",
    label: "FAQ",
    description: "Expandable questions and answers.",
    icon: "CircleHelp",
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text", help: "Small label above the heading." },
      {
        key: "heading",
        label: "Heading",
        type: "text",
        help: "Style with **bold** and [[highlight]].",
      },
      {
        key: "subheading",
        label: "Supporting copy",
        type: "textarea",
        help: "Supports **bold** and [[highlight]].",
      },
      {
        key: "items",
        label: "Questions",
        type: "repeater",
        max: 30,
        of: [
          { key: "question", label: "Question", type: "text", required: true },
          {
            key: "answer",
            label: "Answer",
            type: "textarea",
            required: true,
            help: "Plain text. These answers are also published as FAQ search markup, so keep them factual and avoid styling.",
          },
        ],
      },
    ],
  },
  contact: {
    type: "contact",
    label: "Contact",
    description: "Contact details alongside the enquiry form.",
    icon: "Mail",
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text", help: "Small label above the heading." },
      {
        key: "heading",
        label: "Heading",
        type: "text",
        help: "Style with **bold** and [[highlight]].",
      },
      {
        key: "subheading",
        label: "Supporting copy",
        type: "textarea",
        help: "Supports **bold** and [[highlight]].",
      },
      { key: "email", label: "Email address", type: "text" },
      { key: "showForm", label: "Show the enquiry form", type: "boolean" },
    ],
  },
  mediaSplit: {
    type: "mediaSplit",
    label: "Media and text",
    description: "An image beside a block of copy.",
    icon: "Columns2",
    fields: [
      { key: "heading", label: "Heading", type: "text", required: true },
      { key: "body", label: "Content", type: "richtext" },
      { key: "image", label: "Image", type: "image", required: true },
      { key: "imageSide", label: "Image side", type: "select", options: ["left", "right"] },
      { key: "ctaLabel", label: "Button label", type: "text" },
      { key: "ctaUrl", label: "Button URL", type: "url" },
    ],
  },
  pricing: {
    type: "pricing",
    label: "Plans",
    description: "Comparable plans or packages.",
    icon: "CreditCard",
    fields: [
      { key: "heading", label: "Heading", type: "text", required: true },
      { key: "subheading", label: "Supporting copy", type: "textarea" },
      {
        key: "items",
        label: "Plans",
        type: "repeater",
        max: 4,
        of: [
          { key: "name", label: "Plan name", type: "text", required: true },
          { key: "price", label: "Price", type: "text" },
          { key: "cadence", label: "Billing cadence", type: "text" },
          { key: "description", label: "Description", type: "textarea" },
          { key: "features", label: "Features, one per line", type: "textarea" },
          { key: "ctaLabel", label: "Button label", type: "text" },
          { key: "ctaUrl", label: "Button URL", type: "url" },
          { key: "highlighted", label: "Highlight this plan", type: "boolean" },
        ],
      },
    ],
  },
  steps: {
    type: "steps",
    label: "Process steps",
    description: "A numbered sequence explaining how something works.",
    icon: "ListOrdered",
    fields: [
      { key: "heading", label: "Heading", type: "text", required: true },
      { key: "subheading", label: "Supporting copy", type: "textarea" },
      {
        key: "items",
        label: "Steps",
        type: "repeater",
        max: 16,
        of: [
          { key: "title", label: "Title", type: "text", required: true },
          { key: "description", label: "Description", type: "textarea" },
        ],
      },
    ],
  },
};

export interface SiteSectionRecord {
  key: string;
  label: string;
  group: string;
  type: SectionType;
  visible: boolean;
  status: ContentStatus;
  fields: Record<string, unknown>;
  updatedAt: string;
  updatedByEmail: string | null;
  revision: number;
}

export interface NavItem {
  id: string;
  label: string;
  url: string;
  visible: boolean;
  children?: NavItem[];
}

export interface FooterColumn {
  id: string;
  heading: string;
  links: NavItem[];
}

export interface DesignSettings {
  logoUrl: string | null;
  logoDarkUrl: string | null;
  faviconUrl: string | null;
  ogImageUrl: string | null;
  palette: string;
  typography: string;
  buttonStyle: string;
}

export const BRAND_PALETTES: Record<string, { label: string; primary: string; accent: string }> = {
  "enice-navy": { label: "ENICE Electric (default)", primary: "#0048ED", accent: "#6B98FF" },
  "enice-midnight": { label: "ENICE Midnight", primary: "#001F6B", accent: "#0048ED" },
  "enice-slate": { label: "ENICE Slate", primary: "#334155", accent: "#475569" },
  "enice-indigo": { label: "ENICE Indigo", primary: "#3730A3", accent: "#4F46E5" },
};

export const TYPE_PAIRINGS: Record<string, { label: string; display: string; body: string }> = {
  inter: { label: "Inter (default)", display: "Inter", body: "Inter" },
  "inter-tight": { label: "Inter Tight headings", display: "Inter Tight", body: "Inter" },
  "geist-inter": { label: "Geist headings", display: "Geist", body: "Inter" },
};

export const BUTTON_STYLES: Record<string, { label: string; radius: string }> = {
  standard: { label: "Standard (6px)", radius: "0.375rem" },
  soft: { label: "Soft (10px)", radius: "0.625rem" },
  pill: { label: "Pill", radius: "9999px" },
};

export interface HeaderSettings {
  items: NavItem[];
  ctaLabel: string;
  ctaUrl: string;
  showCta: boolean;
  sticky: boolean;
}

export interface FooterSettings {
  columns: FooterColumn[];
  tagline: string;
  copyright: string;
  showSocials: boolean;
}

export interface SeoDefaults {
  titleSuffix: string;
  defaultDescription: string;
  defaultOgImage: string;
  indexSite: boolean;
  robotsExtra: string;
}

export interface SiteSettings {
  design: DesignSettings;
  header: HeaderSettings;
  footer: FooterSettings;
  seo: SeoDefaults;
  announcementBarEnabled: boolean;
  maintenanceNotice: string;
}

export interface MediaAsset {
  id: string;
  storageKey: string;
  url: string;
  filename: string;
  mimeType: string;
  sizeBytes: number;
  width: number | null;
  height: number | null;
  alt: string;
  folder: string;
  uploadedByEmail: string | null;
  createdAt: string;
}

export const MEDIA_LIMITS = {
  image: {
    mimeTypes: ["image/png", "image/jpeg", "image/webp", "image/avif", "image/svg+xml"],
    maxBytes: 12 * 1024 * 1024,
  },
  video: {
    mimeTypes: ["video/mp4", "video/webm"],
    maxBytes: 200 * 1024 * 1024,
  },
  document: {
    mimeTypes: ["application/pdf"],
    maxBytes: 25 * 1024 * 1024,
  },
} as const;

export type MediaCategory = keyof typeof MEDIA_LIMITS;

export function mediaCategoryFor(mimeType: string): MediaCategory | null {
  for (const [category, spec] of Object.entries(MEDIA_LIMITS)) {
    if ((spec.mimeTypes as readonly string[]).includes(mimeType)) return category as MediaCategory;
  }
  return null;
}

export const ACTIVITY_ACTIONS = [
  "waitlist.updated",
  "waitlist.deleted",
  "waitlist.exported",
  "waitlist.notified",
  "login.success",
  "login.failed",
  "login.locked",
  "logout",
  "logout.all",
  "twofactor.enabled",
  "twofactor.disabled",
  "password.changed",
  "content.created",
  "content.updated",
  "content.published",
  "content.scheduled",
  "content.unpublished",
  "content.archived",
  "content.restored",
  "content.duplicated",
  "content.deleted",
  "page.created",
  "page.updated",
  "page.published",
  "page.unpublished",
  "page.archived",
  "page.deleted",
  "section.updated",
  "settings.updated",
  "design.updated",
  "media.uploaded",
  "media.updated",
  "media.deleted",
  "admin.invited",
  "admin.updated",
  "admin.suspended",
  "admin.removed",
  "ai.requested",
  "ai.proposed",
  "ai.approved",
  "ai.rejected",
  "ai.applied",
  "ai.deployed",
  "knowledge.created",
  "knowledge.updated",
  "knowledge.deleted",
] as const;
export type ActivityAction = (typeof ACTIVITY_ACTIONS)[number];

export interface ActivityEntry {
  id: string;
  actorEmail: string | null;
  actorName: string | null;
  action: ActivityAction;
  entityType: string | null;
  entityId: string | null;
  entityLabel: string | null;
  outcome: "success" | "failure";
  ipAddress: string | null;
  metadata: Record<string, unknown>;
  createdAt: string;
}

export const AI_CHANGE_KINDS = ["content", "code"] as const;
export type AiChangeKind = (typeof AI_CHANGE_KINDS)[number];

export const AI_CHANGE_STATUSES = [
  "queued",
  "analyzing",
  "answered",
  "proposed",
  "changes_requested",
  "approved",
  "applied",
  "pr_open",
  "deployed",
  "rejected",
  "failed",
] as const;
export type AiChangeStatus = (typeof AI_CHANGE_STATUSES)[number];

export const AI_CHANGE_STATUS_META: Record<
  AiChangeStatus,
  { label: string; tone: StatusTone; description: string }
> = {
  queued: { label: "Queued", tone: "neutral", description: "Waiting to be analysed." },
  analyzing: {
    label: "Analysing",
    tone: "info",
    description: "Inspecting the website structure and design system.",
  },
  answered: {
    label: "Answered",
    tone: "neutral",
    description: "A question the AI answered. Nothing was changed.",
  },
  proposed: {
    label: "Awaiting review",
    tone: "info",
    description: "A proposal is ready for an administrator to review.",
  },
  changes_requested: {
    label: "Changes requested",
    tone: "warning",
    description: "Sent back with feedback for another pass.",
  },
  approved: { label: "Approved", tone: "success", description: "Approved and ready to apply." },
  applied: {
    label: "Applied",
    tone: "success",
    description: "Content changes are live on the website.",
  },
  pr_open: {
    label: "Pull request open",
    tone: "info",
    description: "Awaiting checks and a merge on GitHub.",
  },
  deployed: { label: "Deployed", tone: "success", description: "Shipped to production." },
  rejected: { label: "Rejected", tone: "danger", description: "Declined; nothing was changed." },
  failed: {
    label: "Failed",
    tone: "danger",
    description: "Could not be completed. Nothing was changed.",
  },
};

export interface AiPlanStep {
  title: string;
  detail: string;
}

export interface AiContentEdit {
  target: string;
  targetId: string;
  targetLabel: string;
  operation: "create" | "update" | "delete";
  before: unknown;
  after: unknown;
}

export interface AiCodeEdit {
  path: string;
  operation: "create" | "update" | "delete";
  diff: string;
  contents?: string;
}

export interface AiValidationCheck {
  name: string;
  status: "pending" | "passed" | "failed" | "skipped";
  detail: string;
}

export interface AiChangeRequest {
  id: string;
  prompt: string;
  kind: AiChangeKind;
  status: AiChangeStatus;
  summary: string;
  plan: AiPlanStep[];
  contentEdits: AiContentEdit[];
  codeEdits: AiCodeEdit[];
  checks: AiValidationCheck[];
  previewUrl: string | null;
  branch: string | null;
  pullRequestUrl: string | null;
  reviewNote: string | null;
  errorMessage: string | null;
  requestedByEmail: string | null;
  reviewedByEmail: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardSnapshot {
  counts: {
    published: number;
    drafts: number;
    scheduled: number;
    archived: number;
    knowledge: number;
  };
  byKind: Record<ContentKind, { published: number; drafts: number; scheduled: number }>;
  recentContent: ContentSummary[];
  recentAnnouncements: ContentSummary[];
  recentUpdates: ContentSummary[];
  upcoming: ContentSummary[];
  activity: ActivityEntry[];
  site: {
    apiHealthy: boolean;
    databaseConfigured: boolean;
    lastPublishedAt: string | null;
  };
}

export interface SearchHit {
  id: string;
  type: "content" | "knowledge";
  kind: string;
  title: string;
  subtitle: string;
  status: ContentStatus | null;
  href: string;
  updatedAt: string | null;
}

export const KNOWLEDGE_SOURCE_KINDS = ["note", "pdf"] as const;
export type KnowledgeSourceKind = (typeof KNOWLEDGE_SOURCE_KINDS)[number];

export const KNOWLEDGE_STATUSES = ["active", "disabled"] as const;
export type KnowledgeStatus = (typeof KNOWLEDGE_STATUSES)[number];

export interface KnowledgeEntry {
  id: string;
  title: string;
  body: string;
  sourceKind: KnowledgeSourceKind;
  sourceName: string | null;
  sourceUrl: string | null;
  status: KnowledgeStatus;
  tags: string[];
  characters: number;
  createdByEmail: string | null;
  updatedByEmail: string | null;
  createdAt: string;
  updatedAt: string;
}

export const KNOWLEDGE_MAX_CHARS = 200_000;
