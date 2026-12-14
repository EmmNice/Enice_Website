export interface Migration {
  id: number;
  name: string;
  sql: string;
}

export const MIGRATIONS: Migration[] = [
  {
    id: 1,
    name: "initial_schema",
    sql: /* sql */ `
-- ─── Administrators ─────────────────────────────────────────────────────────
-- Email is stored lower-cased by the application; the UNIQUE constraint then gives
-- case-insensitive uniqueness without depending on the citext extension.
CREATE TABLE IF NOT EXISTS admin_users (
  id                    uuid PRIMARY KEY,
  email                 text NOT NULL UNIQUE,
  name                  text NOT NULL DEFAULT '',
  title                 text NOT NULL DEFAULT '',
  avatar_url            text,
  role                  text NOT NULL DEFAULT 'editor',
  -- active | invited | suspended
  status                text NOT NULL DEFAULT 'invited',

  -- NULL until an invited administrator sets a password.
  password_hash         text,
  password_updated_at   timestamptz,
  must_change_password  boolean NOT NULL DEFAULT false,

  -- TOTP secret, encrypted at rest (see api-src/lib/crypto.ts). Never returned by the API.
  totp_secret           text,
  totp_enabled          boolean NOT NULL DEFAULT false,
  totp_confirmed_at     timestamptz,
  -- Hashed single-use recovery codes: [{ "hash": "...", "usedAt": null }]
  recovery_codes        jsonb NOT NULL DEFAULT '[]'::jsonb,

  invite_token_hash     text,
  invite_expires_at     timestamptz,

  -- Brute-force state. Persisted rather than held in memory because each serverless
  -- instance has its own memory, so an in-process counter is trivially bypassed by
  -- spreading attempts across concurrent invocations.
  failed_attempts       integer NOT NULL DEFAULT 0,
  locked_until          timestamptz,

  last_login_at         timestamptz,
  last_login_ip         text,
  created_at            timestamptz NOT NULL DEFAULT now(),
  updated_at            timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS admin_users_role_idx ON admin_users (role);
CREATE INDEX IF NOT EXISTS admin_users_status_idx ON admin_users (status);

-- ─── Sessions ───────────────────────────────────────────────────────────────
-- Only the SHA-256 of the session token is stored. A database leak therefore does not
-- hand over usable sessions, exactly as with password hashes.
CREATE TABLE IF NOT EXISTS admin_sessions (
  id             uuid PRIMARY KEY,
  user_id        uuid NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
  token_hash     text NOT NULL UNIQUE,
  ip_address     text,
  user_agent     text,
  -- False between password verification and the TOTP step, so a half-authenticated
  -- session cannot reach any content route.
  mfa_satisfied  boolean NOT NULL DEFAULT false,
  created_at     timestamptz NOT NULL DEFAULT now(),
  last_seen_at   timestamptz NOT NULL DEFAULT now(),
  expires_at     timestamptz NOT NULL,
  revoked_at     timestamptz
);

CREATE INDEX IF NOT EXISTS admin_sessions_user_idx ON admin_sessions (user_id);
CREATE INDEX IF NOT EXISTS admin_sessions_expiry_idx ON admin_sessions (expires_at);

-- ─── Persisted rate limiting ────────────────────────────────────────────────
-- A fixed-window counter shared by every instance. Used for login attempts and for
-- capping AI requests.
CREATE TABLE IF NOT EXISTS cms_rate_limits (
  key       text PRIMARY KEY,
  count     integer NOT NULL DEFAULT 0,
  reset_at  timestamptz NOT NULL
);

CREATE INDEX IF NOT EXISTS cms_rate_limits_reset_idx ON cms_rate_limits (reset_at);

-- ─── Editorial content ──────────────────────────────────────────────────────
-- Blog posts, announcements, updates and news share this table. They differ in where
-- they surface and which extras they carry, not in how they are authored, scheduled,
-- previewed or audited — so one table means one publishing pipeline and one audit path.
CREATE TABLE IF NOT EXISTS content_items (
  id               uuid PRIMARY KEY,
  kind             text NOT NULL,
  status           text NOT NULL DEFAULT 'draft',
  title            text NOT NULL DEFAULT '',
  slug             text NOT NULL,
  excerpt          text NOT NULL DEFAULT '',
  body             jsonb NOT NULL DEFAULT '{"version":1,"blocks":[]}'::jsonb,
  cover_image_url  text,
  author           jsonb,
  category         text,
  tags             text[] NOT NULL DEFAULT '{}',
  seo              jsonb NOT NULL DEFAULT '{}'::jsonb,
  extras           jsonb NOT NULL DEFAULT '{}'::jsonb,

  -- Derived on write so listings never have to parse a document to render a card.
  reading_minutes  integer NOT NULL DEFAULT 0,
  search_text      text NOT NULL DEFAULT '',

  published_at     timestamptz,
  scheduled_for    timestamptz,
  archived_at      timestamptz,

  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now(),
  created_by       uuid REFERENCES admin_users(id) ON DELETE SET NULL,
  updated_by       uuid REFERENCES admin_users(id) ON DELETE SET NULL,
  created_by_email text,
  updated_by_email text,
  revision         integer NOT NULL DEFAULT 1,

  -- Slugs are unique per kind, so a blog post and an announcement may share one.
  CONSTRAINT content_items_kind_slug_key UNIQUE (kind, slug)
);

CREATE INDEX IF NOT EXISTS content_items_feed_idx
  ON content_items (kind, status, published_at DESC);
CREATE INDEX IF NOT EXISTS content_items_status_idx ON content_items (status);
-- Partial index: the scheduler only ever asks for rows still waiting to go live.
CREATE INDEX IF NOT EXISTS content_items_due_idx
  ON content_items (scheduled_for)
  WHERE status = 'scheduled';
CREATE INDEX IF NOT EXISTS content_items_updated_idx ON content_items (updated_at DESC);
-- to_tsvector with a literal configuration is immutable, so it can be indexed directly.
-- 'english' is core Postgres; no extension required.
CREATE INDEX IF NOT EXISTS content_items_search_idx
  ON content_items USING gin (to_tsvector('english', search_text));

-- ─── Revisions ──────────────────────────────────────────────────────────────
-- A snapshot per save, which is what makes "revert this change" possible.
CREATE TABLE IF NOT EXISTS content_revisions (
  id               uuid PRIMARY KEY,
  content_id       uuid NOT NULL REFERENCES content_items(id) ON DELETE CASCADE,
  revision         integer NOT NULL,
  snapshot         jsonb NOT NULL,
  note             text NOT NULL DEFAULT '',
  created_at       timestamptz NOT NULL DEFAULT now(),
  created_by_email text,
  CONSTRAINT content_revisions_unique UNIQUE (content_id, revision)
);

CREATE INDEX IF NOT EXISTS content_revisions_lookup_idx
  ON content_revisions (content_id, revision DESC);

-- ─── Taxonomies ─────────────────────────────────────────────────────────────
-- Categories and tags are suggestions surfaced in the editor, not a constraint on
-- content_items. Adding one must never require a deploy.
CREATE TABLE IF NOT EXISTS content_taxonomies (
  id         uuid PRIMARY KEY,
  kind       text NOT NULL DEFAULT 'global',
  taxonomy   text NOT NULL,
  name       text NOT NULL,
  slug       text NOT NULL,
  usage_count integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT content_taxonomies_unique UNIQUE (kind, taxonomy, slug)
);

-- ─── Pages ──────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS cms_pages (
  id               uuid PRIMARY KEY,
  path             text NOT NULL UNIQUE,
  title            text NOT NULL DEFAULT '',
  summary          text NOT NULL DEFAULT '',
  status           text NOT NULL DEFAULT 'draft',
  -- Ordered PageSection[]: structured blocks from the design system, never free layout.
  sections         jsonb NOT NULL DEFAULT '[]'::jsonb,
  seo              jsonb NOT NULL DEFAULT '{}'::jsonb,
  -- True for paths backed by a hand-built React route. Editable, but not deletable:
  -- removing the row would leave a route in the bundle pointing at nothing.
  system_route     boolean NOT NULL DEFAULT false,
  published_at     timestamptz,
  scheduled_for    timestamptz,
  archived_at      timestamptz,
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now(),
  updated_by_email text,
  revision         integer NOT NULL DEFAULT 1
);

CREATE INDEX IF NOT EXISTS cms_pages_status_idx ON cms_pages (status);

-- ─── Global website sections ────────────────────────────────────────────────
-- Sections belonging to the site rather than to one page: the homepage hero, the
-- partners strip, the FAQ. Addressed by a stable key that a React component looks up.
CREATE TABLE IF NOT EXISTS site_sections (
  key              text PRIMARY KEY,
  label            text NOT NULL,
  group_name       text NOT NULL DEFAULT 'General',
  type             text NOT NULL,
  visible          boolean NOT NULL DEFAULT true,
  status           text NOT NULL DEFAULT 'published',
  fields           jsonb NOT NULL DEFAULT '{}'::jsonb,
  sort_order       integer NOT NULL DEFAULT 0,
  updated_at       timestamptz NOT NULL DEFAULT now(),
  updated_by_email text,
  revision         integer NOT NULL DEFAULT 1
);

-- ─── Settings ───────────────────────────────────────────────────────────────
-- One row per settings document: 'design', 'header', 'footer', 'seo', 'general'.
CREATE TABLE IF NOT EXISTS site_settings (
  key              text PRIMARY KEY,
  value            jsonb NOT NULL,
  updated_at       timestamptz NOT NULL DEFAULT now(),
  updated_by_email text
);

-- ─── Media ──────────────────────────────────────────────────────────────────
-- Metadata only. Bytes live in S3-compatible object storage; storage_key is what a
-- delete acts on. Keeping large files out of Postgres keeps backups and reads sane.
CREATE TABLE IF NOT EXISTS media_assets (
  id                 uuid PRIMARY KEY,
  storage_key        text NOT NULL UNIQUE,
  url                text NOT NULL,
  filename           text NOT NULL,
  mime_type          text NOT NULL,
  size_bytes         bigint NOT NULL DEFAULT 0,
  width              integer,
  height             integer,
  alt                text NOT NULL DEFAULT '',
  folder             text NOT NULL DEFAULT '',
  uploaded_by_email  text,
  created_at         timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS media_assets_created_idx ON media_assets (created_at DESC);
CREATE INDEX IF NOT EXISTS media_assets_folder_idx ON media_assets (folder);
CREATE INDEX IF NOT EXISTS media_assets_search_idx
  ON media_assets USING gin (to_tsvector('english', filename || ' ' || alt));

-- ─── Activity log ───────────────────────────────────────────────────────────
-- Append-only. The API never exposes an update or delete for this table.
CREATE TABLE IF NOT EXISTS activity_log (
  id           uuid PRIMARY KEY,
  actor_id     uuid REFERENCES admin_users(id) ON DELETE SET NULL,
  actor_email  text,
  actor_name   text,
  action       text NOT NULL,
  entity_type  text,
  entity_id    text,
  entity_label text,
  outcome      text NOT NULL DEFAULT 'success',
  ip_address   text,
  metadata     jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS activity_log_recent_idx ON activity_log (created_at DESC);
CREATE INDEX IF NOT EXISTS activity_log_actor_idx ON activity_log (actor_email, created_at DESC);
CREATE INDEX IF NOT EXISTS activity_log_action_idx ON activity_log (action, created_at DESC);
CREATE INDEX IF NOT EXISTS activity_log_entity_idx ON activity_log (entity_type, entity_id);

-- ─── AI change requests ─────────────────────────────────────────────────────
-- The review pipeline for AI-assisted changes. 'content' requests apply to CMS data on
-- approval; 'code' requests become a pull request, so a human still merges.
CREATE TABLE IF NOT EXISTS ai_change_requests (
  id                 uuid PRIMARY KEY,
  prompt             text NOT NULL,
  kind               text NOT NULL DEFAULT 'content',
  status             text NOT NULL DEFAULT 'queued',
  summary            text NOT NULL DEFAULT '',
  plan               jsonb NOT NULL DEFAULT '[]'::jsonb,
  content_edits      jsonb NOT NULL DEFAULT '[]'::jsonb,
  code_edits         jsonb NOT NULL DEFAULT '[]'::jsonb,
  checks             jsonb NOT NULL DEFAULT '[]'::jsonb,
  preview_url        text,
  branch             text,
  pull_request_url   text,
  review_note        text,
  error_message      text,
  -- The prior state of everything a 'content' request touched, so an applied change
  -- can be rolled back after the fact.
  rollback_snapshot  jsonb,
  requested_by_email text,
  reviewed_by_email  text,
  created_at         timestamptz NOT NULL DEFAULT now(),
  updated_at         timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS ai_change_requests_status_idx
  ON ai_change_requests (status, created_at DESC);
CREATE INDEX IF NOT EXISTS ai_change_requests_recent_idx
  ON ai_change_requests (created_at DESC);
`,
  },
  {
    id: 2,
    name: "knowledge_base",
    sql: /* sql */ `
-- ─── AI assistant knowledge base ────────────────────────────────────────────
-- Curated facts the PUBLIC chatbot (api/chat) grounds its answers in, so the site owner
-- can teach the assistant without a code change to the static system prompt.
--
-- An entry is either a typed note or the text extracted from an uploaded PDF; 'source_kind'
-- records which. The bytes of a PDF live in object storage like any other media — only the
-- extracted text is stored here, because that is what retrieval needs.
--
-- Retrieval is native Postgres full-text search over 'search_text' (title + body), exactly as
-- content_items and media_assets already do. Deliberately NOT pgvector: that needs
-- CREATE EXTENSION, which managed Postgres may refuse, and would break the zero-extension
-- guarantee the rest of this schema keeps. 'english' is a core dictionary, no extension needed.
CREATE TABLE IF NOT EXISTS knowledge_entries (
  id                uuid PRIMARY KEY,
  title             text NOT NULL DEFAULT '',
  body              text NOT NULL DEFAULT '',
  -- 'note' (typed) | 'pdf' (extracted). Kept as text, not an enum, so a new source needs
  -- no migration.
  source_kind       text NOT NULL DEFAULT 'note',
  -- Original filename for a PDF, so the UI can show what an entry came from.
  source_name       text,
  -- Where the uploaded document is readable, when the entry came from one.
  source_url        text,
  storage_key       text,
  -- 'active' entries are eligible for retrieval; 'disabled' are kept but never surfaced to
  -- the assistant, so an entry can be parked without deleting it.
  status            text NOT NULL DEFAULT 'active',
  tags              text[] NOT NULL DEFAULT '{}',
  -- Derived on write (title || ' ' || body). Never selected back; only fed to to_tsvector.
  search_text       text NOT NULL DEFAULT '',
  created_by_email  text,
  updated_by_email  text,
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS knowledge_entries_search_idx
  ON knowledge_entries USING gin (to_tsvector('english', search_text));
CREATE INDEX IF NOT EXISTS knowledge_entries_status_idx
  ON knowledge_entries (status, updated_at DESC);
CREATE INDEX IF NOT EXISTS knowledge_entries_recent_idx
  ON knowledge_entries (updated_at DESC);
`,
  },
  {
    id: 3,
    name: "seed_partner_logos",
    sql: /* sql */ `
-- Populate the homepage partners strip with the infrastructure providers, each with a
-- self-hosted brand logo (public/partners/*.svg). Before this, the strip's default content was
-- empty, so once the homepage was wired to the CMS it showed only whatever an administrator had
-- typed. This seeds the providers so the strip looks complete out of the box, while leaving any
-- partners the administrator already added in place — their entries are kept, the providers are
-- prepended. Guarded on the AWS entry so re-running (or an operator who already added AWS) is a
-- no-op rather than creating duplicates.
UPDATE site_sections
SET fields = jsonb_set(
  COALESCE(fields, '{}'::jsonb),
  '{items}',
  '[
    {"name":"Amazon Web Services","tagline":"Cloud Infrastructure","logo":"/partners/aws.svg","url":"https://aws.amazon.com"},
    {"name":"Google Cloud","tagline":"AI & Compute","logo":"/partners/googlecloud.svg","url":"https://cloud.google.com"},
    {"name":"Supabase","tagline":"Database & Auth","logo":"/partners/supabase.svg","url":"https://supabase.com"},
    {"name":"Vercel","tagline":"Edge Delivery","logo":"/partners/vercel.svg","url":"https://vercel.com"},
    {"name":"AWS Activate","tagline":"Startup Program","logo":"/partners/aws-activate.svg","url":"https://aws.amazon.com/activate/"},
    {"name":"Resend","tagline":"Transactional Email","logo":"/partners/resend.svg","url":"https://resend.com"}
  ]'::jsonb || COALESCE(fields->'items', '[]'::jsonb)
)
WHERE key = 'home.partners'
  AND NOT (COALESCE(fields->'items', '[]'::jsonb) @> '[{"name":"Amazon Web Services"}]'::jsonb);
`,
  },
  {
    id: 4,
    name: "repair_partners_section",
    sql: /* sql */ `
-- Repair the homepage partners strip so it is present, visible and populated regardless of the
-- state it was left in while editing. Migration 3 only updated an existing row's items; if the
-- row was missing or had been hidden/unpublished, the strip would still not appear once the
-- homepage reads it from the CMS. This upserts the section: it creates it if absent, forces it
-- back to visible + published, and ensures the infrastructure providers are present (prepended,
-- keeping any partners already added). Idempotent — providers are only added when absent.
INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES (
  'home.partners', 'Partners strip', 'Home', 'logoStrip', true, 'published',
  '{"heading":"Working with","items":[
    {"name":"Amazon Web Services","tagline":"Cloud Infrastructure","logo":"/partners/aws.svg","url":"https://aws.amazon.com"},
    {"name":"Google Cloud","tagline":"AI & Compute","logo":"/partners/googlecloud.svg","url":"https://cloud.google.com"},
    {"name":"Supabase","tagline":"Database & Auth","logo":"/partners/supabase.svg","url":"https://supabase.com"},
    {"name":"Vercel","tagline":"Edge Delivery","logo":"/partners/vercel.svg","url":"https://vercel.com"},
    {"name":"AWS Activate","tagline":"Startup Program","logo":"/partners/aws-activate.svg","url":"https://aws.amazon.com/activate/"},
    {"name":"Resend","tagline":"Transactional Email","logo":"/partners/resend.svg","url":"https://resend.com"}
  ]}'::jsonb,
  40
)
ON CONFLICT (key) DO UPDATE SET
  visible = true,
  status = 'published',
  fields = jsonb_set(
    COALESCE(site_sections.fields, '{}'::jsonb),
    '{items}',
    CASE
      WHEN COALESCE(site_sections.fields->'items', '[]'::jsonb) @> '[{"name":"Amazon Web Services"}]'::jsonb
        THEN site_sections.fields->'items'
      ELSE '[
        {"name":"Amazon Web Services","tagline":"Cloud Infrastructure","logo":"/partners/aws.svg","url":"https://aws.amazon.com"},
        {"name":"Google Cloud","tagline":"AI & Compute","logo":"/partners/googlecloud.svg","url":"https://cloud.google.com"},
        {"name":"Supabase","tagline":"Database & Auth","logo":"/partners/supabase.svg","url":"https://supabase.com"},
        {"name":"Vercel","tagline":"Edge Delivery","logo":"/partners/vercel.svg","url":"https://vercel.com"},
        {"name":"AWS Activate","tagline":"Startup Program","logo":"/partners/aws-activate.svg","url":"https://aws.amazon.com/activate/"},
        {"name":"Resend","tagline":"Transactional Email","logo":"/partners/resend.svg","url":"https://resend.com"}
      ]'::jsonb || COALESCE(site_sections.fields->'items', '[]'::jsonb)
    END
  ),
  updated_at = now();
`,
  },
  {
    id: 5,
    name: "hero_current_copy",
    sql: /* sql */ `
-- The homepage hero is now rendered from this section. Set its content to the copy the site
-- already displays, so wiring it changes nothing visible. Only applied when the hero still holds
-- the original generic seed heading, so an operator who has edited it is left untouched. In the
-- heading, a newline splits the line and [[...]] marks the phrase shown in the accent colour.
UPDATE site_sections
SET fields = fields || '{
  "eyebrow": "Technology Group · Building for Africa",
  "heading": "We build the technology\\n[[behind Africa''s next]]\\ngeneration of\\nbusinesses.",
  "subheading": "ENICE Group builds, owns, and operates technology products for financial services, commerce, and business communication.",
  "primaryCtaLabel": "Explore our products",
  "primaryCtaUrl": "/portfolio",
  "secondaryCtaLabel": "What we build",
  "secondaryCtaUrl": "/about"
}'::jsonb,
    updated_at = now()
WHERE key = 'home.hero'
  AND fields->>'heading' = 'Technology products for financial services, commerce, and communication';
`,
  },
  {
    id: 6,
    name: "home_bands_current_copy",
    sql: /* sql */ `
-- The hero's statistics strip and the product band's heading are now rendered from these
-- sections, so set them to the copy the site already displays — wiring them changes nothing
-- visible. Each is guarded on its original seed value, so a band an operator has already edited
-- is left alone.
UPDATE site_sections
SET fields = fields || '{
  "heading": "Built for scale",
  "items": [
    {"value":"4","label":"Products in Ecosystem"},
    {"value":"99.99%","label":"Infrastructure SLA"},
    {"value":"< 14ms","label":"API Latency P50"},
    {"value":"AES-256","label":"Encryption Standard"}
  ]
}'::jsonb,
    updated_at = now()
WHERE key = 'home.statistics'
  AND fields->'items' @> '[{"label":"Products in the portfolio"}]'::jsonb;

UPDATE site_sections
SET fields = fields || '{
  "eyebrow": "What we''re building",
  "heading": "Products and platforms.\\nBuilt to one standard.",
  "subheading": "ENICE Group takes hard problems in financial services and business communication and turns them into products people can rely on."
}'::jsonb,
    updated_at = now()
WHERE key = 'home.products'
  AND fields->>'heading' = 'What we build';
`,
  },
  {
    id: 7,
    name: "home_product_cards",
    sql: /* sql */ `
-- The homepage product band renders its cards from this section's items. Its seeded items were a
-- five-entry product list that the homepage never rendered, so set them to the three cards the
-- band actually shows — wiring the cards changes nothing visible, and they become editable.
-- Guarded on the original seed (the PulsePay entry), so a list an operator has already edited is
-- left untouched. Bullets are newline-separated in one field; card numbering is positional.
UPDATE site_sections
SET fields = jsonb_set(fields, '{items}', '[
  {
    "icon": "Banknote",
    "kicker": "Fintech",
    "title": "Financial Infrastructure Systems",
    "description": "Transaction networks, ledger databases, and virtual card infrastructure built for Nigeria''s digital economy, with room to expand across the region.",
    "bullets": "Virtual Card Issuance\\nTreasury and Ledger\\nKYC and Compliance Tooling"
  },
  {
    "icon": "BrainCircuit",
    "kicker": "Artificial Intelligence",
    "title": "Autonomous Enterprise AI",
    "description": "Conversational AI that handles customer support, compliance monitoring, and daily operations for banks, fintechs, and telecoms.",
    "bullets": "Autonomous Customer Support\\nPolicy-Bound AI Agents\\nWorkflow Automation"
  },
  {
    "icon": "Boxes",
    "kicker": "Product Engineering",
    "title": "Products built to operate",
    "description": "We build, own, and operate full-stack products. Each platform starts from a real customer problem and goes through engineering, launch, and day-to-day operation.",
    "bullets": "Product Ownership\\nPlatform Engineering\\nContinuous Operation"
  }
]'::jsonb),
    updated_at = now()
WHERE key = 'home.products'
  AND fields->'items' @> '[{"title":"PulsePay"}]'::jsonb;
`,
  },
  {
    id: 8,
    name: "home_faq_current_copy",
    sql: /* sql */ `
-- The homepage FAQ is now rendered from this section, and its FAQPage search markup is generated
-- from the same questions, so the two can never describe different things. Seed the section with
-- the questions the page already shows. Guarded on the items list still being empty, so an FAQ an
-- operator has already written is left untouched.
UPDATE site_sections
SET fields = fields || '{
  "eyebrow": "Frequently asked",
  "heading": "Questions, answered.",
  "subheading": "A plain look at the company, the products, and the technology behind them.",
  "items": [
    {
      "question": "What does ENICE Group build?",
      "answer": "ENICE Group builds and operates technology products for financial services, commerce, and business communication. PulsePay is our digital financial platform. PulseAssist handles AI-powered business communication and customer support."
    },
    {
      "question": "Which problems are ENICE products built to solve?",
      "answer": "Our products focus on financial services, telecommunications, and business operations. PulsePay covers digital finance, PulseAssist covers business communication and customer support, and ePulse and PulseX extend the ecosystem into digital banking and digital assets."
    },
    {
      "question": "What does the ENICE Core provide?",
      "answer": "A shared AI and automation pipeline, a fast ledger and payment core, an automated KYC and compliance layer, and a global cloud grid. Every product inherits the same scale, security, and observability from day one."
    },
    {
      "question": "How does ENICE Group approach security and compliance?",
      "answer": "We run a zero-trust architecture with per-tenant database isolation, row-level security, audit logging, and continuous monitoring. Every system is built for regulatory readiness from day one and aligned with SOC 2 control objectives."
    },
    {
      "question": "How can businesses access ENICE products?",
      "answer": "Businesses and institutions can reach the ENICE team through the Contact page to ask about product access, licensing, or integration requirements."
    }
  ]
}'::jsonb,
    updated_at = now()
WHERE key = 'home.faq'
  AND COALESCE(jsonb_array_length(fields->'items'), 0) = 0;
`,
  },
  {
    id: 9,
    name: "about_contact_current_copy",
    sql: /* sql */ `
-- The About page header and principles band, and the Contact page header, now render from these
-- sections. Seed them with the copy those pages already show, so wiring changes nothing visible.
-- 'about.hero' did not exist before, so it is inserted; the other two are updated only while they
-- still hold their original seed values, leaving an edited band untouched.
INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('about.hero', 'About page header', 'About', 'hero', true, 'published',
  '{
  "eyebrow": "About ENICE Group",
  "heading": "We build technology products. [[Then we operate them.]]",
  "subheading": "ENICE Group is the parent company behind a growing set of software products. We find real problems in financial services, commerce, and business communication, then build and run the platforms that solve them."
}'::jsonb, 105)
ON CONFLICT (key) DO NOTHING;

UPDATE site_sections
SET fields = fields || '{
  "heading": "Our Principles",
  "subheading": "These aren''t aspirational values written for a careers page. They''re the standards we hold every decision, every system, and every person on the team to.",
  "items": [
    {
      "title": "Long-Term Thinking",
      "description": "We evaluate decisions against decades, not quarters. We want companies that outlast trends and survive economic cycles. We won''t trade long-term integrity for short-term convenience."
    },
    {
      "title": "Engineering Excellence",
      "description": "We hold our engineering to the standards of regulated industries. Our codebases are documented, our APIs are versioned and backward-compatible, and our system designs favour resilience over novelty."
    },
    {
      "title": "Security by Design",
      "description": "Security isn''t added after a product ships. It''s built in from the start. Zero-trust architecture, per-tenant data isolation, end-to-end encryption, and continuous threat modelling are standard across every product we run. We treat our partners'' data as our responsibility."
    },
    {
      "title": "Customer Obsession",
      "description": "We measure ourselves by outcomes for the people we serve, not feature counts. Every product decision traces back to a real constraint facing a specific type of business, and our job is to remove it."
    },
    {
      "title": "Institutional Quality",
      "description": "We build for enterprise, not for early adopters willing to tolerate rough edges. Our documentation, onboarding, support, and SLA commitments are built to satisfy legal, compliance, and procurement teams at serious organisations."
    },
    {
      "title": "Responsible AI",
      "description": "AI can help or cause real harm. Our AI systems ship with clear guardrails, full auditability, and ongoing human oversight. We don''t release a capability until we''re confident in its reliability and we can explain how it works."
    },
    {
      "title": "Continuous Innovation",
      "description": "Staying relevant takes sustained investment in research and experimentation. It isn''t one team''s job, it''s built into how every product team works. We set aside engineering time for exploratory work because what we build in five years doesn''t have a name yet."
    },
    {
      "title": "Ownership Mentality",
      "description": "Everyone at ENICE, from engineers to operations leads, is expected to think like an owner: accountable, deeply knowledgeable in their domain, and biased toward action. We trust people to lead, and we hold them to that standard."
    }
  ]
}'::jsonb,
    updated_at = now()
WHERE key = 'about.values'
  AND COALESCE(jsonb_array_length(fields->'items'), 0) = 0;

UPDATE site_sections
SET fields = fields || '{
  "eyebrow": "Corporate Engagement",
  "heading": "Get in Touch",
  "subheading": "Reach the ENICE Group team about product access, platform integration, enterprise licensing, or technology partnerships."
}'::jsonb,
    updated_at = now()
WHERE key = 'contact.details'
  AND fields->>'heading' = 'Contact ENICE Group';
`,
  },
  {
    id: 10,
    name: "about_prose_bands",
    sql: /* sql */ `
-- The About page's five numbered prose bands now render from these sections. Create them with the
-- copy those bands already show, so wiring changes nothing visible. ON CONFLICT DO NOTHING means a
-- band an operator has already written is never overwritten, and re-running is a no-op.
--
-- Paragraphs are separated by a blank line inside 'body'. Note the doubled backslashes: this SQL
-- lives in a JavaScript template literal, where a lone backslash-n would become a real newline and
-- Postgres rejects an unescaped newline inside a JSON string.
--
-- 'about.intro' was seeded as an unused richText section with an empty body, rendering nowhere.
-- Remove it (only while still empty) so the About group carries no dead section; 'about.story'
-- replaces it, using a plain-paragraph type that inherits the page's own typography.
INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('about.story', 'Our Story', 'About', 'prose', true, 'published', '{
  "heading": "Our Story",
  "body": "ENICE Group started from one observation: the biggest problems facing African businesses aren''t problems of ambition, they''re problems of infrastructure. The software systems and financial rails that large organisations rely on elsewhere have historically been too expensive, too inaccessible, or simply missing for businesses in emerging markets.\\n\\nWe''re building more than one product on the same foundation. The same engineering standards and shared infrastructure can support multiple purpose-built platforms, each serving a distinct need and strengthening the system around it.\\n\\nThis isn''t a collection of separate experiments. It''s a deliberate approach: shared infrastructure compounds in value, and the quality of one product raises the bar for whatever we build next."
}'::jsonb, 130)
ON CONFLICT (key) DO NOTHING;

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('about.mission', 'Our Mission', 'About', 'prose', true, 'published', '{
  "heading": "Our Mission",
  "body": "We want to build the technology layer that lets businesses, institutions, and developers across Africa, and eventually beyond, operate at real scale. Not software that works well enough, but software built with the reliability, security, and performance that institutional operations require.\\n\\nOur customers aren''t test users. They''re financial service providers, enterprise operations teams, and technology builders who need infrastructure they can stake their business on. We serve them with platforms that are secure by design and built to hold up under real commercial volume.\\n\\nWe''re aiming for structural impact, not just features. When payment infrastructure is reliable, commerce expands. When enterprise AI is trustworthy, teams get more done. When developer tools are solid, the next generation of companies gets built faster. That''s the impact we''re here for."
}'::jsonb, 140)
ON CONFLICT (key) DO NOTHING;

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('about.vision', 'Our Vision', 'About', 'prose', true, 'published', '{
  "heading": "Our Vision",
  "body": "Over the next ten to twenty years, we want to build what Africa doesn''t yet have: a home-grown technology infrastructure group that competes globally, not one that just follows trends.\\n\\nWe''re building toward a future where African-originated financial infrastructure is trusted across multiple continents, where enterprise AI built here sets the regional standard for reliability, and where developer tools from our ecosystem are chosen by builders worldwide because they''re simply good.\\n\\nThat''s a ten-to-twenty-year project. It takes discipline and patience most organisations aren''t built to sustain. We''re structured for the long run, not the short cycle of a typical startup."
}'::jsonb, 150)
ON CONFLICT (key) DO NOTHING;

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('about.ecosystem', 'Our Ecosystem', 'About', 'prose', true, 'published', '{
  "heading": "Our Ecosystem",
  "body": "The most important part of the ENICE Group model isn''t any single product, it''s the infrastructure they share. Every product we build runs on the same engineering foundation: the same security architecture, the same zero-trust access model, the same data isolation standards, and the same deployment pipeline.\\n\\nThat shared foundation pays off twice. Each new product reaches production-grade reliability faster, because the hard infrastructure problems are already solved at the group level. And each existing product gets stronger as we add new ones, through shared investment and shared operational standards.\\n\\nThe result is a set of products that gets more capable with each addition. Security improvements spread across the ecosystem. Infrastructure work lifts every product. Compliance work done once serves every regulated platform.\\n\\nThat''s why we call it an ecosystem rather than a collection of products. They''re built to compound."
}'::jsonb, 160)
ON CONFLICT (key) DO NOTHING;

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('about.outlook', 'Looking Ahead', 'About', 'prose', true, 'published', '{
  "heading": "Looking Ahead",
  "body": "The financial and technological infrastructure African businesses depend on is still largely being built. That''s not a criticism, it''s just where things stand, and it''s the opportunity we''re focused on.\\n\\nWe want to build the systems businesses on this continent will run on for the next generation. This isn''t charity. Demand for institutional-quality infrastructure is large, growing, and underserved, and we intend to supply it.\\n\\nWe''re also building for a global market. What we build will scale across regions, meet international compliance standards, and compete with any equivalent platform anywhere. We''re not trying to be the best option in Nigeria or in Africa. We''re trying to be the best option, period.\\n\\nTo the businesses that use our products, and the engineers and operators who build with us: we''re committed to building technology that matters, to a standard that matters, and taking the time it takes to do it properly."
}'::jsonb, 170)
ON CONFLICT (key) DO NOTHING;

DELETE FROM site_sections
WHERE key = 'about.intro'
  AND COALESCE(jsonb_array_length(fields->'body'->'blocks'), 0) = 0;
`,
  },
  {
    id: 11,
    name: "portfolio_page_headers",
    sql: /* sql */ `
-- Each portfolio page's header (eyebrow, headline, supporting copy) now renders from its own
-- section. Create them with the copy those pages already show, so wiring changes nothing visible.
-- ON CONFLICT DO NOTHING leaves a header an operator has edited untouched and makes re-runs a no-op.
--
-- Two headings carry a [[…]] marker: the ePulse and PulseX wordmarks style part of the name in the
-- accent colour, and that is expressed in the text rather than in markup so it stays editable.
INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('portfolio.index', 'Products page', 'Portfolio', 'hero', true, 'published', '{
  "eyebrow": "ENICE Products",
  "heading": "Products built by ENICE Group",
  "subheading": "Payments, financial services, business communication, and digital commerce. Each product runs on the same infrastructure and is built to operate at scale."
}'::jsonb, 200)
ON CONFLICT (key) DO NOTHING;

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('portfolio.pulsepay', 'PulsePay page', 'Portfolio', 'hero', true, 'published', '{
  "eyebrow": "Digital Banking & Financial Platform",
  "heading": "PulsePay",
  "subheading": "A complete digital banking platform for everyday money—open instant Naira accounts, send fast transfers, pay bills, spend globally with Naira and USD virtual cards, and manage your money with Fin, your built-in AI financial assistant."
}'::jsonb, 210)
ON CONFLICT (key) DO NOTHING;

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('portfolio.pulseassist', 'PulseAssist page', 'Portfolio', 'hero', true, 'published', '{
  "eyebrow": "Enterprise Conversational SaaS",
  "heading": "PulseAssist",
  "subheading": "A multi-tenant AI operations platform for telecoms and financial networks. It handles customer support routing, provides API-driven account management, and hands calls to live agents in real time when needed."
}'::jsonb, 220)
ON CONFLICT (key) DO NOTHING;

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('portfolio.epulse', 'ePulse page', 'Portfolio', 'hero', true, 'published', '{
  "heading": "e[[Pulse]]",
  "subheading": "ePulse is ENICE Group''s upcoming global financial platform, built for people who **earn, send, and spend money across borders**. Designed for freelancers, remote workers, creators, and global businesses, ePulse aims to make international finance *simple and accessible*."
}'::jsonb, 230)
ON CONFLICT (key) DO NOTHING;

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('portfolio.pulsex', 'PulseX page', 'Portfolio', 'hero', true, 'published', '{
  "heading": "Pulse[[X]]",
  "subheading": "PulseX is ENICE Group''s digital asset platform, designed to make cryptocurrency and digital finance **simple, secure, and accessible**. The platform will let users manage digital assets easily, while staying connected to the broader ENICE ecosystem."
}'::jsonb, 240)
ON CONFLICT (key) DO NOTHING;

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('portfolio.payment-collection', 'Payment Collection page', 'Portfolio', 'hero', true, 'published', '{
  "heading": "PulsePay Payment Collection",
  "subheading": "Simple, reliable payment infrastructure for modern businesses. Accept and manage customer payments through a single, developer friendly integration."
}'::jsonb, 250)
ON CONFLICT (key) DO NOTHING;
`,
  },
  {
    id: 12,
    name: "home_bands_made_editable",
    sql: /* sql */ `
-- Seven homepage bands were hardcoded in React and could only be changed by a deploy: the featured
-- products, the ENICE Core, the technology stack, the company band, the founders' letter and the
-- hiring band. They are now sections, seeded here with the copy those bands already render, so
-- wiring them changes nothing visible and the next edit does not need an engineer.
--
-- ON CONFLICT DO NOTHING throughout, so this is a no-op on re-run and never overwrites an edit.
INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('home.portfolio', 'Featured products', 'Home', 'featureGrid', true, 'published', '{
  "eyebrow": "Built and operated by ENICE",
  "heading": "The products we run.\\nNot a services menu.",
  "subheading": "Each one began as a problem we hit ourselves, and each one is a platform we operate day to day rather than hand over.",
  "items": [
    {"icon":"CreditCard","kicker":"Fintech infrastructure","title":"PulsePay","description":"A virtual payment platform for modern commerce: instant Naira card issuance, programmable wallets, embedded KYC, and peer-to-peer transfers built for Nigerian institutions.","bullets":"Cards: Naira & USD\\nMarket: Nigeria","url":"/portfolio/pulsepay"},
    {"icon":"BrainCircuit","kicker":"Enterprise AI","title":"PulseAssist","description":"An AI operations platform for banking, fintech, and telecoms, with automated queue handling, live agent handoff, and policy-bound workflow automation.","bullets":"Channels: WhatsApp, web, email, SMS, voice\\nTenancy: Multi-tenant","url":"/portfolio/pulseassist"},
    {"icon":"Banknote","kicker":"Fintech infrastructure","title":"PulsePay Payment Collection","description":"Payment infrastructure for businesses to accept and manage customer payments through a single, developer friendly API, with real time updates and webhook notifications.","bullets":"Launch: Q1 2027\\nIntegration: One API","url":"/portfolio/payment-collection"}
  ]
}'::jsonb, 32)
ON CONFLICT (key) DO NOTHING;

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('home.core', 'The ENICE Core', 'Home', 'featureGrid', true, 'published', '{
  "eyebrow": "What powers our products",
  "heading": "The ENICE Core.",
  "subheading": "Every product we operate runs on a shared infrastructure core, so the software customers use inherits scale, compliance, and reliability from the ground up.",
  "items": [
    {"icon":"Cpu","title":"Unified AI and Automation Pipeline","description":"Centralized LLM orchestration and vector search routing that powers products like PulseAssist across every tenant."},
    {"icon":"Database","title":"High-Velocity Ledger and Payment Core","description":"A fast transaction engine and virtual account infrastructure that anchors PulsePay and the financial products we build next."},
    {"icon":"FileCheck2","title":"Automated Compliance and KYC Layer","description":"Identity verification, fraud detection, and regulatory screening, run in real time and shared across every product."},
    {"icon":"Globe","title":"Global Cloud Grid","description":"Managed database clustering and serverless edge delivery, so the same infrastructure serves every product without each one reinventing it."}
  ]
}'::jsonb, 34)
ON CONFLICT (key) DO NOTHING;

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('home.infrastructure', 'Technology stack', 'Home', 'featureGrid', true, 'published', '{
  "eyebrow": "Technology foundation",
  "heading": "The stack underneath.",
  "subheading": "Every ENICE Group product runs on the same backbone. We chose it for reliability, compliance, and scale, not because it was the easy option.",
  "items": [
    {"kicker":"AWS","title":"Amazon Web Services","description":"Our main cloud backbone. It handles compute, storage, and edge delivery across every ENICE Group platform.","bullets":"Cloud infrastructure and security"},
    {"kicker":"GCP","title":"Google Cloud","description":"Runs PulseAssist''s AI pipeline: LLM orchestration and workflow automation across tenants, with Gemini as the model layer.","bullets":"Core AI engine and computational intelligence"},
    {"kicker":"PG","title":"Supabase","description":"Row-level security, real-time data streams, and managed Postgres for PulsePay''s transaction systems.","bullets":"Database infrastructure and auth"}
  ]
}'::jsonb, 36)
ON CONFLICT (key) DO NOTHING;

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('home.company', 'Company band', 'Home', 'featureGrid', true, 'published', '{
  "eyebrow": "The company",
  "heading": "ENICE Group is a product company.",
  "subheading": "We are the parent company behind a growing set of software platforms. We find real problems in financial services, commerce, and business communication, then build and run the products that solve them.",
  "items": [
    {"title":"We start from the friction","description":"Every product traces back to something that failed in ordinary use: a payment that should have been simple, a support queue nobody answered. We build from the specific problem outward, not from a category we want to be in."},
    {"title":"One core, many products","description":"Ledgers, identity, AI orchestration and compliance are solved once and shared. A new product inherits that foundation on its first day instead of rebuilding it, which is what makes a small team''s output look like a much larger one."},
    {"title":"We operate what we ship","description":"We own the products end to end — engineering, launch, and the day-to-day running of them. Nothing is handed to someone else to keep alive, which keeps the cost of a bad decision with the people who made it."},
    {"title":"Built to still be here","description":"We design for the version of these systems that exists in ten years: versioned APIs, documented internals, and infrastructure choices made for reliability rather than novelty. Regulated markets do not reward clever."}
  ]
}'::jsonb, 38)
ON CONFLICT (key) DO NOTHING;

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('home.founders', 'Founders'' letter', 'Home', 'prose', true, 'published', '{
  "eyebrow": "From the founders",
  "heading": "A letter from the founders",
  "body": "Every good business runs on good infrastructure. That''s the idea behind ENICE Group. We don''t build technology for its own sake. We build products that solve real problems and give people and businesses infrastructure they can depend on for years.\\n\\nThat idea didn''t start in a boardroom. It came from everyday life in Nigeria: calling a company for help and waiting too long, dealing with poor service, hitting friction that shouldn''t exist. It came from financial platforms that failed exactly when we needed them, from declined international cards to simple payments that turned into a headache.\\n\\nWe decided that shouldn''t be normal. ENICE Group exists because African businesses and consumers deserve technology that is reliable, secure, and built to the same standard as anywhere else. Every product we launch is a step toward that, for Africa first, and for the world as we grow."
}'::jsonb, 40)
ON CONFLICT (key) DO NOTHING;

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('home.careers', 'Hiring band', 'Home', 'cta', true, 'published', '{
  "eyebrow": "Join the builders",
  "heading": "Build products that matter.",
  "subheading": "We work with people who care about product quality, solid engineering, and technology that holds up at real scale. If that sounds like you, we want to hear from you.",
  "ctaLabel": "Meet the team",
  "ctaUrl": "/contact",
  "style": "standard"
}'::jsonb, 60)
ON CONFLICT (key) DO NOTHING;

-- The stats strip carried three claims nothing backs — a 99.99% SLA, a < 14ms p50 latency and an
-- encryption standard as a headline metric — plus a product count that was wrong (4 for five).
-- All four were deleted from the page long ago, but this section still served them, so any site
-- reading the CMS published them again. Replaced only while the row still holds those exact seeded
-- values, so an operator who has already curated this band is left alone.
UPDATE site_sections
SET fields = fields || '{
  "items": [
    {"value": "5", "label": "Products in the ecosystem"},
    {"value": "2", "label": "Offices in Nigeria"}
  ]
}'::jsonb,
    updated_at = now()
WHERE key = 'home.statistics'
  AND fields->'items' @> '[{"label":"Infrastructure SLA"}]'::jsonb;

-- The hero headline's hardcoded line breaks were tuned for one viewport and ragged at every other,
-- and the [[highlight]] put two lines of display-size accent colour at the top of the page. Both
-- are still available to an editor; the shipped copy simply no longer uses them. Guarded on the
-- original string, so an edited headline is untouched.
UPDATE site_sections
SET fields = jsonb_set(
      fields,
      '{heading}',
      '"We build the technology behind Africa''s next generation of businesses."'::jsonb
    ),
    updated_at = now()
WHERE key = 'home.hero'
  AND fields->>'heading' = 'We build the technology
[[behind Africa''s next]]
generation of
businesses.';
`,
  },
  {
    id: 13,
    name: "product_page_bands_and_roadmap_made_editable",
    sql: /* sql */ `
-- Migration 11 made each product page's *header* editable and stopped there. Everything below the
-- header stayed hardcoded in React: the capability grids, the facts strips, the sector tiles, the
-- compliance pills, the launch framing on the three unlaunched products, the homepage's platform
-- capabilities band, and the roadmap. Those are the most perishable things on the site — a
-- milestone slips, a channel is added, a mechanism lands — and every one of them needed an engineer
-- and a deploy to change.
--
-- Each band below is now a section, using an existing section type so the admin form and the
-- sanitiser already understand it, and seeded here with exactly the copy the page already renders.
-- Wiring therefore changes nothing visible; the next edit simply no longer needs a deploy. Each
-- component also keeps its built-in copy as a fallback, which is what paints before the CMS answers
-- and what survives an outage.
--
-- ON CONFLICT (key) DO NOTHING throughout, so this is a no-op on re-run and never overwrites an
-- edit an administrator has already made.
--
-- Two conventions are worth stating, because the code parses them back out:
--
--   * Launch-fact strips are \`statistics\` sections, which carry a value and a label and nothing
--     else. Which row carries the accent is a styling decision, not content, so it is not stored:
--     the first row is the status row and the component accents it by position.
--
--   * Roadmap milestones are \`steps\` rows, which carry a title and a description. A milestone needs
--     four more things, so they are written as \`label: value\` lines at the top of the description,
--     with the body after a blank line:
--
--         when: Q4 2026
--         status: in-progress
--         product: PulseAssist
--         tags: AI, B2B, Telecom
--
--         First rollout of support automation …
--
--     Only leading lines matching when/status/product/tags are read as metadata; the first line
--     that does not starts the body. \`status\` accepts completed, in-progress or planned, and
--     anything else — including a missing status — resolves to planned rather than throwing. See
--     \`parseMilestone\` in src/components/site/Roadmap.tsx.

-- ─── Home ────────────────────────────────────────────────────────────────────

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('home.capabilities', 'Platform capabilities', 'Home', 'featureGrid', true, 'published', '{
  "eyebrow": "Platform capabilities",
  "heading": "How the platform is built.",
  "subheading": "Mechanisms in place across every product. Current availability is reported on the status page.",
  "items": [
    {"icon":"Gauge","kicker":"API delivery","title":"Edge","description":"Multi-region, served from the nearest edge"},
    {"icon":"Activity","kicker":"Tenant isolation","title":"Row-level","description":"Enforced in the database, not the application"},
    {"icon":"ShieldCheck","kicker":"Data encryption","title":"TLS + at rest","description":"Managed database and object storage"},
    {"icon":"Zap","kicker":"Card issuance","title":"< 5s","description":"Virtual card provisioning"},
    {"icon":"Lock","kicker":"KYC verification","title":"Real-time","description":"Automated compliance checks"}
  ]
}'::jsonb, 35)
ON CONFLICT (key) DO NOTHING;

-- Nine milestones. \`SECTION_SCHEMAS.steps\` caps its repeater at eight rows, which only bites on a
-- write path: this insert writes the JSON directly, so every milestone survives here.
INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('home.roadmap', 'Strategic roadmap', 'Home', 'steps', true, 'published', '{
  "heading": "Built step by step, for the long run.",
  "subheading": "Our roadmap follows the maturity of the platforms we operate, sequenced so each step builds on the last.",
  "items": [
    {"title":"Shared Ecosystem Framework","description":"when: Q1 2026\\nstatus: completed\\nproduct: ENICE Core\\ntags: Infrastructure, AI, Compliance\\n\\nThe unified AI pipeline, ledger, and compliance backbone that now underpins every ENICE product."},
    {"title":"Extended Pilot with Regional Treasury Partners","description":"when: Q3 2026\\nstatus: completed\\nproduct: PulsePay\\ntags: Fintech, Wallets, KYC\\n\\nProgrammable wallets, instant virtual card issuance, and embedded compliance controls, rolled out to a wider pilot group across West Africa."},
    {"title":"Enterprise B2B Launch","description":"when: Q4 2026\\nstatus: in-progress\\nproduct: PulseAssist\\ntags: AI, B2B, Telecom\\n\\nFirst rollout of support automation to banking, fintech, and telecom partners, with policy-bound agents and live-agent failover."},
    {"title":"Developer API Public Beta","description":"when: Q2 2026\\nstatus: in-progress\\nproduct: PulsePay\\ntags: API, Developer, Fintech\\n\\nThe ENICE Core API opens to verified integration partners, with wallet issuance, ledger, KYC, and Assist endpoints available in a sandbox."},
    {"title":"Multi-Currency Expansion","description":"when: Q3 2026\\nstatus: planned\\nproduct: PulsePay\\ntags: Fintech, Multi-Currency, Treasury\\n\\nMulti-currency wallet rails, programmable spend controls, and embedded treasury operations for the payment platform."},
    {"title":"Payment Collection Launch","description":"when: Q1 2027\\nstatus: planned\\nproduct: PulsePay\\ntags: Fintech, Payments, API\\n\\nPulsePay Payment Collection launches: a unified API for businesses to accept and manage customer payments, with real time status updates and webhook notifications."},
    {"title":"Global Digital Asset Exchange Private Beta","description":"when: Q3 2027\\nstatus: planned\\nproduct: PulseX\\ntags: Crypto, Exchange, Global\\n\\nPulseX opens to institutional and qualified retail participants, with support for major digital asset pairs, custody, and compliance reporting."},
    {"title":"Digital Banking Infrastructure Closed Alpha","description":"when: Q4 2027\\nstatus: planned\\nproduct: ePulse\\ntags: Banking, Alpha\\n\\nePulse begins closed alpha with select institutional partners: digital banking core, account management, and statement APIs."},
    {"title":"Universal Financial Hub","description":"when: 2027\\nstatus: planned\\nproduct: ENICE Core\\ntags: Infrastructure, Global, Liquidity\\n\\nA global virtual-dollar and asset infrastructure layer connecting institutional liquidity across markets through a single API."}
  ]
}'::jsonb, 45)
ON CONFLICT (key) DO NOTHING;

-- ─── PulsePay ────────────────────────────────────────────────────────────────

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('portfolio.pulsepay.stats', 'PulsePay facts strip', 'Portfolio', 'statistics', true, 'published', '{
  "heading": "PulsePay at a glance",
  "items": [
    {"value":"Naira & USD","label":"Card currencies"},
    {"value":"2","label":"Currency rails (NGN + USD)"},
    {"value":"Every account","label":"KYC screening"}
  ]
}'::jsonb, 211)
ON CONFLICT (key) DO NOTHING;

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('portfolio.pulsepay.features', 'PulsePay capabilities', 'Portfolio', 'featureGrid', true, 'published', '{
  "eyebrow": "Platform Capabilities",
  "heading": "Everything a modern payments stack should be.",
  "subheading": "PulsePay covers the full payments stack: issuance, compliance, transfers, and spending controls, in one integrated platform.",
  "items": [
    {"icon":"CreditCard","title":"Instant virtual card issuance","description":"Issue Naira and USD virtual cards in seconds for individuals and teams."},
    {"icon":"ShieldCheck","title":"Built-in KYC verification","description":"Identity verification and compliance checks built directly into the onboarding flow."},
    {"icon":"Users","title":"Peer-to-peer transfers","description":"Move funds between users and fund wallets instantly with no friction."},
    {"icon":"Lock","title":"Built-in KYC & Fraud Protection","description":"Tiered identity verification, real-time transaction screening, and dual-control security protecting every account and transfer."},
    {"icon":"Zap","title":"Value-added services","description":"Bill payments, airtime, utilities, and more built directly into the platform."},
    {"icon":"BarChart3","title":"Fin AI Financial Assistant","description":"Track spending, get smart cashflow insights, and execute transfers or bill payments using natural voice and text commands."}
  ]
}'::jsonb, 212)
ON CONFLICT (key) DO NOTHING;

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('portfolio.pulsepay.compliance', 'PulsePay compliance', 'Portfolio', 'featureGrid', true, 'published', '{
  "eyebrow": "Compliance & Regulation",
  "heading": "Built for regulated markets from the ground up.",
  "subheading": "PulsePay operates within Nigeria''s regulatory framework, with row-level security, KYC screening on every account, and audit logging of privileged actions. ",
  "items": [
    {"title":"Row-Level Security"},
    {"title":"Tenant Isolation"},
    {"title":"Audit Logging"},
    {"title":"KYC Screening"}
  ]
}'::jsonb, 213)
ON CONFLICT (key) DO NOTHING;

-- ─── PulseAssist ─────────────────────────────────────────────────────────────

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('portfolio.pulseassist.stats', 'PulseAssist facts strip', 'Portfolio', 'statistics', true, 'published', '{
  "heading": "PulseAssist at a glance",
  "items": [
    {"value":"WhatsApp · Web · Email · SMS · Voice","label":"Channels"},
    {"value":"Multi-tenant","label":"Architecture"}
  ]
}'::jsonb, 221)
ON CONFLICT (key) DO NOTHING;

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('portfolio.pulseassist.features', 'PulseAssist capabilities', 'Portfolio', 'featureGrid', true, 'published', '{
  "eyebrow": "Platform Capabilities",
  "heading": "Operations that run themselves.",
  "subheading": "PulseAssist covers the full customer operations lifecycle, from first contact to resolution, without needing a human for every interaction.",
  "items": [
    {"icon":"Inbox","title":"Five channels, one inbox","description":"WhatsApp, web chat, email, SMS and voice answered from a single shared inbox, so support is consistent wherever people reach you."},
    {"icon":"MessageSquare","title":"Autonomous support routing","description":"AI-driven triage and routing that resolves common queries without human intervention."},
    {"icon":"ShieldCheck","title":"Policy-bound agents","description":"Conversational agents that operate strictly within configurable organisational policies."},
    {"icon":"Zap","title":"Real-time live-agent handoff","description":"Escalation to a human agent mid-conversation, with full context preserved."},
    {"icon":"Globe","title":"API-driven account management","description":"Agents can query and update account state through secure, scoped API integrations."},
    {"icon":"Network","title":"Multi-tenant architecture","description":"Enterprise-grade isolation between clients with dedicated model and routing configs."},
    {"icon":"FileCheck2","title":"Compliance-ready audit trails","description":"Every interaction is logged, timestamped, and exportable for regulatory review."}
  ]
}'::jsonb, 222)
ON CONFLICT (key) DO NOTHING;

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('portfolio.pulseassist.sectors', 'PulseAssist sectors served', 'Portfolio', 'featureGrid', true, 'published', '{
  "eyebrow": "Sectors Served",
  "heading": "Built for businesses that put customer communication first.",
  "items": [
    {"icon":"CreditCard","title":"Fintech"},
    {"icon":"ShoppingBag","title":"E-commerce & Retail"},
    {"icon":"HeartPulse","title":"Healthcare & Wellness"},
    {"icon":"Cloud","title":"Technology & SaaS"}
  ]
}'::jsonb, 223)
ON CONFLICT (key) DO NOTHING;

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('portfolio.pulseassist.compliance', 'PulseAssist compliance', 'Portfolio', 'featureGrid', true, 'published', '{
  "eyebrow": "Enterprise Compliance",
  "heading": "Every interaction is compliant by design.",
  "subheading": "PulseAssist maintains comprehensive audit trails of every agent interaction. Policy configurations are version-controlled, every model decision is logged, and all data is tenant-isolated, meeting the regulatory requirements of banking and telecom in Africa and beyond.",
  "items": [
    {"title":"Tenant Isolation"},
    {"title":"Audit Logs"},
    {"title":"Policy Versioning"},
    {"title":"Row-Level Security"}
  ]
}'::jsonb, 224)
ON CONFLICT (key) DO NOTHING;

-- ─── ePulse ──────────────────────────────────────────────────────────────────

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('portfolio.epulse.facts', 'ePulse launch facts', 'Portfolio', 'statistics', true, 'published', '{
  "heading": "ePulse launch framing",
  "items": [
    {"value":"In Development","label":"Status"},
    {"value":"To Be Announced","label":"Expected Launch"}
  ]
}'::jsonb, 231)
ON CONFLICT (key) DO NOTHING;

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('portfolio.epulse.audience', 'ePulse audience', 'Portfolio', 'featureGrid', true, 'published', '{
  "eyebrow": "Built For",
  "heading": "People who live and work globally.",
  "items": [
    {"icon":"Briefcase","title":"Freelancers","description":"Get paid in USD, GBP, or EUR directly from international clients."},
    {"icon":"Users","title":"Remote Workers","description":"Receive your salary, save in multiple currencies, spend globally."},
    {"icon":"CreditCard","title":"Creators","description":"Monetise your content globally and manage earnings in one place."},
    {"icon":"Globe2","title":"Global Businesses","description":"Pay international suppliers and accept payments from anywhere."}
  ]
}'::jsonb, 232)
ON CONFLICT (key) DO NOTHING;

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('portfolio.epulse.vision', 'ePulse vision', 'Portfolio', 'featureGrid', true, 'published', '{
  "eyebrow": "The Vision",
  "heading": "International finance, made simple.",
  "subheading": "The ePulse platform includes everything you need to live your financial life without borders, from day-to-day spending to long-distance transfers to lifestyle services.",
  "items": [
    {"icon":"Wallet","title":"Multi-currency accounts","description":"Hold and manage balances in the currencies that matter to you: NGN, USD, GBP, EUR and more, from a single account."},
    {"icon":"Building2","title":"Dedicated receiving accounts","description":"Local account details for supported countries, including the US, UK, and Europe. Get paid like a local from anywhere."},
    {"icon":"Send","title":"Fast international transfers","description":"Send money across borders with predictable timing, transparent fees, and clear pricing. No surprises."},
    {"icon":"Globe2","title":"Global payment solutions","description":"Pay and get paid anywhere your work takes you, from client invoices to vendor payments across continents."},
    {"icon":"Gift","title":"Gift card marketplace","description":"Buy and redeem gift cards from trusted global and local brands, all within the ePulse platform."},
    {"icon":"Plane","title":"Lifestyle services","description":"Book hotels, plan travel, and access premium experiences. Good finance should make life easier too."}
  ]
}'::jsonb, 233)
ON CONFLICT (key) DO NOTHING;

-- ─── PulseX ──────────────────────────────────────────────────────────────────

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('portfolio.pulsex.facts', 'PulseX launch facts', 'Portfolio', 'statistics', true, 'published', '{
  "heading": "PulseX launch framing",
  "items": [
    {"value":"Planned Project","label":"Status"},
    {"value":"Q3 2027","label":"Launch"},
    {"value":"Digital Assets","label":"Category"}
  ]
}'::jsonb, 241)
ON CONFLICT (key) DO NOTHING;

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('portfolio.pulsex.highlights', 'PulseX capabilities', 'Portfolio', 'featureGrid', true, 'published', '{
  "eyebrow": "Platform Capabilities",
  "heading": "Digital assets, without the friction.",
  "subheading": "PulseX will let users manage digital assets easily, fully integrated across the broader ENICE Group ecosystem.",
  "items": [
    {"icon":"BarChart3","title":"Multi-asset trading","description":"Trade major digital assets with deep liquidity and institutional-grade execution: Bitcoin, Ethereum, and beyond."},
    {"icon":"Lock","title":"Secure custody","description":"Cold storage, multi-signature protection, and continuous on-chain monitoring for every asset in your portfolio."},
    {"icon":"Layers","title":"Ecosystem-native","description":"Move between PulseX, PulsePay, and ePulse without leaving the ENICE stack: one account, every service."},
    {"icon":"Globe","title":"Built for scale","description":"Global access with compliance and reporting designed for regulated markets from day one, in Africa, Europe, and beyond."},
    {"icon":"Zap","title":"Instant settlement","description":"Near-instant on-chain and off-chain settlement rails so your capital moves as fast as the market does."},
    {"icon":"ShieldCheck","title":"Regulatory-ready","description":"Compliance built in from the ground up: KYC, AML, and transaction monitoring at the core."}
  ]
}'::jsonb, 242)
ON CONFLICT (key) DO NOTHING;

-- ─── PulsePay Payment Collection ─────────────────────────────────────────────

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('portfolio.payment-collection.facts', 'Payment Collection launch facts', 'Portfolio', 'statistics', true, 'published', '{
  "heading": "Payment Collection launch framing",
  "items": [
    {"value":"Planned","label":"Status"},
    {"value":"Q1 2027","label":"Launch"},
    {"value":"Payments","label":"Category"}
  ]
}'::jsonb, 251)
ON CONFLICT (key) DO NOTHING;

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('portfolio.payment-collection.audience', 'Payment Collection audience', 'Portfolio', 'featureGrid', true, 'published', '{
  "eyebrow": "Built For",
  "heading": "From online businesses to growing enterprises.",
  "items": [
    {"icon":"Globe2","title":"Online Businesses","description":"Accept customer payments without stitching together separate providers."},
    {"icon":"Code2","title":"SaaS Platforms","description":"Add payment collection to your product through one integration."},
    {"icon":"ShoppingCart","title":"Marketplaces","description":"Manage payments across many sellers and transactions from one place."},
    {"icon":"TrendingUp","title":"Growing Enterprises","description":"Infrastructure built to scale with transaction volume, not against it."}
  ]
}'::jsonb, 252)
ON CONFLICT (key) DO NOTHING;

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('portfolio.payment-collection.capabilities', 'Payment Collection capabilities', 'Portfolio', 'featureGrid', true, 'published', '{
  "eyebrow": "Key Capabilities",
  "heading": "Payments, made easier to collect and scale.",
  "subheading": "Payment Collection is being built as part of ENICE Group''s broader financial infrastructure, giving businesses the tools to run modern payment experiences.",
  "items": [
    {"icon":"Code2","title":"Unified payment API","description":"Accept payments through a single, developer friendly integration."},
    {"icon":"Zap","title":"Real time status updates","description":"Track transactions and payment status as they happen, not after the fact."},
    {"icon":"Webhook","title":"Webhook notifications","description":"Get notified the moment a payment is received, so your product can react instantly."},
    {"icon":"Store","title":"Merchant management","description":"View and manage merchants and transactions from a single, clear dashboard."},
    {"icon":"Users","title":"Built for platforms","description":"Designed for businesses that collect payments on behalf of others, at any scale."},
    {"icon":"CheckCircle2","title":"Reliable by design","description":"Payment infrastructure built to stay dependable as transaction volume grows."}
  ]
}'::jsonb, 253)
ON CONFLICT (key) DO NOTHING;
`,
  },
  {
    id: 14,
    name: "homepage_and_about_remaining_bands_made_editable",
    sql: /* sql */ `
-- The last content arrays still living in React on the two most-read pages. Migration 13 did this
-- for the product pages and the roadmap; these six bands were what it left behind:
--
--   home.principles     the three "Built around real problems" cards under the product grid
--   home.mechanisms     the mechanisms strip at the foot of the ENICE Core band, its sentence
--                       included — and, with it, the hero's trust-signal list
--   about.build         the "What We Build" paragraphs
--   about.verticals     the six sector tiles beneath them
--   about.leadership    the founding-team cards and the executive-contact note
--   about.closing       the closing statement and its attribution
--
-- Each uses an existing section type, so the admin form and \`sanitizeSectionFields\` already
-- understand every field, and each is seeded with exactly the copy the page already renders.
-- Wiring therefore changes nothing visible; the next edit simply no longer needs a deploy. Every
-- component also keeps its built-in copy as a fallback, which is what paints before the CMS answers
-- and what survives an outage — \`useSectionFields\` treats a degraded bootstrap as "not loaded".
--
-- ON CONFLICT (key) DO NOTHING throughout, so this is a no-op on re-run and never overwrites an
-- edit an administrator has already made.
--
-- Four conventions are worth stating, because the components read them back out:
--
--   * \`home.principles\` and \`about.verticals\` render no heading of their own, and neither does the
--     mechanisms strip. Their \`heading\` is seeded for the admin section list only — a row with no
--     heading is unnavigable there, and \`featureGrid\` requires the field regardless.
--
--   * The hero's trust-signal strip renders the *first three* rows of \`home.mechanisms\`. It was a
--     second hardcoded copy of the same three strings ("Row-level security", "Per-tenant
--     isolation", "Audit logging"), and \`hero\` has neither a repeater nor a spare text field to
--     put them on, so folding them in here is what makes them editable at all. The hero paints a
--     fixed tick against each one: that icon is the strip's design, not content.
--
--   * \`about.build\` interpolates \`{liveProducts}\` with the number of products whose stage is
--     \`available\`, read from the product registry. The figure used to be written by hand, which is
--     how it went stale the day a product shipped, and a seeded literal would go stale the same
--     way. \`**PulsePay**\` and \`**PulseAssist**\` are \`StyledText\`'s bold marker: a text field
--     cannot carry a \`<strong>\`, and should not be able to.
--
--   * \`about.leadership\`'s \`subheading\` is the note *under* the cards, not the lead above them.
--     \`featureGrid\` has one supporting-copy field and the note is the sentence that changes,
--     because it carries the contact address. The anchor stays in code: whichever part of the
--     sentence is the email address is rendered as a mailto link, so an edit can neither break the
--     link nor inject markup. The lead paragraph above the cards is still in React.

-- ─── Home ────────────────────────────────────────────────────────────────────

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('home.principles', 'Build principles', 'Home', 'featureGrid', true, 'published', '{
  "heading": "Build principles",
  "items": [
    {"title":"Built around real problems","description":"We start with problems people and businesses actually face."},
    {"title":"Built to grow","description":"Our products are designed to support users as their needs grow."},
    {"title":"Built in Africa","description":"We understand the realities of African markets and build with those realities in mind."}
  ]
}'::jsonb, 31)
ON CONFLICT (key) DO NOTHING;

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('home.mechanisms', 'Platform mechanisms', 'Home', 'featureGrid', true, 'published', '{
  "heading": "Platform mechanisms",
  "subheading": "Regulated in the Federal Republic of Nigeria. These are mechanisms the platform implements, not certifications we hold.",
  "items": [
    {"icon":"ShieldCheck","title":"Row-level security"},
    {"icon":"Lock","title":"Per-tenant isolation"},
    {"icon":"Check","title":"Audit logging"},
    {"icon":"Wifi","title":"Encrypted in transit and at rest"}
  ]
}'::jsonb, 33)
ON CONFLICT (key) DO NOTHING;

-- ─── About ───────────────────────────────────────────────────────────────────

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('about.build', 'What We Build', 'About', 'prose', true, 'published', '{
  "heading": "What We Build",
  "body": "We find a real gap, design a product around what it takes to close it, build it to a high standard, launch it, and then operate it with the same discipline we used to build it. We don''t hand products off. We own the full lifecycle.\\n\\nWe work across areas where technical complexity meets real-world consequence: financial infrastructure and digital banking, AI-powered enterprise communication and automation, developer tools and API infrastructure, digital commerce systems, cloud infrastructure, and longer-horizon research.\\n\\nOur {liveProducts} current products are the foundation of this. **PulsePay** is our financial infrastructure platform, a Naira-native payment processing and digital payment system built for Nigerian businesses, from high-frequency transactions to compliance. **PulseAssist** is our enterprise AI platform, a communication and automation layer that helps enterprise teams cut down on procedural overhead.\\n\\nThese are the first two products in a lineup we plan to grow the same way: deliberately, and to a high standard."
}'::jsonb, 152)
ON CONFLICT (key) DO NOTHING;

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('about.verticals', 'Sectors we build in', 'About', 'featureGrid', true, 'published', '{
  "heading": "Sectors we build in",
  "items": [
    {"title":"Financial Infrastructure","description":"Core transaction rails, digital banking architecture, and payment processing systems."},
    {"title":"Enterprise AI","description":"Automated communication and process automation for enterprise teams."},
    {"title":"Developer Infrastructure","description":"APIs, SDKs, and tooling that give builders a reliable foundation to scale on."},
    {"title":"Digital Commerce","description":"Commerce platforms built for high transaction volume and institutional standards."},
    {"title":"Cloud Infrastructure","description":"Region-aware deployment systems with security and compliance built into the architecture."},
    {"title":"Future Technology","description":"Long-horizon research programmes exploring what comes after our current products."}
  ]
}'::jsonb, 153)
ON CONFLICT (key) DO NOTHING;

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('about.leadership', 'The Founding Team', 'About', 'featureGrid', true, 'published', '{
  "heading": "The Founding Team",
  "subheading": "Our founding team prefers to let the work speak. Executive contact is available through corporate@enicehq.com for qualified enterprise and partnership inquiries.",
  "items": [
    {"kicker":"CEO","title":"Founder & Chief Executive Officer","description":"Corporate strategy, venture direction, and ecosystem growth."},
    {"kicker":"CTO","title":"Chief Technology Officer","description":"Platform architecture, engineering standards, and infrastructure design."},
    {"kicker":"COO","title":"Chief Operations Officer","description":"Product delivery, partner operations, and compliance execution."}
  ]
}'::jsonb, 154)
ON CONFLICT (key) DO NOTHING;

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('about.closing', 'Closing statement', 'About', 'prose', true, 'published', '{
  "heading": "— The Founders, ENICE Group",
  "body": "\\"The infrastructure a society depends on is the most durable thing it can build. That''s what we''re here to build.\\""
}'::jsonb, 172)
ON CONFLICT (key) DO NOTHING;
`,
  },
  {
    id: 15,
    name: "stored_header_and_footer_follow_the_new_information_architecture",
    sql: /* sql */ `
-- The header and footer are now read from the CMS instead of from hardcoded arrays in React, and
-- \`defaultSettings()\` was rewritten to the site's real information architecture at the same time:
-- a grouped header (Products with five children · Company · Resources with five children, CTA
-- "Contact") and four footer columns (Products · Developers · Company · Legal).
--
-- A database with no stored 'header' or 'footer' row needs nothing at all — \`getSettings()\` merges
-- stored values over \`defaultSettings()\`, so a fresh install already serves the new IA. This
-- migration exists solely for databases seeded or saved *before* that rewrite, which hold a
-- settings document that would otherwise keep overriding the new defaults and leave the live site
-- on the old four-link header and three-column footer.
--
-- Both statements are guarded on the *previous defaults* being still intact — the retired
-- \`nav-home\` item with a list of exactly four, and the retired \`Updates\` column with exactly three
-- — so an operator who has added, removed or reordered anything is left completely alone. The
-- guards also make this idempotent: once applied, neither marker is present, so a re-run matches
-- nothing.
--
-- \`value ||\` merges rather than replaces, so the header's \`showCta\` / \`sticky\` toggles and the
-- footer's tagline, copyright and \`showSocials\` survive untouched. \`site_settings\` stores one
-- JSONB document per key in \`value\` (the section tables use \`fields\`; this table does not).
--
-- The JSON below is field-for-field identical to \`defaultSettings()\` in
-- api-src/lib/repo/website.ts — same ids, labels, urls, order and children. A migrated database
-- that disagreed with a fresh install is precisely the bug this migration exists to prevent, so
-- the two must be edited together.
UPDATE site_settings
SET value = value || '{
  "items": [
    {"id":"nav-products","label":"Products","url":"/portfolio","visible":true,"children":[
      {"id":"nav-pulsepay","label":"PulsePay","url":"/portfolio/pulsepay","visible":true},
      {"id":"nav-pulseassist","label":"PulseAssist","url":"/portfolio/pulseassist","visible":true},
      {"id":"nav-pulseassist-email","label":"PulseAssist Email","url":"/portfolio/pulseassist-email","visible":true},
      {"id":"nav-collection","label":"Payment Collection","url":"/portfolio/payment-collection","visible":true},
      {"id":"nav-epulse","label":"ePulse","url":"/portfolio/epulse","visible":true},
      {"id":"nav-pulsex","label":"PulseX","url":"/portfolio/pulsex","visible":true}
    ]},
    {"id":"nav-company","label":"Company","url":"/about","visible":true},
    {"id":"nav-resources","label":"Resources","url":"#","visible":true,"children":[
      {"id":"nav-docs","label":"Documentation","url":"/docs","visible":true},
      {"id":"nav-roadmap","label":"Roadmap","url":"/roadmap","visible":true},
      {"id":"nav-blog","label":"Blog","url":"/blog/","visible":true},
      {"id":"nav-news","label":"News & Changelog","url":"/news/","visible":true},
      {"id":"nav-status","label":"System Status","url":"/status","visible":true}
    ]}
  ],
  "ctaLabel": "Contact",
  "ctaUrl": "/contact"
}'::jsonb,
    updated_at = now()
WHERE key = 'header'
  AND jsonb_typeof(value->'items') = 'array'
  AND jsonb_array_length(value->'items') = 4
  AND value->'items' @> '[{"id":"nav-home"}]'::jsonb;

UPDATE site_settings
SET value = value || '{
  "columns": [
    {"id":"col-products","heading":"Products","links":[
      {"id":"f-pulsepay","label":"PulsePay","url":"/portfolio/pulsepay","visible":true},
      {"id":"f-pulseassist","label":"PulseAssist","url":"/portfolio/pulseassist","visible":true},
      {"id":"f-pulseassist-email","label":"PulseAssist Email","url":"/portfolio/pulseassist-email","visible":true},
      {"id":"f-collection","label":"Payment Collection","url":"/portfolio/payment-collection","visible":true},
      {"id":"f-epulse","label":"ePulse","url":"/portfolio/epulse","visible":true},
      {"id":"f-pulsex","label":"PulseX","url":"/portfolio/pulsex","visible":true},
      {"id":"f-all-products","label":"All products","url":"/portfolio","visible":true}
    ]},
    {"id":"col-developers","heading":"Developers","links":[
      {"id":"f-docs","label":"API documentation","url":"/docs","visible":true},
      {"id":"f-roadmap","label":"Product roadmap","url":"/roadmap","visible":true},
      {"id":"f-status","label":"System status","url":"/status","visible":true}
    ]},
    {"id":"col-company","heading":"Company","links":[
      {"id":"f-about","label":"About ENICE Group","url":"/about","visible":true},
      {"id":"f-contact","label":"Contact","url":"/contact","visible":true},
      {"id":"f-blog","label":"Blog","url":"/blog/","visible":true},
      {"id":"f-news","label":"News & changelog","url":"/news/","visible":true},
      {"id":"f-announcements","label":"Announcements","url":"/announcements/","visible":true}
    ]},
    {"id":"col-legal","heading":"Legal","links":[
      {"id":"f-privacy","label":"Privacy policy","url":"/privacy","visible":true},
      {"id":"f-terms","label":"Terms of service","url":"/terms","visible":true},
      {"id":"f-compliance","label":"Regulatory compliance","url":"/compliance","visible":true}
    ]}
  ]
}'::jsonb,
    updated_at = now()
WHERE key = 'footer'
  AND jsonb_typeof(value->'columns') = 'array'
  AND jsonb_array_length(value->'columns') = 3
  AND value->'columns' @> '[{"heading":"Updates"}]'::jsonb;
`,
  },
  {
    id: 16,
    name: "pulseassist_email_product_page",
    sql: /* sql */ `
-- PulseAssist Email is a shipping ENICE product that had no page on the company's own website,
-- while this site's own transactional mail -- contact replies, early-access confirmations -- has
-- been sent through it since #31. A product ENICE runs, sells and depends on, missing from its own
-- portfolio, is an omission rather than a decision.
--
-- It is framed as a PulseAssist product, the same way Payment Collection is a PulsePay product:
-- the product's own page presents it as part of the PulseAssist platform. The copy below is
-- condensed from that page (getpulseassist.com/email) and is identical to the in-code fallback in
-- DEFAULT_SECTIONS, verified string-for-string whenever either side is edited.
--
-- ON CONFLICT DO NOTHING throughout: safe to re-run, and it never overwrites an edit.

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('portfolio.pulseassist-email', 'PulseAssist Email page', 'Portfolio', 'hero', true, 'published', '{
  "eyebrow": "PulseAssist Email",
  "heading": "Professional email, on your own domain.",
  "subheading": "Send and receive email from the domain your customers already know. Mailboxes, templates, campaigns and automations in one console, with a REST API, signed webhooks and delivery analytics when you would rather run it from your own systems."
}'::jsonb, 225)
ON CONFLICT (key) DO NOTHING;

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('portfolio.pulseassist-email.facts', 'PulseAssist Email facts strip', 'Portfolio', 'statistics', true, 'published', '{
  "heading": "PulseAssist Email at a glance",
  "items": [
    {
      "value": "Your domain",
      "label": "Verified in live DNS"
    },
    {
      "value": "Send + receive",
      "label": "Inbound routing included"
    },
    {
      "value": "REST API",
      "label": "Scoped, rotatable keys"
    },
    {
      "value": "Webhooks",
      "label": "Signed delivery events"
    }
  ]
}'::jsonb, 226)
ON CONFLICT (key) DO NOTHING;

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('portfolio.pulseassist-email.capabilities', 'PulseAssist Email capabilities', 'Portfolio', 'featureGrid', true, 'published', '{
  "eyebrow": "What you get",
  "heading": "Everything the product actually does.",
  "subheading": "This is the implementation rather than a roadmap. If something is missing from the list, it is because it has not been built yet.",
  "items": [
    {
      "icon": "Globe2",
      "title": "Your own sending domain",
      "description": "Mail goes out from your domain, not ours. The DKIM, SPF and MAIL FROM records are generated for you, then checked against public DNS — a domain is only marked connected once those records genuinely resolve."
    },
    {
      "icon": "Send",
      "title": "Transactional and bulk sending",
      "description": "A single message and a campaign run through the same pipeline, each with its own delivery status. Sends are recorded with the idempotency key you supplied, so a retried request cannot become a duplicate email."
    },
    {
      "icon": "Inbox",
      "title": "Inbound email and routing",
      "description": "Receive mail on your own domain and route it by recipient, sender or subject — to a mailbox, a team, or your own webhook. Inbound is part of the product rather than a forwarding workaround."
    },
    {
      "icon": "AtSign",
      "title": "Mailboxes and sending addresses",
      "description": "Mailboxes that receive and addresses that send, each tied to a verified domain. An address is claimed once across the platform, so two workspaces cannot share an identity."
    },
    {
      "icon": "Layers",
      "title": "Templates with version history",
      "description": "Write a template once and use it from the console or the API. Versions are append-only, so a campaign keeps sending the wording it was reviewed with even after the template moves on."
    },
    {
      "icon": "Sparkles",
      "title": "Automations and sequences",
      "description": "Multi-step sequences with delays between steps. Consent is re-checked when each step sends rather than when someone was enrolled, so an unsubscribe takes effect mid-sequence."
    },
    {
      "icon": "BarChart3",
      "title": "Delivery analytics",
      "description": "Delivered, bounced and complained totals with the rates behind them, measured against what the provider accepted rather than what was attempted. Rates are withheld until the sample is large enough to mean anything."
    },
    {
      "icon": "ShieldCheck",
      "title": "Suppression and deliverability protection",
      "description": "Hard bounces and complaints are suppressed automatically and permanently, and a suppressed address is refused before it costs another bounce. The list is yours to inspect, search and export."
    },
    {
      "icon": "KeyRound",
      "title": "REST API with scoped keys",
      "description": "A documented API for sending, addresses, suppressions, analytics and events. Keys carry scopes — a key that reads analytics cannot send mail — and any key can be rotated or revoked without downtime."
    },
    {
      "icon": "Webhook",
      "title": "Signed delivery webhooks",
      "description": "Register endpoints and receive delivery, bounce and complaint events as they happen, signed and deduplicated. Failed deliveries are retried and visible, so a broken endpoint does not fail quietly."
    },
    {
      "icon": "BrainCircuit",
      "title": "AI drafting and classification",
      "description": "Draft, rewrite, summarise and classify mail using the same AI that answers support in PulseAssist. It draws on its own credit pool, so ordinary sending never consumes it."
    },
    {
      "icon": "Code2",
      "title": "Usage you can see coming",
      "description": "Live usage against your plan''s allowances — sent this month, addresses, domains, endpoints — read from your entitlements rather than estimated, so a limit is visible while there is still time to act."
    }
  ]
}'::jsonb, 227)
ON CONFLICT (key) DO NOTHING;

INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('portfolio.pulseassist-email.setup', 'PulseAssist Email setup steps', 'Portfolio', 'steps', true, 'published', '{
  "heading": "Four steps, and the hard one is checked for you.",
  "subheading": "DNS is where email setup usually goes wrong, so the console names the records that are still outstanding and the ones that are published but wrong — the ones that never fix themselves while you wait.",
  "items": [
    {
      "title": "Add your domain",
      "description": "Enter the domain you want to send from. It is registered with the sending provider and the exact records it needs are generated for you."
    },
    {
      "title": "Publish the records",
      "description": "Add the DKIM, SPF and MAIL FROM records at your DNS provider. Each is shown with its host and value, and the console tells you which are still outstanding."
    },
    {
      "title": "Verification against real DNS",
      "description": "The records are looked up in public DNS, not just requested from the provider. A record that is published but wrong — a stale value, a proxied CNAME, a second SPF line — is reported as exactly that."
    },
    {
      "title": "Send, receive and watch it",
      "description": "Once the records agree, sending is live. Add mailboxes and routing rules for inbound, then follow delivery, bounces and complaints from the first message onward."
    }
  ]
}'::jsonb, 228)
ON CONFLICT (key) DO NOTHING;

-- Register the route as a system page so its SEO is manageable like every other built-in route.
INSERT INTO cms_pages (id, path, title, summary, status, sections, seo, system_route, published_at)
SELECT md5(random()::text || clock_timestamp()::text)::uuid, '/portfolio/pulseassist-email',
       'PulseAssist Email', 'Transactional and marketing email on a verified domain.',
       'published', '[]'::jsonb, '{}'::jsonb, true, now()
ON CONFLICT (path) DO NOTHING;

-- Add the product to the header's Products menu and the footer's Products column, but only where
-- they still hold the shipped structure and do not already list it -- so a navigation an operator
-- has customised is left alone, and a database that arrived via migration 15 (whose payload already
-- includes the link) is a no-op here.
UPDATE site_settings
SET value = jsonb_set(value, '{items}', (
      SELECT jsonb_agg(
               CASE WHEN item->>'id' = 'nav-products'
                 THEN jsonb_set(item, '{children}',
                        COALESCE(item->'children', '[]'::jsonb)
                        || '[{"id":"nav-pulseassist-email","label":"PulseAssist Email","url":"/portfolio/pulseassist-email","visible":true}]'::jsonb)
                 ELSE item END
               ORDER BY ord)
      FROM jsonb_array_elements(value->'items') WITH ORDINALITY AS t(item, ord)
    )),
    updated_at = now()
WHERE key = 'header'
  AND value->'items' @> '[{"id":"nav-products"}]'::jsonb
  AND position('nav-pulseassist-email' in value::text) = 0;

UPDATE site_settings
SET value = jsonb_set(value, '{items}', (
      SELECT jsonb_agg(
               CASE WHEN jsonb_typeof(item->'children') = 'array'
                     AND item->'children' @> '[{"url":"/portfolio/pulsepay"}]'::jsonb
                    THEN jsonb_set(item, '{children}', (item->'children') ||
                           '[{"id":"nav-pride","label":"PRIDE","url":"/portfolio/pride","visible":true}]'::jsonb)
                    ELSE item END
               ORDER BY ord)
      FROM jsonb_array_elements(value->'items') WITH ORDINALITY AS t(item, ord)
    )),
    updated_at = now()
WHERE key = 'header'
  AND jsonb_typeof(value->'items') = 'array'
  AND NOT (value->'items' @> '[{"children":[{"url":"/portfolio/pride"}]}]'::jsonb);

UPDATE site_settings
SET value = jsonb_set(value, '{columns}', (
      SELECT jsonb_agg(
               CASE WHEN col->>'id' = 'col-products'
                 THEN jsonb_set(col, '{links}',
                        COALESCE(col->'links', '[]'::jsonb)
                        || '[{"id":"f-pulseassist-email","label":"PulseAssist Email","url":"/portfolio/pulseassist-email","visible":true}]'::jsonb)
                 ELSE col END
               ORDER BY ord)
      FROM jsonb_array_elements(value->'columns') WITH ORDINALITY AS t(col, ord)
    )),
    updated_at = now()
WHERE key = 'footer'
  AND value->'columns' @> '[{"id":"col-products"}]'::jsonb
  AND position('f-pulseassist-email' in value::text) = 0;

-- The ecosystem is six products now. Corrected only where the strip still reads the seeded five,
-- so an edited band is untouched. The code derives this figure from the product registry; the
-- section only has to agree with it.
UPDATE site_sections
SET fields = jsonb_set(fields, '{items}', '[
    {"value": "6", "label": "Products in the ecosystem"},
    {"value": "2", "label": "Offices in Nigeria"}
  ]'::jsonb),
    updated_at = now()
WHERE key = 'home.statistics'
  AND fields->'items' @> '[{"value":"5","label":"Products in the ecosystem"}]'::jsonb;
`,
  },
  {
    id: 17,
    name: "rename_payment_collection_to_devapay",
    sql: /* sql */ `
-- PulsePay Payment Collection is now DevaPay: its own brand rather than a PulsePay sub-product.
-- The route moved from /portfolio/payment-collection to /portfolio/devapay (with a 308 redirect in
-- vercel.json so the old address keeps working), so the section keys, the page record and every
-- stored label and URL have to follow. Without this an existing database would keep serving the
-- old name from the CMS over the new code.
--
-- Section keys are renamed rather than re-inserted, so any copy an operator has already edited
-- moves across with them. Guarded on the old key still existing, which also makes it idempotent.

UPDATE site_sections SET key = 'portfolio.devapay',
       label = 'DevaPay page', updated_at = now()
WHERE key = 'portfolio.payment-collection'
  AND NOT EXISTS (SELECT 1 FROM site_sections WHERE key = 'portfolio.devapay');

UPDATE site_sections SET key = 'portfolio.devapay.facts',
       label = 'DevaPay launch facts', updated_at = now()
WHERE key = 'portfolio.payment-collection.facts'
  AND NOT EXISTS (SELECT 1 FROM site_sections WHERE key = 'portfolio.devapay.facts');

UPDATE site_sections SET key = 'portfolio.devapay.audience',
       label = 'DevaPay audience', updated_at = now()
WHERE key = 'portfolio.payment-collection.audience'
  AND NOT EXISTS (SELECT 1 FROM site_sections WHERE key = 'portfolio.devapay.audience');

UPDATE site_sections SET key = 'portfolio.devapay.capabilities',
       label = 'DevaPay capabilities', updated_at = now()
WHERE key = 'portfolio.payment-collection.capabilities'
  AND NOT EXISTS (SELECT 1 FROM site_sections WHERE key = 'portfolio.devapay.capabilities');

-- The product name inside the seeded copy, wherever it was stored as the old brand.
UPDATE site_sections
SET fields = replace(replace(fields::text, 'PulsePay Payment Collection', 'DevaPay'), 'Payment Collection', 'DevaPay')::jsonb,
    updated_at = now()
WHERE fields::text LIKE '%Payment Collection%';

-- The managed page record and its address.
UPDATE cms_pages
SET path = '/portfolio/devapay', title = 'DevaPay',
    summary = 'Payment infrastructure for businesses, on one developer-friendly API.',
    updated_at = now()
WHERE path = '/portfolio/payment-collection'
  AND NOT EXISTS (SELECT 1 FROM cms_pages WHERE path = '/portfolio/devapay');

-- Navigation and footer: the stored label and URL both carried the old brand.
UPDATE site_settings
SET value = replace(
      replace(
        replace(value::text, '/portfolio/payment-collection', '/portfolio/devapay'),
        'PulsePay Payment Collection', 'DevaPay'),
      'Payment Collection', 'DevaPay')::jsonb,
    updated_at = now()
WHERE key IN ('header', 'footer')
  AND (position('payment-collection' in value::text) > 0
       OR position('Payment Collection' in value::text) > 0);

-- The About page's "What We Build" band interpolated a {liveProducts} count beside a sentence that
-- names PulsePay and PulseAssist. PulsePay is in pilot rather than generally available, so the
-- derived figure no longer matched the products the words name, and a number that contradicts the
-- sentence beside it is worse than no number. Dropped only where the token is still present.
UPDATE site_sections
SET fields = jsonb_set(fields, '{body}',
      to_jsonb(replace(fields->>'body', 'Our {liveProducts} current products', 'Our current products'))),
    updated_at = now()
WHERE key = 'about.build'
  AND position('{liveProducts}' in COALESCE(fields->>'body', '')) > 0;
`,
  },
  {
    id: 18,
    name: "partners_strip_current_providers",
    sql: /* sql */ `
-- The partners strip lists the providers the platform actually runs on: AWS, Google Cloud,
-- Supabase, Vercel, PulseAssist and Railway.
--
-- PulseAssist is in the list because the site genuinely runs on it: transactional email goes out
-- through PulseAssist Email (#31) and the assistant is the PulseAssist widget. It being an ENICE
-- product does not make it less of a dependency.
--
-- Removed: Resend, which PulseAssist Email replaced in #31, and AWS Activate, because a startup
-- credits programme is not infrastructure and listing it beside AWS itself read as two
-- partnerships where there is one. PulseAssist is deliberately not added: it is ENICE's own
-- product, and a company does not belong in its own partners strip.
--
-- This is needed because migrations 3 and 4 seed the retired set, so a database that ran those
-- would keep publishing Resend and AWS Activate over the new defaults. Guarded on one of the
-- retired entries still being present, which leaves a curated list alone and makes a re-run a
-- no-op.
UPDATE site_sections
SET fields = jsonb_set(fields, '{items}', '[
    {"name":"Amazon Web Services","tagline":"Cloud Infrastructure","logo":"/partners/aws.svg","url":"https://aws.amazon.com"},
    {"name":"Google Cloud","tagline":"AI & Compute","logo":"/partners/googlecloud.svg","url":"https://cloud.google.com"},
    {"name":"Supabase","tagline":"Database & Auth","logo":"/partners/supabase.svg","url":"https://supabase.com"},
    {"name":"Vercel","tagline":"Edge Delivery","logo":"/partners/vercel.svg","url":"https://vercel.com"},
    {"name":"PulseAssist","tagline":"Support & Email Infrastructure","logo":"/partners/pulseassist.svg","url":"https://getpulseassist.com"},
    {"name":"Railway","tagline":"Application & Database Hosting","logo":"/partners/railway.svg","url":"https://railway.com"}
  ]'::jsonb),
    updated_at = now()
WHERE key = 'home.partners'
  AND (fields->'items' @> '[{"name":"AWS Activate"}]'::jsonb
       OR fields->'items' @> '[{"name":"Resend"}]'::jsonb
       OR NOT fields->'items' @> '[{"name":"PulseAssist"}]'::jsonb);

-- The homepage's "The stack underneath" band is gone: it restated the partners strip in longer
-- form, so the page named the same providers twice. Its section has no renderer left, and an admin
-- screen that edits copy nothing displays is a trap, so the row goes with the band.
DELETE FROM site_sections WHERE key = 'home.infrastructure';

-- Copy that read as machine-written: a "Built X / Built Y / Built Z" run of headings, two
-- sentence-fragment headlines, and em-dashed asides. Each is corrected only where the original
-- string is still in place, so an edited band is untouched.
UPDATE site_sections
SET fields = jsonb_set(fields, '{heading}', '"Three areas we build in."'::jsonb), updated_at = now()
WHERE key = 'home.products' AND fields->>'heading' LIKE 'Products and platforms.%';

UPDATE site_sections
SET fields = jsonb_set(fields, '{heading}', '"The products we build and run."'::jsonb), updated_at = now()
WHERE key = 'home.portfolio' AND fields->>'heading' LIKE 'The products we run.%';

UPDATE site_sections
SET fields = replace(replace(replace(fields::text,
      '"Built around real problems"', '"Problems before products"'),
      '"Built to grow"', '"Room to grow"'),
      '"Built in Africa"', '"Grounded in African markets"')::jsonb,
    updated_at = now()
WHERE key = 'home.principles' AND fields::text LIKE '%Built around real problems%';

UPDATE site_sections
SET fields = replace(fields::text,
      'We own the products end to end — engineering, launch, and the day-to-day running of them.',
      'We own the products end to end: engineering, launch, and the day-to-day running of them.')::jsonb,
    updated_at = now()
WHERE key = 'home.company' AND position('end to end —' in fields::text) > 0;
`,
  },
  {
    id: 19,
    name: "about_page_acronym_band",
    sql: /* sql */ `
-- The About page now opens, straight after the hero, by saying what the name is built from:
-- Empower, Nurture, Innovate, Create, Elevate. The page never explained its own acronym.
--
-- \`featureGrid\` because every other multi-item About band is one, and its row shape — \`title\` plus
-- \`description\` — is already word plus gloss. \`sanitizeSectionFields\` and the admin form therefore
-- need no changes.
--
-- Two conventions the component reads back out:
--
--   * The initial shown beside each word is derived from the word, not stored. A stored letter could
--     drift from editable text until the page claimed an acronym it no longer formed, and there is no
--     field for it in any case.
--
--   * Every \`description\` is deliberately empty. The five words are the company's own; a sentence
--     written here to pad each letter would be invented meaning dressed as brand copy. The field is
--     seeded so the owner can add one per letter from the Website Manager without a deploy, and the
--     component renders a row's gloss only when it is non-empty.
--
-- ON CONFLICT (key) DO NOTHING, so a re-run is a no-op and an administrator's edits are never
-- overwritten. The component keeps the same five words as its built-in fallback, which is what paints
-- before the CMS answers and what survives an outage.
INSERT INTO site_sections (key, label, group_name, type, visible, status, fields, sort_order)
VALUES ('about.acronym', 'What the name stands for', 'About', 'featureGrid', true, 'published', '{
  "heading": "What the name stands for",
  "items": [
    {"title":"Empower","description":""},
    {"title":"Nurture","description":""},
    {"title":"Innovate","description":""},
    {"title":"Create","description":""},
    {"title":"Elevate","description":""}
  ]
}'::jsonb, 110)
ON CONFLICT (key) DO NOTHING;
`,
  },
  {
    id: 20,
    name: "trim_redundant_home_and_about_copy",
    sql: /* sql */ `
-- An editorial pass to cut repetition, not information. The About page carried five prose bands
-- that circled the same three ideas, and the home page repeated them. Every statement is guarded
-- so an administrator's own edits are left alone, and a re-run is a no-op.

-- "Our Vision" and "Our Ecosystem" were standalone bands that restated "Our Story" (shared
-- infrastructure compounds) and each other (a ten-to-twenty-year global ambition). Vision's
-- distinct point is folded into "Looking Ahead" below; both standalone bands go.
DELETE FROM site_sections WHERE key IN ('about.vision', 'about.ecosystem');

-- "Looking Ahead" absorbs the vision point and drops the overlap. Guarded on the old closing line.
UPDATE site_sections
SET fields = jsonb_set(fields, '{body}', '"The infrastructure African businesses depend on is still largely being built, and that gap is what we''re focused on — over a ten-to-twenty-year horizon most organisations aren''t structured to sustain. We''re building a home-grown technology group that competes globally, not one that follows trends.\\n\\nThis isn''t charity. Demand for institutional-quality infrastructure is large, growing, and underserved, and we intend to supply it — with systems businesses on this continent can run on for the next generation.\\n\\nWhat we build is made for a global market: it scales across regions, meets international compliance standards, and is built to compete with any equivalent platform anywhere. To the businesses and builders who rely on us — we''re committed to technology that matters, to a standard that matters, and to taking the time to do it properly."'::jsonb),
    updated_at = now()
WHERE key = 'about.outlook'
  AND position('best option, period' in COALESCE(fields->>'body', '')) > 0;

-- "Our Principles" was eight cards, a wall of text. Trimmed to five, dropping the three that
-- overlapped others: Institutional Quality, Continuous Innovation, Ownership Mentality.
UPDATE site_sections
SET fields = jsonb_set(fields, '{items}', '[
    {"title":"Long-Term Thinking","description":"We evaluate decisions against decades, not quarters. We want companies that outlast trends and survive economic cycles. We won''t trade long-term integrity for short-term convenience."},
    {"title":"Engineering Excellence","description":"We hold our engineering to the standards of regulated industries. Our codebases are documented, our APIs are versioned and backward-compatible, and our system designs favour resilience over novelty."},
    {"title":"Security by Design","description":"Security isn''t added after a product ships. It''s built in from the start. Zero-trust architecture, per-tenant data isolation, end-to-end encryption, and continuous threat modelling are standard across every product we run. We treat our partners'' data as our responsibility."},
    {"title":"Customer Obsession","description":"We measure ourselves by outcomes for the people we serve, not feature counts. Every product decision traces back to a real constraint facing a specific type of business, and our job is to remove it."},
    {"title":"Responsible AI","description":"AI can help or cause real harm. Our AI systems ship with clear guardrails, full auditability, and ongoing human oversight. We don''t release a capability until we''re confident in its reliability and we can explain how it works."}
  ]'::jsonb),
    updated_at = now()
WHERE key = 'about.values'
  AND jsonb_array_length(fields->'items') > 5;

-- The founders' letter dropped from three paragraphs to two.
UPDATE site_sections
SET fields = jsonb_set(fields, '{body}', '"Every good business runs on good infrastructure — that''s the idea behind ENICE Group. We don''t build technology for its own sake; we build products that solve real problems and give businesses something they can depend on for years.\\n\\nThe idea came from everyday life in Nigeria: support queues nobody answered, payments that failed exactly when they mattered, cards declined for no reason. We decided that shouldn''t be normal. African businesses and consumers deserve technology built to the same standard as anywhere else — for Africa first, and the world as we grow."'::jsonb),
    updated_at = now()
WHERE key = 'home.founders'
  AND position('didn''t start in a boardroom' in COALESCE(fields->>'body', '')) > 0;

-- The "2 Offices in Nigeria" figure implied a physical office the company does not have yet. Only
-- the (real) product count remains in the hero stats strip.
UPDATE site_sections
SET fields = jsonb_set(fields, '{items}', '[{"value":"6","label":"Products in the ecosystem"}]'::jsonb),
    updated_at = now()
WHERE key = 'home.statistics'
  AND fields->'items' @> '[{"label":"Offices in Nigeria"}]'::jsonb;

-- PulseAssist page: it described only the AI support platform, so the "Compliance-ready audit
-- trails" capability card is replaced with the PulseAssist Email platform. The audit-trail claim
-- was also only partly true — logging exists, but "comprehensive audit trails of every agent
-- interaction / every model decision is logged" overstated it — so the compliance band is reworded
-- to the mechanisms actually in place (tenant isolation, row-level security, policy versioning) and
-- the "Audit Logs" pill is dropped. Migration 13 seeded the original strings, so these correct any
-- database that ran it; guarded on the old text so an edited band is left alone.
UPDATE site_sections
SET fields = jsonb_set(
      fields,
      '{items}',
      ((fields->'items') - 6) || '[{"icon":"Mail","title":"Email on your own domain","description":"PulseAssist Email sends transactional and marketing email from your own verified domain, with deliverability and sending reputation managed for you."}]'::jsonb
    ),
    updated_at = now()
WHERE key = 'portfolio.pulseassist.features'
  AND fields->'items' @> '[{"title":"Compliance-ready audit trails"}]'::jsonb;

UPDATE site_sections
SET fields = jsonb_set(
      jsonb_set(fields, '{subheading}', '"Policy configurations are version-controlled and every conversation runs with per-tenant data isolation and row-level security, built to meet the regulatory requirements of banking and telecom in Africa and beyond."'::jsonb),
      '{items}',
      '[{"title":"Tenant Isolation"},{"title":"Policy Versioning"},{"title":"Row-Level Security"}]'::jsonb
    ),
    updated_at = now()
WHERE key = 'portfolio.pulseassist.compliance'
  AND position('comprehensive audit trails' in COALESCE(fields->>'subheading', '')) > 0;
`,
  },
  {
    id: 21,
    name: "enice_acronym_updated",
    sql: /* sql */ `
-- The ENICE acronym now reads "Enabling Next-Generation Innovations in Customer Experience",
-- replacing the earlier Empower / Nurture / Innovate / Create / Elevate that migration 19 seeded.
-- The five list words carry the initials E, N, I, C, E; the connective "in" lives only in the
-- subheading, which the page shows as a lead above the list. Guarded on the old first word, so an
-- administrator's own edit is left alone and a re-run is a no-op.
UPDATE site_sections
SET fields = jsonb_set(
      jsonb_set(fields, '{subheading}', '"Enabling Next-Generation Innovations in Customer Experience."'::jsonb),
      '{items}',
      '[
        {"title":"Enabling","description":""},
        {"title":"Next-Generation","description":""},
        {"title":"Innovations","description":""},
        {"title":"Customer","description":""},
        {"title":"Experience","description":""}
      ]'::jsonb
    ),
    updated_at = now()
WHERE key = 'about.acronym'
  AND fields->'items' @> '[{"title":"Empower"}]'::jsonb;
`,
  },
  {
    id: 22,
    name: "drop_epulse_rename_pulsex_to_pride_devapay_2028",
    sql: /* sql */ `
-- Three product changes, applied to existing databases so the CMS cannot serve the old state over
-- the new code (the same reason migration 17 exists for the DevaPay rename):
--
--   * ePulse is discontinued. Its page, sections, roadmap entry and nav/footer links are removed,
--     and /portfolio/epulse redirects to /portfolio in vercel.json.
--   * PulseX is now PRIDE, at /portfolio/pride (with a 308 from /portfolio/pulsex).
--   * DevaPay's launch moves from Q1 2027 to 2028.
--
-- Also clears the homepage "Products in the ecosystem" figure, which the site no longer shows.
--
-- Every statement is guarded on the old state still being present, so a re-run is a no-op and
-- an administrator's own later edit is left alone.

-- ePulse: page sections and the managed page record.
DELETE FROM site_sections WHERE key = 'portfolio.epulse' OR key LIKE 'portfolio.epulse.%';
DELETE FROM cms_pages WHERE path = '/portfolio/epulse';

-- PulseX -> PRIDE: section keys are renamed rather than re-inserted, so edited copy moves across.
UPDATE site_sections SET key = 'portfolio.pride', label = 'PRIDE page', updated_at = now()
WHERE key = 'portfolio.pulsex'
  AND NOT EXISTS (SELECT 1 FROM site_sections WHERE key = 'portfolio.pride');
UPDATE site_sections SET key = 'portfolio.pride.facts', label = 'PRIDE launch facts', updated_at = now()
WHERE key = 'portfolio.pulsex.facts'
  AND NOT EXISTS (SELECT 1 FROM site_sections WHERE key = 'portfolio.pride.facts');
UPDATE site_sections SET key = 'portfolio.pride.highlights', label = 'PRIDE highlights', updated_at = now()
WHERE key = 'portfolio.pulsex.highlights'
  AND NOT EXISTS (SELECT 1 FROM site_sections WHERE key = 'portfolio.pride.highlights');

UPDATE cms_pages SET path = '/portfolio/pride', title = 'PRIDE', updated_at = now()
WHERE path = '/portfolio/pulsex'
  AND NOT EXISTS (SELECT 1 FROM cms_pages WHERE path = '/portfolio/pride');

-- Copy that names the products. ePulse's sentence fragments go first so the PulseX replacement
-- does not leave "PRIDE, PulsePay, and ePulse" behind.
UPDATE site_sections
SET fields = replace(replace(replace(replace(fields::text,
      'PulseX, PulsePay, and ePulse', 'PRIDE and PulsePay'),
      'deeply integrated with PulsePay and ePulse', 'built into the same ecosystem as PulsePay'),
      'and ePulse and PulseX extend the ecosystem into digital banking and digital assets',
      'DevaPay covers payment collection, and PRIDE extends the ecosystem into digital assets'),
      'PulseX', 'PRIDE')::jsonb,
    updated_at = now()
WHERE position('PulseX' in fields::text) > 0 OR position('ePulse' in fields::text) > 0;

-- Roadmap: drop the ePulse milestone, move DevaPay to 2028.
UPDATE site_sections
SET fields = jsonb_set(fields, '{items}', (
      SELECT COALESCE(jsonb_agg(
               CASE WHEN item->>'title' = 'DevaPay Launch'
                    THEN jsonb_set(item, '{description}',
                           to_jsonb(replace(item->>'description', 'when: Q1 2027', 'when: 2028')))
                    ELSE item END
               ORDER BY (item->>'title' = 'DevaPay Launch'), ord), '[]'::jsonb)
      FROM jsonb_array_elements(fields->'items') WITH ORDINALITY AS t(item, ord)
      WHERE position('product: ePulse' in COALESCE(item->>'description', '')) = 0
    )),
    updated_at = now()
WHERE fields->'items' @> '[{"title":"DevaPay Launch"}]'::jsonb
  AND (position('product: ePulse' in fields::text) > 0 OR position('when: Q1 2027' in fields::text) > 0);

-- DevaPay's other launch figures: the facts strip and the homepage product tile.
-- In these two sections "Q1 2027" only ever appears as DevaPay's launch, so the value itself is
-- replaced rather than a serialised object (whose key order is Postgres's choice, not ours).
-- The homepage product tiles live under 'home.portfolio'.
UPDATE site_sections
SET fields = replace(fields::text, 'Q1 2027', '2028')::jsonb,
    updated_at = now()
WHERE key IN ('portfolio.devapay.facts', 'home.portfolio')
  AND position('Q1 2027' in fields::text) > 0;

-- Homepage statistics: the product count is no longer shown.
UPDATE site_sections
SET fields = jsonb_set(fields, '{items}', '[]'::jsonb), updated_at = now()
WHERE key = 'home.statistics'
  AND fields->'items' @> '[{"label":"Products in the ecosystem"}]'::jsonb;

-- Header: drop ePulse from every menu's children, then rename PulseX. Structured rather than a
-- text replace, because removing an object from a jsonb array by string surgery depends on the
-- key order Postgres chose when it stored it.
UPDATE site_settings
SET value = jsonb_set(value, '{items}', (
      SELECT COALESCE(jsonb_agg(
               CASE WHEN jsonb_typeof(item->'children') = 'array'
                    THEN jsonb_set(item, '{children}', (
                           SELECT COALESCE(jsonb_agg(child ORDER BY cord), '[]'::jsonb)
                           FROM jsonb_array_elements(item->'children') WITH ORDINALITY AS c(child, cord)
                           WHERE child->>'url' IS DISTINCT FROM '/portfolio/epulse'))
                    ELSE item END
               ORDER BY ord), '[]'::jsonb)
      FROM jsonb_array_elements(value->'items') WITH ORDINALITY AS t(item, ord)
      WHERE item->>'url' IS DISTINCT FROM '/portfolio/epulse'
    )),
    updated_at = now()
WHERE key = 'header'
  AND jsonb_typeof(value->'items') = 'array'
  AND position('/portfolio/epulse' in value::text) > 0;

-- Footer: the same, one level down in each column's links.
UPDATE site_settings
SET value = jsonb_set(value, '{items}', (
      SELECT jsonb_agg(
               CASE WHEN jsonb_typeof(item->'children') = 'array'
                     AND item->'children' @> '[{"url":"/portfolio/pulsepay"}]'::jsonb
                    THEN jsonb_set(item, '{children}', (item->'children') ||
                           '[{"id":"nav-pride","label":"PRIDE","url":"/portfolio/pride","visible":true}]'::jsonb)
                    ELSE item END
               ORDER BY ord)
      FROM jsonb_array_elements(value->'items') WITH ORDINALITY AS t(item, ord)
    )),
    updated_at = now()
WHERE key = 'header'
  AND jsonb_typeof(value->'items') = 'array'
  AND NOT (value->'items' @> '[{"children":[{"url":"/portfolio/pride"}]}]'::jsonb);

UPDATE site_settings
SET value = jsonb_set(value, '{columns}', (
      SELECT COALESCE(jsonb_agg(
               CASE WHEN jsonb_typeof(col->'links') = 'array'
                    THEN jsonb_set(col, '{links}', (
                           SELECT COALESCE(jsonb_agg(link ORDER BY lord), '[]'::jsonb)
                           FROM jsonb_array_elements(col->'links') WITH ORDINALITY AS l(link, lord)
                           WHERE link->>'url' IS DISTINCT FROM '/portfolio/epulse'))
                    ELSE col END
               ORDER BY ord), '[]'::jsonb)
      FROM jsonb_array_elements(value->'columns') WITH ORDINALITY AS t(col, ord)
    )),
    updated_at = now()
WHERE key = 'footer'
  AND jsonb_typeof(value->'columns') = 'array'
  AND position('/portfolio/epulse' in value::text) > 0;

-- Both: PulseX's label and address. A plain replace is safe here — it rewrites values in place
-- without adding or removing anything.
UPDATE site_settings
SET value = replace(replace(replace(value::text,
      '/portfolio/pulsex', '/portfolio/pride'),
      '-pulsex"', '-pride"'),
      'PulseX', 'PRIDE')::jsonb,
    updated_at = now()
WHERE key IN ('header', 'footer')
  AND (position('pulsex' in value::text) > 0 OR position('PulseX' in value::text) > 0);
`,
  },
  {
    id: 23,
    name: "use_legal_entity_in_default_footer_copyright",
    sql: /* sql */ `
-- ENICE Group is the public brand; copyright belongs to ENICE Technology Limited. Update only
-- untouched generated copyright strings so an administrator's custom legal wording is preserved.
UPDATE site_settings
SET value = jsonb_set(
      value,
      '{copyright}',
      to_jsonb(replace(value->>'copyright', 'ENICE Group', 'ENICE Technology Limited'))
    ),
    updated_at = now()
WHERE key = 'footer'
  AND value->>'copyright' ~ '^© [0-9]{4} ENICE Group\\. All rights reserved\\.$';
`,
  },
  {
    id: 24,
    name: "separate_faga_from_pulseassist",
    sql: /* sql */ `
-- Faga is now the standalone email delivery platform. PulseAssist remains the AI customer-
-- operations platform. Move existing CMS content and navigation rather than leaving production
-- data on the retired PulseAssist Email identity.

UPDATE site_sections SET key = 'portfolio.faga', label = 'Faga page', updated_at = now()
WHERE key = 'portfolio.pulseassist-email'
  AND NOT EXISTS (SELECT 1 FROM site_sections WHERE key = 'portfolio.faga');
UPDATE site_sections SET key = 'portfolio.faga.facts', label = 'Faga facts strip', updated_at = now()
WHERE key = 'portfolio.pulseassist-email.facts'
  AND NOT EXISTS (SELECT 1 FROM site_sections WHERE key = 'portfolio.faga.facts');
UPDATE site_sections SET key = 'portfolio.faga.capabilities', label = 'Faga capabilities', updated_at = now()
WHERE key = 'portfolio.pulseassist-email.capabilities'
  AND NOT EXISTS (SELECT 1 FROM site_sections WHERE key = 'portfolio.faga.capabilities');
UPDATE site_sections SET key = 'portfolio.faga.setup', label = 'Faga setup steps', updated_at = now()
WHERE key = 'portfolio.pulseassist-email.setup'
  AND NOT EXISTS (SELECT 1 FROM site_sections WHERE key = 'portfolio.faga.setup');

-- If a Faga destination was already seeded, remove only the superseded duplicate rows.
DELETE FROM site_sections
WHERE key = 'portfolio.pulseassist-email' OR key LIKE 'portfolio.pulseassist-email.%';

UPDATE site_sections
SET fields = replace(
      replace(fields::text, 'PulseAssist Email', 'Faga'),
      'Draft, rewrite, summarise and classify mail using the same AI that answers support in PulseAssist. It draws on its own credit pool, so ordinary sending never consumes it.',
      'Draft, rewrite, summarise and classify mail with AI-assisted tools while keeping ordinary sending independent from AI usage.')::jsonb,
    updated_at = now()
WHERE key = 'portfolio.faga' OR key LIKE 'portfolio.faga.%';

UPDATE site_sections
SET fields = jsonb_set(fields, '{subheading}',
      '"Faga is an email delivery platform for transactional and marketing messages—the same category of platform as SendGrid and Resend. Send and receive from your own domain, manage templates and campaigns, or integrate through the REST API and signed webhooks."'::jsonb),
    updated_at = now()
WHERE key = 'portfolio.faga'
  AND fields->>'subheading' = 'Send and receive email from the domain your customers already know. Mailboxes, templates, campaigns and automations in one console, with a REST API, signed webhooks and delivery analytics when you would rather run it from your own systems.';

-- Email delivery is no longer a PulseAssist capability card. Email remains one support channel in
-- its shared inbox, but the delivery platform itself belongs to Faga.
UPDATE site_sections
SET fields = jsonb_set(fields, '{items}', (
      SELECT COALESCE(jsonb_agg(item ORDER BY ord), '[]'::jsonb)
      FROM jsonb_array_elements(COALESCE(fields->'items', '[]'::jsonb))
           WITH ORDINALITY AS t(item, ord)
      WHERE item->>'title' IS DISTINCT FROM 'Email on your own domain'
    )),
    updated_at = now()
WHERE key = 'portfolio.pulseassist.features'
  AND fields->'items' @> '[{"title":"Email on your own domain"}]'::jsonb;

UPDATE cms_pages
SET path = '/portfolio/faga', title = 'Faga',
    summary = 'Email delivery infrastructure for transactional and marketing messages.',
    seo = replace(
      replace(COALESCE(seo, '{}'::jsonb)::text, 'PulseAssist Email', 'Faga'),
      '/portfolio/pulseassist-email', '/portfolio/faga')::jsonb,
    updated_at = now()
WHERE path = '/portfolio/pulseassist-email'
  AND NOT EXISTS (SELECT 1 FROM cms_pages WHERE path = '/portfolio/faga');
DELETE FROM cms_pages
WHERE path = '/portfolio/pulseassist-email'
  AND EXISTS (SELECT 1 FROM cms_pages WHERE path = '/portfolio/faga');

UPDATE site_settings
SET value = replace(
      replace(
        replace(value::text, '/portfolio/pulseassist-email', '/portfolio/faga'),
        'pulseassist-email', 'faga'),
      'PulseAssist Email', 'Faga')::jsonb,
    updated_at = now()
WHERE key IN ('header', 'footer')
  AND (position('pulseassist-email' in value::text) > 0
       OR position('PulseAssist Email' in value::text) > 0);

-- Keep PulseAssist's infrastructure label AI-only in existing CMS data.
UPDATE site_sections
SET fields = jsonb_set(fields, '{items}', (
      SELECT jsonb_agg(
               CASE WHEN item->>'name' = 'PulseAssist'
                    THEN jsonb_set(item, '{tagline}', '"AI Customer Operations"'::jsonb)
                    ELSE item END
               ORDER BY ord)
      FROM jsonb_array_elements(fields->'items') WITH ORDINALITY AS t(item, ord)
    )),
    updated_at = now()
WHERE key = 'home.partners'
  AND fields->'items' @> '[{"name":"PulseAssist"}]'::jsonb;

-- Feature Faga on the homepage without disturbing the order or copy of existing cards.
UPDATE site_sections
SET fields = jsonb_set(
      fields,
      '{items}',
      COALESCE(fields->'items', '[]'::jsonb) || '[{
        "icon":"Mail",
        "kicker":"Email infrastructure",
        "title":"Faga",
        "description":"Faga handles the same email delivery work businesses use SendGrid or Resend for: transactional and marketing messages, verified domains, templates, webhooks, analytics, and API-driven sending.",
        "bullets":"Delivery: Transactional & marketing\\nIntegration: REST API & webhooks",
        "url":"/portfolio/faga"
      }]'::jsonb
    ),
    updated_at = now()
WHERE key = 'home.portfolio'
  AND position('/portfolio/faga' in fields::text) = 0;

-- Refresh the PulseAssist homepage card so it is positioned only as customer-support AI.
UPDATE site_sections
SET fields = jsonb_set(fields, '{items}', (
      SELECT jsonb_agg(
               CASE WHEN item->>'url' = '/portfolio/pulseassist'
                    THEN '{
                      "icon":"BrainCircuit",
                      "kicker":"CUSTOMER SUPPORT AI",
                      "title":"PulseAssist",
                      "description":"An AI support platform built for growing businesses, startups, and digital teams, with automated queue handling, live agent handoff, and smart customer workflow tools.",
                      "bullets":"Channels and more.: WhatsApp, web, Telegram, SMS, voice\\nTenancy: Multi-tenant",
                      "url":"/portfolio/pulseassist"
                    }'::jsonb
                    ELSE item END
               ORDER BY ord)
      FROM jsonb_array_elements(fields->'items') WITH ORDINALITY AS t(item, ord)
    )),
    updated_at = now()
WHERE key = 'home.portfolio'
  AND fields->'items' @> '[{"url":"/portfolio/pulseassist"}]'::jsonb;

-- Apply the supplied Digital Payments copy to the PulsePay homepage card.
UPDATE site_sections
SET fields = jsonb_set(fields, '{items}', (
      SELECT jsonb_agg(
               CASE WHEN item->>'url' = '/portfolio/pulsepay'
                    THEN '{
                      "icon":"CreditCard",
                      "kicker":"DIGITAL PAYMENTS",
                      "title":"PulsePay",
                      "description":"A virtual payment platform for modern commerce: instant Naira and USD card issuance, programmable wallets, embedded KYC, and fast peer-to-peer transfers built for businesses and individuals.",
                      "bullets":"Cards: Naira & USD\\nMarket: Nigeria",
                      "url":"/portfolio/pulsepay"
                    }'::jsonb
                    ELSE item END
               ORDER BY ord)
      FROM jsonb_array_elements(fields->'items') WITH ORDINALITY AS t(item, ord)
    )),
    updated_at = now()
WHERE key = 'home.portfolio'
  AND fields->'items' @> '[{"url":"/portfolio/pulsepay"}]'::jsonb;

-- Remove the Global Cloud Grid homepage card from existing CMS data.
UPDATE site_sections
SET fields = jsonb_set(fields, '{items}', (
      SELECT COALESCE(jsonb_agg(item ORDER BY ord), '[]'::jsonb)
      FROM jsonb_array_elements(COALESCE(fields->'items', '[]'::jsonb))
           WITH ORDINALITY AS t(item, ord)
      WHERE item->>'title' IS DISTINCT FROM 'Global Cloud Grid'
    )),
    updated_at = now()
WHERE key = 'home.core'
  AND fields->'items' @> '[{"title":"Global Cloud Grid"}]'::jsonb;

-- Apply the updated FINTECH category copy to the existing production CMS row.
UPDATE site_sections
SET fields = jsonb_set(fields, '{items}', (
      SELECT jsonb_agg(
               CASE WHEN item->>'title' = 'Financial Infrastructure Systems'
                    THEN '{
                      "icon":"Banknote",
                      "kicker":"FINTECH",
                      "title":"Financial Solutions & Payments",
                      "description":"Flexible credit, transaction networks, and virtual card infrastructure built for Nigeria''s digital economy, with room to expand across the region.",
                      "bullets":"Virtual Card Issuance\\nTreasury and Ledger\\nKYC and Compliance Tooling"
                    }'::jsonb
                    ELSE item END
               ORDER BY ord)
      FROM jsonb_array_elements(fields->'items') WITH ORDINALITY AS t(item, ord)
    )),
    updated_at = now()
WHERE key = 'home.products'
  AND fields->'items' @> '[{"title":"Financial Infrastructure Systems"}]'::jsonb;

-- Apply the supplied company positioning and remove the retired pillar-card block.
UPDATE site_sections
SET fields = jsonb_set(
      jsonb_set(
        jsonb_set(
          jsonb_set(fields, '{eyebrow}', '"THE COMPANY"'::jsonb),
          '{heading}', '"ENICE Group builds digital products."'::jsonb),
        '{subheading}',
        '"We are the parent company behind a growing suite of software platforms. We identify real challenges across financial services, commerce, and communication, then design, launch, and operate the products that solve them."'::jsonb
      ),
      '{items}', '[]'::jsonb
    ),
    updated_at = now()
WHERE key = 'home.company';

UPDATE site_sections
SET fields = replace(
      replace(fields::text,
        'PulsePay is our digital financial platform. PulseAssist handles AI-powered business communication and customer support.',
        'PulsePay is our digital financial platform, PulseAssist is our AI customer-operations platform, and Faga provides email delivery infrastructure.'),
      'PulseAssist covers business communication and customer support, DevaPay covers payment collection',
      'PulseAssist provides AI customer operations, Faga provides transactional and marketing email infrastructure, DevaPay covers payment collection')::jsonb,
    updated_at = now()
WHERE key = 'home.faq'
  AND (position('PulseAssist handles AI-powered business communication' in fields::text) > 0
       OR position('PulseAssist covers business communication' in fields::text) > 0);

UPDATE site_sections
SET fields = replace(
      fields::text,
      'A shared AI and automation pipeline, a fast ledger and payment core, an automated KYC and compliance layer, and a global cloud grid.',
      'A shared AI and automation pipeline, a fast ledger and payment core, and an automated KYC and compliance layer.')::jsonb,
    updated_at = now()
WHERE key = 'home.faq'
  AND position('global cloud grid' in lower(fields::text)) > 0;
`,
  },
  {
    id: 25,
    name: "feature_pride_instead_of_devapay_on_homepage",
    sql: /* sql */ `
-- PRIDE launches in Q3 2027, ahead of DevaPay's 2028 timeline. Replace the DevaPay homepage
-- preview with PRIDE while leaving DevaPay available everywhere else in the portfolio.
UPDATE site_sections
SET fields = jsonb_set(fields, '{items}', (
      SELECT jsonb_agg(
               CASE WHEN item->>'url' = '/portfolio/devapay'
                    THEN '{
                      "icon":"Bitcoin",
                      "kicker":"DIGITAL ASSETS",
                      "title":"PRIDE",
                      "description":"ENICE Group''s digital asset platform, designed to make cryptocurrency and digital finance simple, secure, and accessible within the ENICE ecosystem.",
                      "bullets":"Launch: Q3 2027\\nCategory: Digital Assets",
                      "url":"/portfolio/pride"
                    }'::jsonb
                    ELSE item END
               ORDER BY ord)
      FROM jsonb_array_elements(fields->'items') WITH ORDINALITY AS t(item, ord)
      WHERE item->>'url' IS DISTINCT FROM '/portfolio/pride'
    )),
    updated_at = now()
WHERE key = 'home.portfolio'
  AND fields->'items' @> '[{"url":"/portfolio/devapay"}]'::jsonb;
`,
  },
  {
    id: 26,
    name: "replace_capabilities_with_enice_engine",
    sql: /* sql */ `
-- Remove the retired Platform Capabilities band and replace the homepage Core presentation with
-- the ENICE Engine copy. Migrations 12-14 seeded these rows, so production data must be updated
-- explicitly rather than relying on changed defaults.
DELETE FROM site_sections WHERE key = 'home.capabilities';

UPDATE site_sections
SET label = 'The ENICE Engine',
    fields = '{
      "eyebrow":"WHAT POWERS OUR PRODUCTS",
      "heading":"The ENICE Engine",
      "subheading":"All of our apps share the same underlying technology—making every product faster, more reliable, and secure right out of the box.",
      "items":[
        {
          "icon":"Cpu",
          "title":"AI & Automation",
          "description":"Centralized AI tools and smart workflows that power products like PulseAssist to handle customer support and communication seamlessly."
        },
        {
          "icon":"Database",
          "title":"Fast Payments & Ledgers",
          "description":"A reliable transaction engine and virtual account system that powers PulsePay and future financial tools we build."
        },
        {
          "icon":"FileCheck2",
          "title":"Built-In Compliance & KYC",
          "description":"Identity verification, fraud checks, and security screening running automatically in real time across all our products."
        }
      ]
    }'::jsonb,
    updated_at = now()
WHERE key = 'home.core';

UPDATE site_sections
SET fields = '{
      "heading":"ENICE Engine safeguards",
      "subheading":"Built in compliance with applicable standards in the Federal Republic of Nigeria. Our products operate with enterprise-grade data protection, strict privacy controls, and end-to-end security architecture across all systems.",
      "items":[
        {"icon":"ShieldCheck","title":"ROW-LEVEL SECURITY"},
        {"icon":"Lock","title":"PER-TENANT ISOLATION"},
        {"icon":"Check","title":"AUDIT LOGGING"},
        {"icon":"Wifi","title":"ENCRYPTED IN TRANSIT AND AT REST"}
      ]
    }'::jsonb,
    updated_at = now()
WHERE key = 'home.mechanisms';

UPDATE site_sections
SET fields = replace(
      replace(fields::text,
        'What does the ENICE Core provide?',
        'What does the ENICE Engine provide?'),
      'A shared AI and automation pipeline, a fast ledger and payment core, and an automated KYC and compliance layer. Every product inherits the same scale, security, and observability from day one.',
      'Shared AI and automation, fast payments and ledgers, and built-in compliance and KYC. Every product starts with the same reliable, secure foundation.')::jsonb,
    updated_at = now()
WHERE key = 'home.faq'
  AND position('ENICE Core' in fields::text) > 0;
`,
  },
  {
    id: 27,
    name: "use_pride_name_everywhere",
    sql: /* sql */ `
-- The digital asset product is PRIDE. Correct the remaining live hero heading while preserving
-- any administrator-authored replacement and keeping historical redirects/migration matches.
UPDATE site_sections
SET fields = jsonb_set(fields, '{heading}', '"PRIDE"'::jsonb),
    updated_at = now()
WHERE key = 'portfolio.pride'
  AND fields->>'heading' = 'Pulse[[X]]';
`,
  },
  {
    id: 28,
    name: "make_homepage_shorter_and_clearer",
    sql: /* sql */ `
-- Tighten the landing page without changing the named product cards. Retired homepage rows stay in
-- the database to preserve editor work, but their defaults and renderers are removed.

UPDATE site_settings
SET value = jsonb_set(
      value,
      '{tagline}',
      '"ENICE builds and runs software for payments, customer support, email, and digital assets."'::jsonb
    ),
    updated_at = now()
WHERE key = 'footer'
  AND value->>'tagline' = 'ENICE Group builds, owns, and operates technology products for financial services, commerce, and business communication.';

UPDATE site_sections
SET fields = jsonb_set(fields, '{eyebrow}', '"AI, payments and digital products"'::jsonb),
    updated_at = now()
WHERE key = 'home.hero'
  AND fields->>'eyebrow' = 'Technology Group · Building for Africa';
UPDATE site_sections
SET fields = jsonb_set(fields, '{heading}', '"We build software businesses can use every day."'::jsonb),
    updated_at = now()
WHERE key = 'home.hero'
  AND fields->>'heading' = 'We build the technology behind Africa''s next generation of businesses.';
UPDATE site_sections
SET fields = jsonb_set(fields, '{subheading}',
      '"ENICE builds and runs tools for customer support, payments, email, and digital assets."'::jsonb),
    updated_at = now()
WHERE key = 'home.hero'
  AND fields->>'subheading' = 'ENICE Group builds, owns, and operates technology products for financial services, commerce, and business communication.';

UPDATE site_sections
SET fields = jsonb_set(fields, '{heading}', '"Infrastructure and platform providers"'::jsonb),
    updated_at = now()
WHERE key = 'home.partners'
  AND fields->>'heading' IN ('Working with', 'Built on trusted infrastructure partners');

UPDATE site_sections
SET fields = jsonb_set(fields, '{eyebrow}', '"Our products"'::jsonb), updated_at = now()
WHERE key = 'home.portfolio' AND fields->>'eyebrow' = 'Built and operated by ENICE';
UPDATE site_sections
SET fields = jsonb_set(fields, '{heading}', '"Products we build and run."'::jsonb), updated_at = now()
WHERE key = 'home.portfolio' AND fields->>'heading' = 'The products we build and run.';
UPDATE site_sections
SET fields = jsonb_set(fields, '{subheading}',
      '"Tools for payments, customer support, email, and digital assets."'::jsonb),
    updated_at = now()
WHERE key = 'home.portfolio'
  AND fields->>'subheading' = 'Each one began as a problem we hit ourselves, and each one is a platform we operate day to day rather than hand over.';

UPDATE site_sections
SET fields = jsonb_set(fields, '{eyebrow}', '"What we build"'::jsonb), updated_at = now()
WHERE key = 'home.products' AND fields->>'eyebrow' = 'What we''re building';
UPDATE site_sections
SET fields = jsonb_set(fields, '{heading}', '"Three areas we work in."'::jsonb), updated_at = now()
WHERE key = 'home.products' AND fields->>'heading' = 'Three areas we build in.';
UPDATE site_sections
SET fields = jsonb_set(fields, '{subheading}',
      '"Payments, customer support, and software products built for businesses in Africa."'::jsonb),
    updated_at = now()
WHERE key = 'home.products'
  AND fields->>'subheading' = 'ENICE Group takes hard problems in financial services and business communication and turns them into products people can rely on.';

UPDATE site_sections
SET fields = jsonb_set(fields, '{items}', (
      SELECT jsonb_agg(
               CASE
                 WHEN item = '{
                   "icon":"BrainCircuit",
                   "kicker":"Artificial Intelligence",
                   "title":"Autonomous Enterprise AI",
                   "description":"Conversational AI that handles customer support, compliance monitoring, and daily operations for banks, fintechs, and telecoms.",
                   "bullets":"Autonomous Customer Support\\nPolicy-Bound AI Agents\\nWorkflow Automation"
                 }'::jsonb THEN '{
                   "icon":"BrainCircuit",
                   "kicker":"AI SUPPORT",
                   "title":"AI for customer support",
                   "description":"AI tools that answer common questions, route work, and hand conversations to people when needed.",
                   "bullets":"Customer Support\\nRules and Approval Steps\\nWorkflows and Handoffs"
                 }'::jsonb
                 WHEN item = '{
                   "icon":"Boxes",
                   "kicker":"Product Engineering",
                   "title":"Products built to operate",
                   "description":"We build, own, and operate full-stack products. Each platform starts from a real customer problem and goes through engineering, launch, and day-to-day operation.",
                   "bullets":"Product Ownership\\nPlatform Engineering\\nContinuous Operation"
                 }'::jsonb THEN '{
                   "icon":"Boxes",
                   "kicker":"SOFTWARE PRODUCTS",
                   "title":"Software we build and run",
                   "description":"We design, launch, and maintain our own products instead of handing them off after release.",
                   "bullets":"Product Design\\nPlatform Engineering\\nDaily Operation"
                 }'::jsonb
                 ELSE item
               END
               ORDER BY ord)
      FROM jsonb_array_elements(fields->'items') WITH ORDINALITY AS t(item, ord)
    )),
    updated_at = now()
WHERE key = 'home.products'
  AND (
    fields->'items' @> '[{
      "icon":"BrainCircuit",
      "kicker":"Artificial Intelligence",
      "title":"Autonomous Enterprise AI",
      "description":"Conversational AI that handles customer support, compliance monitoring, and daily operations for banks, fintechs, and telecoms.",
      "bullets":"Autonomous Customer Support\\nPolicy-Bound AI Agents\\nWorkflow Automation"
    }]'::jsonb
    OR fields->'items' @> '[{
      "icon":"Boxes",
      "kicker":"Product Engineering",
      "title":"Products built to operate",
      "description":"We build, own, and operate full-stack products. Each platform starts from a real customer problem and goes through engineering, launch, and day-to-day operation.",
      "bullets":"Product Ownership\\nPlatform Engineering\\nContinuous Operation"
    }]'::jsonb
  );

UPDATE site_sections
SET fields = jsonb_set(fields, '{eyebrow}', '"Work with us"'::jsonb), updated_at = now()
WHERE key = 'home.careers' AND fields->>'eyebrow' = 'Join the builders';
UPDATE site_sections
SET fields = jsonb_set(fields, '{heading}', '"Build useful products."'::jsonb), updated_at = now()
WHERE key = 'home.careers' AND fields->>'heading' = 'Build products that matter.';
UPDATE site_sections
SET fields = jsonb_set(fields, '{subheading}',
      '"We work with engineers and product builders who care about clear thinking, solid work, and reliable software."'::jsonb),
    updated_at = now()
WHERE key = 'home.careers'
  AND fields->>'subheading' = 'We work with people who care about product quality, solid engineering, and technology that holds up at real scale. If that sounds like you, we want to hear from you.';
UPDATE site_sections
SET fields = jsonb_set(fields, '{ctaLabel}', '"Contact the team"'::jsonb), updated_at = now()
WHERE key = 'home.careers' AND fields->>'ctaLabel' = 'Meet the team';
`,
  },
  {
    id: 29,
    name: "remove_public_vercel_and_railway_partners",
    sql: /* sql */ `
-- Keep deployment providers private by removing them only from the public partner section.
UPDATE site_sections
SET fields = jsonb_set(fields, '{items}', (
      SELECT COALESCE(jsonb_agg(item ORDER BY ord), '[]'::jsonb)
      FROM jsonb_array_elements(COALESCE(fields->'items', '[]'::jsonb))
           WITH ORDINALITY AS t(item, ord)
      WHERE item->>'name' NOT IN ('Vercel', 'Railway')
    )),
    updated_at = now()
WHERE key = 'home.partners'
  AND (fields->'items' @> '[{"name":"Vercel"}]'::jsonb
       OR fields->'items' @> '[{"name":"Railway"}]'::jsonb);
`,
  },
  {
    id: 30,
    name: "retire_devapay_and_pride",
    sql: /* sql */ `
-- The portfolio is now PulsePay, PulseAssist and Faga. DevaPay and PRIDE are retired: their pages,
-- sections, homepage tiles, roadmap milestones and nav/footer links are removed, and both routes
-- redirect to /portfolio in vercel.json. Same structure as migration 22 (the ePulse removal), and
-- every statement is guarded on the old state still being present, so a re-run is a no-op.

DELETE FROM site_sections
WHERE key IN ('portfolio.devapay', 'portfolio.pride')
   OR key LIKE 'portfolio.devapay.%'
   OR key LIKE 'portfolio.pride.%';
DELETE FROM cms_pages WHERE path IN ('/portfolio/devapay', '/portfolio/pride');

-- Homepage product tiles.
UPDATE site_sections
SET fields = jsonb_set(fields, '{items}', (
      SELECT COALESCE(jsonb_agg(item ORDER BY ord), '[]'::jsonb)
      FROM jsonb_array_elements(fields->'items') WITH ORDINALITY AS t(item, ord)
      WHERE COALESCE(item->>'url', '') NOT IN ('/portfolio/devapay', '/portfolio/pride')
    )),
    updated_at = now()
WHERE key = 'home.portfolio'
  AND jsonb_typeof(fields->'items') = 'array'
  AND (position('/portfolio/devapay' in fields::text) > 0
       OR position('/portfolio/pride' in fields::text) > 0);

-- Roadmap milestones about either product.
UPDATE site_sections
SET fields = jsonb_set(fields, '{items}', (
      SELECT COALESCE(jsonb_agg(item ORDER BY ord), '[]'::jsonb)
      FROM jsonb_array_elements(fields->'items') WITH ORDINALITY AS t(item, ord)
      WHERE position('product: PRIDE' in COALESCE(item->>'description', '')) = 0
        AND COALESCE(item->>'title', '') <> 'DevaPay Launch'
    )),
    updated_at = now()
WHERE key = 'home.roadmap'
  AND jsonb_typeof(fields->'items') = 'array'
  AND (position('product: PRIDE' in fields::text) > 0
       OR fields->'items' @> '[{"title":"DevaPay Launch"}]'::jsonb);

-- The FAQ sentence that lists the portfolio.
UPDATE site_sections
SET fields = replace(fields::text,
      ', Faga provides transactional and marketing email infrastructure, DevaPay covers payment collection, and PRIDE extends the ecosystem into digital assets.',
      ', and Faga provides transactional and marketing email infrastructure.')::jsonb,
    updated_at = now()
WHERE key = 'home.faq'
  AND position('DevaPay covers payment collection' in fields::text) > 0;

-- Copy that described the old five-product portfolio. Each replacement only fires while the stored
-- value is still the untouched old default, so an administrator's own wording is left alone.
UPDATE site_sections
SET fields = fields || jsonb_build_object(
      'eyebrow', '',
      'heading', 'Unified technology solutions for growing enterprises',
      'subheading', 'We build and manage scalable platforms designed to handle business transactions, customer relations, and digital messaging seamlessly.',
      'secondaryCtaLabel', 'Talk to our team',
      'secondaryCtaUrl', '/contact'),
    updated_at = now()
WHERE key = 'home.hero'
  AND fields->>'heading' = 'We build software businesses can use every day.'
  AND fields->>'subheading' = 'ENICE builds and runs tools for customer support, payments, email, and digital assets.';

UPDATE site_sections
SET fields = fields || jsonb_build_object(
      'heading', 'Start with the product you need, or run all three together',
      'subheading', 'Every product is built on the same ENICE Engine, so payments, conversations and email share one secure foundation.'),
    updated_at = now()
WHERE key = 'home.portfolio'
  AND fields->>'heading' = 'Products we build and run.';

UPDATE site_settings
SET value = jsonb_set(value, '{tagline}',
      to_jsonb('ENICE builds and runs software for payments, customer support, and email.'::text)),
    updated_at = now()
WHERE key = 'footer'
  AND value->>'tagline' = 'ENICE builds and runs software for payments, customer support, email, and digital assets.';

-- Header: drop both products from every menu (top level and children).
UPDATE site_settings
SET value = jsonb_set(value, '{items}', (
      SELECT COALESCE(jsonb_agg(
               CASE WHEN jsonb_typeof(item->'children') = 'array'
                    THEN jsonb_set(item, '{children}', (
                           SELECT COALESCE(jsonb_agg(child ORDER BY cord), '[]'::jsonb)
                           FROM jsonb_array_elements(item->'children') WITH ORDINALITY AS c(child, cord)
                           WHERE COALESCE(child->>'url', '') NOT IN ('/portfolio/devapay', '/portfolio/pride')))
                    ELSE item END
               ORDER BY ord), '[]'::jsonb)
      FROM jsonb_array_elements(value->'items') WITH ORDINALITY AS t(item, ord)
      WHERE COALESCE(item->>'url', '') NOT IN ('/portfolio/devapay', '/portfolio/pride')
    )),
    updated_at = now()
WHERE key = 'header'
  AND jsonb_typeof(value->'items') = 'array'
  AND (position('/portfolio/devapay' in value::text) > 0
       OR position('/portfolio/pride' in value::text) > 0);

-- Footer: the same, one level down in each column's links.
UPDATE site_settings
SET value = jsonb_set(value, '{items}', (
      SELECT jsonb_agg(
               CASE WHEN jsonb_typeof(item->'children') = 'array'
                     AND item->'children' @> '[{"url":"/portfolio/pulsepay"}]'::jsonb
                    THEN jsonb_set(item, '{children}', (item->'children') ||
                           '[{"id":"nav-pride","label":"PRIDE","url":"/portfolio/pride","visible":true}]'::jsonb)
                    ELSE item END
               ORDER BY ord)
      FROM jsonb_array_elements(value->'items') WITH ORDINALITY AS t(item, ord)
    )),
    updated_at = now()
WHERE key = 'header'
  AND jsonb_typeof(value->'items') = 'array'
  AND NOT (value->'items' @> '[{"children":[{"url":"/portfolio/pride"}]}]'::jsonb);

UPDATE site_settings
SET value = jsonb_set(value, '{columns}', (
      SELECT COALESCE(jsonb_agg(
               CASE WHEN jsonb_typeof(col->'links') = 'array'
                    THEN jsonb_set(col, '{links}', (
                           SELECT COALESCE(jsonb_agg(link ORDER BY lord), '[]'::jsonb)
                           FROM jsonb_array_elements(col->'links') WITH ORDINALITY AS l(link, lord)
                           WHERE COALESCE(link->>'url', '') NOT IN ('/portfolio/devapay', '/portfolio/pride')))
                    ELSE col END
               ORDER BY ord), '[]'::jsonb)
      FROM jsonb_array_elements(value->'columns') WITH ORDINALITY AS t(col, ord)
    )),
    updated_at = now()
WHERE key = 'footer'
  AND jsonb_typeof(value->'columns') = 'array'
  AND (position('/portfolio/devapay' in value::text) > 0
       OR position('/portfolio/pride' in value::text) > 0);
`,
  },
  {
    id: 31,
    name: "retire_pulseassist_and_faga_restore_pride",
    sql: /* sql */ `
-- The portfolio is now PulsePay and PRIDE. PulseAssist, Faga and the beta page are retired: their
-- sections, page records, nav and footer links and homepage tiles are removed, and their routes
-- redirect to /portfolio in vercel.json. PRIDE returns to the site, so its page and sections are
-- re-seeded where a previous migration deleted them.
--
-- Every statement is guarded on the old state still being present, so a re-run is a no-op and an
-- administrator's own later edit is left alone.

-- Retired product pages, their sections and their managed page records.
DELETE FROM site_sections
WHERE key IN ('portfolio.pulseassist', 'portfolio.faga')
   OR key LIKE 'portfolio.pulseassist.%'
   OR key LIKE 'portfolio.faga.%';
DELETE FROM cms_pages
WHERE path IN ('/portfolio/pulseassist', '/portfolio/faga', '/about-pulseassist-beta');

-- PRIDE: the page record and the three sections its page reads.
INSERT INTO cms_pages (id, path, title, summary, status, sections, seo, system_route, published_at)
SELECT md5(random()::text || clock_timestamp()::text)::uuid, '/portfolio/pride',
       'PRIDE', 'Digital asset trading and custody.',
       'published', '[]'::jsonb, '{}'::jsonb, true, now()
ON CONFLICT (path) DO NOTHING;

INSERT INTO site_sections (key, label, group_name, type, sort_order, fields, updated_at)
VALUES
  ('portfolio.pride', 'PRIDE page', 'Portfolio', 'hero', 230,
   '{"eyebrow":"Digital Assets","heading":"PRIDE","subheading":"PRIDE is ENICE Group''s digital asset platform, designed to make cryptocurrency and digital finance simple, secure, and accessible, inside the same account as PulsePay."}'::jsonb,
   now()),
  ('portfolio.pride.facts', 'PRIDE launch facts', 'Portfolio', 'statistics', 231,
   '{"heading":"At launch","items":[{"value":"2027","label":"Public launch"},{"value":"Same ledger","label":"As PulsePay"},{"value":"Self-custody option","label":"Keys stay with the holder"}]}'::jsonb,
   now()),
  ('portfolio.pride.highlights', 'PRIDE highlights', 'Portfolio', 'featureGrid', 232,
   '{"eyebrow":"Platform Capabilities","heading":"What PRIDE does.","subheading":"The scope the platform is being built to, not a claim that any of it is live today.","items":[{"icon":"BarChart3","title":"Trading","description":"Buy and sell digital assets from the balance already held on PulsePay, with pricing shown before an order is placed."},{"icon":"Lock","title":"Custody","description":"Assets held with the same isolation and audit trail as money on the payment platform, with a self-custody option for holders who want it."},{"icon":"Globe","title":"Cross-ecosystem transfers","description":"Move value between the payment and asset sides of the ecosystem without leaving ENICE or repeating identity checks."},{"icon":"ShieldCheck","title":"Regulatory-ready","description":"KYC, AML and transaction monitoring run on the same controls as PulsePay, from the first transaction."}]}'::jsonb,
   now())
ON CONFLICT (key) DO NOTHING;

-- Homepage product tiles: drop the retired products, keep PulsePay, add PRIDE.
UPDATE site_sections
SET fields = jsonb_set(fields, '{items}', (
      SELECT COALESCE(jsonb_agg(item ORDER BY ord), '[]'::jsonb)
      FROM jsonb_array_elements(fields->'items') WITH ORDINALITY AS t(item, ord)
      WHERE COALESCE(item->>'url', '') NOT IN (
        '/portfolio/pulseassist', '/portfolio/faga', '/portfolio/payment-collection',
        '/portfolio/epulse', '/portfolio/pulsex', '/portfolio/devapay')
    )),
    updated_at = now()
WHERE key = 'home.portfolio'
  AND jsonb_typeof(fields->'items') = 'array'
  AND (position('/portfolio/pulseassist' in fields::text) > 0
       OR position('/portfolio/faga' in fields::text) > 0
       OR position('/portfolio/payment-collection' in fields::text) > 0
       OR position('/portfolio/epulse' in fields::text) > 0
       OR position('/portfolio/pulsex' in fields::text) > 0);

UPDATE site_sections
SET fields = jsonb_set(fields, '{items}', (fields->'items') || '[
      {"icon":"Bitcoin","kicker":"DIGITAL ASSETS","title":"PRIDE","description":"ENICE Group''s digital asset platform for cryptocurrency trading, secure custody and cross-ecosystem digital finance, built on the same ledger as PulsePay.","bullets":"Launch: 2027\\nCategory: Digital assets","url":"/portfolio/pride"}
    ]'::jsonb),
    updated_at = now()
WHERE key = 'home.portfolio'
  AND jsonb_typeof(fields->'items') = 'array'
  AND position('/portfolio/pride' in fields::text) = 0;

-- Roadmap milestones about the retired products, plus the PRIDE milestones that replace them.
UPDATE site_sections
SET fields = jsonb_set(fields, '{items}', (
      SELECT COALESCE(jsonb_agg(item ORDER BY ord), '[]'::jsonb)
      FROM jsonb_array_elements(fields->'items') WITH ORDINALITY AS t(item, ord)
      WHERE position('product: PulseAssist' in COALESCE(item->>'description', '')) = 0
        AND position('product: Faga' in COALESCE(item->>'description', '')) = 0
        AND position('product: PulseX' in COALESCE(item->>'description', '')) = 0
        AND position('product: ePulse' in COALESCE(item->>'description', '')) = 0
        AND position('product: DevaPay' in COALESCE(item->>'description', '')) = 0
    )),
    updated_at = now()
WHERE key = 'home.roadmap'
  AND jsonb_typeof(fields->'items') = 'array'
  AND (position('product: PulseAssist' in fields::text) > 0
       OR position('product: Faga' in fields::text) > 0
       OR position('product: PulseX' in fields::text) > 0
       OR position('product: ePulse' in fields::text) > 0
       OR position('product: DevaPay' in fields::text) > 0);

-- PRIDE milestones, so the roadmap still describes the second product after the rows above.
UPDATE site_sections
SET fields = jsonb_set(fields, '{items}', (fields->'items') || '[
      {"title":"PRIDE Waitlist and Platform Preview","description":"when: Q4 2026\\nstatus: in-progress\\nproduct: PRIDE\\ntags: Digital Assets, Custody\\n\\nEarly access to the digital asset platform for users already holding funds on PulsePay, ahead of the public launch."},
      {"title":"PRIDE Public Launch","description":"when: 2027\\nstatus: planned\\nproduct: PRIDE\\ntags: Digital Assets, Trading\\n\\nTrading, custody and cross-ecosystem transfers open to PulsePay account holders."}
    ]'::jsonb),
    updated_at = now()
WHERE key = 'home.roadmap'
  AND jsonb_typeof(fields->'items') = 'array'
  AND position('product: PRIDE' in fields::text) = 0;

-- Header and footer: drop the retired products from every menu.
UPDATE site_settings
SET value = jsonb_set(value, '{items}', (
      SELECT COALESCE(jsonb_agg(
               CASE WHEN jsonb_typeof(item->'children') = 'array'
                    THEN jsonb_set(item, '{children}', (
                           SELECT COALESCE(jsonb_agg(child ORDER BY cord), '[]'::jsonb)
                           FROM jsonb_array_elements(item->'children') WITH ORDINALITY AS c(child, cord)
                           WHERE COALESCE(child->>'url', '') NOT IN ('/portfolio/pulseassist', '/portfolio/faga')))
                    ELSE item END
               ORDER BY ord), '[]'::jsonb)
      FROM jsonb_array_elements(value->'items') WITH ORDINALITY AS t(item, ord)
    )),
    updated_at = now()
WHERE key = 'header'
  AND jsonb_typeof(value->'items') = 'array'
  AND (position('/portfolio/pulseassist' in value::text) > 0
       OR position('/portfolio/faga' in value::text) > 0);

UPDATE site_settings
SET value = jsonb_set(value, '{items}', (
      SELECT jsonb_agg(
               CASE WHEN jsonb_typeof(item->'children') = 'array'
                     AND item->'children' @> '[{"url":"/portfolio/pulsepay"}]'::jsonb
                    THEN jsonb_set(item, '{children}', (item->'children') ||
                           '[{"id":"nav-pride","label":"PRIDE","url":"/portfolio/pride","visible":true}]'::jsonb)
                    ELSE item END
               ORDER BY ord)
      FROM jsonb_array_elements(value->'items') WITH ORDINALITY AS t(item, ord)
    )),
    updated_at = now()
WHERE key = 'header'
  AND jsonb_typeof(value->'items') = 'array'
  AND NOT (value->'items' @> '[{"children":[{"url":"/portfolio/pride"}]}]'::jsonb);

UPDATE site_settings
SET value = jsonb_set(value, '{columns}', (
      SELECT COALESCE(jsonb_agg(
               CASE WHEN jsonb_typeof(col->'links') = 'array'
                    THEN jsonb_set(col, '{links}', (
                           SELECT COALESCE(jsonb_agg(link ORDER BY lord), '[]'::jsonb)
                           FROM jsonb_array_elements(col->'links') WITH ORDINALITY AS l(link, lord)
                           WHERE COALESCE(link->>'url', '') NOT IN ('/portfolio/pulseassist', '/portfolio/faga')))
                    ELSE col END
               ORDER BY ord), '[]'::jsonb)
      FROM jsonb_array_elements(value->'columns') WITH ORDINALITY AS t(col, ord)
    )),
    updated_at = now()
WHERE key = 'footer'
  AND jsonb_typeof(value->'columns') = 'array'
  AND (position('/portfolio/pulseassist' in value::text) > 0
       OR position('/portfolio/faga' in value::text) > 0);

UPDATE site_settings
SET value = jsonb_set(value, '{columns}', (
      SELECT jsonb_agg(
               CASE WHEN jsonb_typeof(col->'links') = 'array'
                     AND col->'links' @> '[{"url":"/portfolio/pulsepay"}]'::jsonb
                    THEN jsonb_set(col, '{links}', (col->'links') ||
                           '[{"id":"f-pride","label":"PRIDE","url":"/portfolio/pride","visible":true}]'::jsonb)
                    ELSE col END
               ORDER BY ord)
      FROM jsonb_array_elements(value->'columns') WITH ORDINALITY AS t(col, ord)
    )),
    updated_at = now()
WHERE key = 'footer'
  AND jsonb_typeof(value->'columns') = 'array'
  AND NOT (value->'columns' @> '[{"links":[{"url":"/portfolio/pride"}]}]'::jsonb);

-- Partners strip: the company's own products are not partners.
UPDATE site_sections
SET fields = jsonb_set(fields, '{items}', (
      SELECT COALESCE(jsonb_agg(item ORDER BY ord), '[]'::jsonb)
      FROM jsonb_array_elements(fields->'items') WITH ORDINALITY AS t(item, ord)
      WHERE COALESCE(item->>'name', '') <> 'PulseAssist'
    )),
    updated_at = now()
WHERE key = 'home.partners'
  AND jsonb_typeof(fields->'items') = 'array'
  AND position('PulseAssist' in fields::text) > 0;

-- The FAQ answers that listed the old portfolio.
UPDATE site_sections
SET fields = replace(replace(fields::text,
      'ENICE Group builds and operates technology products for financial services, commerce, and business communication. PulsePay is our digital financial platform, PulseAssist is our AI customer-operations platform, and Faga provides email delivery infrastructure.',
      'ENICE Group builds and operates technology products for financial services and digital assets. PulsePay is our digital payments platform and PRIDE is our digital asset platform, both running on the same shared infrastructure.'),
      'Our products focus on financial services, telecommunications, and business operations. PulsePay covers digital finance, PulseAssist provides AI customer operations, and Faga provides transactional and marketing email infrastructure.',
      'Our products focus on payments and digital finance. PulsePay covers cards, wallets and transfers for businesses and individuals, and PRIDE covers trading and custody of digital assets in the same account.')::jsonb,
    updated_at = now()
WHERE key = 'home.faq'
  AND (position('PulseAssist' in fields::text) > 0 OR position('Faga' in fields::text) > 0);
`,
  },
  {
    id: 32,
    name: "homepage_hero_platform_positioning",
    sql: /* sql */ `
-- The hero now says what the platform is rather than what it hopes to be. Guarded on the old
-- default still being in place, so an administrator's own wording is left alone.
UPDATE site_sections
SET fields = fields || jsonb_build_object(
      'heading', 'One ledger. Two products. One API.',
      'subheading', 'ENICE builds payment and digital asset infrastructure: PulsePay for cards, wallets and transfers, PRIDE for trading and custody, both on the same core.'),
    updated_at = now()
WHERE key = 'home.hero'
  AND fields->>'heading' = 'Unified technology solutions for growing enterprises';
`,
  },
  {
    id: 33,
    name: "homepage_hero_infrastructure_positioning",
    sql: /* sql */ `
-- Replace the console-style hero wording with the approved positioning. Guarded on the previous
-- default, so anything an administrator has written themselves survives.
UPDATE site_sections
SET fields = fields || jsonb_build_object(
      'eyebrow', 'Financial technology & digital infrastructure',
      'heading', 'Building the infrastructure behind modern finance.',
      'subheading', 'ENICE develops financial technology and digital asset infrastructure through PulsePay and PRIDE, creating solutions that simplify payments and expand access to digital financial services.',
      'primaryCtaLabel', 'Discover our solutions',
      'secondaryCtaLabel', 'Contact ENICE'),
    updated_at = now()
WHERE key = 'home.hero'
  AND fields->>'heading' = 'One ledger. Two products. One API.';
`,
  },
  {
    id: 34,
    name: "drop_partners_strip",
    sql: /* sql */ `
-- The infrastructure logo strip is no longer part of the homepage. Its section is removed so the
-- admin panel does not offer a band the site does not render.
DELETE FROM site_sections WHERE key = 'home.partners';
`,
  },
  {
    id: 35,
    name: "footer_tagline_two_products",
    sql: /* sql */ `
-- The footer described products that are no longer part of the company. Replace it only where the
-- old default is still in place, so an edited tagline is left alone.
UPDATE site_sections
SET fields = jsonb_set(fields, '{tagline}', to_jsonb('ENICE builds and runs payment and digital asset infrastructure for businesses across Africa.'::text)),
    updated_at = now()
WHERE key = 'site.footer'
  AND fields->>'tagline' = 'ENICE builds and runs software for payments, customer support, and email.';
`,
  },
  {
    id: 36,
    name: "pulsepay_waitlist",
    sql: /* sql */ `
-- PulsePay waitlist registrations. Stored in the CMS database rather than the email provider's
-- audience on purpose: the list has to survive a provider change, and the team needs to see who
-- registered even when no provider is configured.
CREATE TABLE IF NOT EXISTS pulsepay_waitlist (
  id uuid PRIMARY KEY,
  name text NOT NULL,
  email text NOT NULL,
  -- Normalised to +<digits> by the application; '' when none was given.
  phone text NOT NULL DEFAULT '',
  interests text[] NOT NULL DEFAULT '{}',
  segment text,
  status text NOT NULL DEFAULT 'new',

  -- Consent is its own fact, not a side effect of registering. consent_at records when it was
  -- given; unsubscribed_at records when it was withdrawn. A person with unsubscribed_at set stays
  -- on file (so they are not re-added) but is never notified.
  consent boolean NOT NULL DEFAULT false,
  consent_at timestamptz,
  unsubscribed_at timestamptz,

  source text NOT NULL DEFAULT '',
  notes text NOT NULL DEFAULT '',
  last_contacted_at timestamptz,
  notified_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT pulsepay_waitlist_status_check
    CHECK (status IN ('new','contacted','qualified','invited','onboarded','not_interested')),
  CONSTRAINT pulsepay_waitlist_segment_check
    CHECK (segment IS NULL OR segment IN ('individual','business','developer')),
  CONSTRAINT pulsepay_waitlist_consent_check
    CHECK (NOT consent OR consent_at IS NOT NULL)
);

-- One registration per person, whatever capitalisation they typed.
CREATE UNIQUE INDEX IF NOT EXISTS pulsepay_waitlist_email_key
  ON pulsepay_waitlist (lower(email));

-- The same phone number cannot register twice either. Partial, because phone is optional and
-- many rows legitimately have none.
CREATE UNIQUE INDEX IF NOT EXISTS pulsepay_waitlist_phone_key
  ON pulsepay_waitlist (phone) WHERE phone <> '';

CREATE INDEX IF NOT EXISTS pulsepay_waitlist_created_idx
  ON pulsepay_waitlist (created_at DESC);
CREATE INDEX IF NOT EXISTS pulsepay_waitlist_status_idx
  ON pulsepay_waitlist (status);
CREATE INDEX IF NOT EXISTS pulsepay_waitlist_interests_idx
  ON pulsepay_waitlist USING gin (interests);
`,
  },
  {
    id: 37,
    name: "approved_pulsepay_website_copy",
    sql: /* sql */ `
-- Apply the approved PulsePay copy after all historical seed migrations have run.
-- Older migrations are intentionally retained unchanged; this final migration ensures a rebuilt
-- database ends with the same approved copy as an existing CMS database.
UPDATE site_sections
SET fields = jsonb_set(
      fields,
      '{subheading}',
      to_jsonb('A modern financial technology platform that makes everyday payments, money management and financial control easier.'::text)
    ),
    updated_at = now()
WHERE key = 'portfolio.pulsepay';

UPDATE site_sections
SET fields = jsonb_set(
      fields,
      '{items}',
      '[
        {"icon":"Send","title":"Instant Transfer and Payments","description":"Send and receive money instantly across Nigerian bank accounts or between PulsePay wallets with zero friction."},
        {"icon":"Receipt","title":"Bills, Airtime & Utilities","description":"Pay electricity, cable TV, internet, airtime, and data bills in seconds with instant receipts and automated recurring schedules."},
        {"icon":"CreditCard","title":"Virtual Dollar Cards","description":"Issue virtual USD cards in seconds for seamless international subscriptions, global checkouts, and secure online payments."},
        {"icon":"PieChart","title":"Money Manager","description":"Track spending, categorize expenses, and monitor your cashflow in real time to stay in complete control of your personal finances."},
        {"icon":"Vault","title":"Smart Vault","description":"Automate your savings and lock away funds toward specific financial goals while managing your money effortlessly."},
        {"icon":"Sparkles","title":"Financial AI Assistant","description":"Get personalized financial insights and execute transfers, savings, or bill payments using natural voice and text commands."},
        {"icon":"ShieldCheck","title":"Financial Security and Protection","description":"Tiered identity verification, real-time transaction screening, and dual-control security protecting every account and transfer."}
      ]'::jsonb
    ),
    updated_at = now()
WHERE key = 'portfolio.pulsepay.features';

UPDATE site_sections
SET fields = jsonb_set(
      fields,
      '{items}',
      (
        SELECT jsonb_agg(
          CASE WHEN item->>'url' = '/portfolio/pulsepay'
            THEN jsonb_set(
              item,
              '{description}',
              to_jsonb('A virtual payment platform for modern commerce: instant Naira and USD card issuance, digital wallets and fast peer-to-peer transfers built for businesses and individuals.'::text)
            )
            ELSE item
          END
          ORDER BY ord
        )
        FROM jsonb_array_elements(COALESCE(fields->'items', '[]'::jsonb)) WITH ORDINALITY AS t(item, ord)
      )
    ),
    updated_at = now()
WHERE key = 'home.portfolio'
  AND fields->'items' @> '[{"url":"/portfolio/pulsepay"}]'::jsonb;

UPDATE site_sections
SET fields = replace(
      replace(
        replace(
          fields::text,
          'Programmable wallets, instant virtual card issuance, and embedded compliance controls, rolled out to a wider pilot group across West Africa.',
          'Digital wallets, instant virtual card issuance, and compliance controls, rolled out to a wider pilot group across West Africa.'
        ),
        'Multi-currency wallet rails, programmable spend controls, and embedded treasury operations opening to all businesses.',
        'Multi-currency wallet rails and treasury operations opening to all businesses.'
      ),
      'Multi-currency wallet rails, programmable spend controls, and embedded treasury operations for the payment platform.',
      'Multi-currency wallet rails and treasury operations opening to all businesses.'
    )::jsonb,
    updated_at = now()
WHERE key = 'home.roadmap'
  AND (fields::text LIKE '%Programmable wallets%'
    OR fields::text LIKE '%programmable spend controls%');

UPDATE site_sections
SET fields = jsonb_set(
      fields,
      '{heading}',
      to_jsonb('We build technology products. [[Then we operate them.]]'::text)
    ),
    updated_at = now()
WHERE key = 'about.hero'
  AND replace(replace(fields->>'heading', '[[', ''), ']]', '')
      LIKE 'We build technology products. Then we operate them. Then we operate them.%';
`,
  },

  {
    id: 38,
    name: "repair_duplicated_about_hero_heading",
    sql: /* sql */ `
-- Repair only the known duplicated About hero heading. Handle both normal JSON objects
-- and legacy rows where fields was stored as a JSON string containing an object.
WITH candidates AS (
  SELECT
    key,
    CASE
      WHEN jsonb_typeof(fields) = 'string' THEN (fields #>> '{}')::jsonb
      ELSE fields
    END AS normalized_fields
  FROM site_sections
  WHERE key = 'about.hero'
),
corrected AS (
  SELECT
    key,
    CASE
      WHEN jsonb_typeof(normalized_fields) = 'object'
       AND replace(replace(normalized_fields->>'heading', '[[', ''), ']]', '')
           LIKE 'We build technology products. Then we operate them. Then we operate them.%'
      THEN jsonb_set(
        normalized_fields,
        '{heading}',
        to_jsonb('We build technology products. Then we operate them.'::text)
      )
      ELSE normalized_fields
    END AS fields
  FROM candidates
)
UPDATE site_sections AS section
SET fields = corrected.fields,
    updated_at = now()
FROM corrected
WHERE section.key = corrected.key
  AND corrected.fields IS DISTINCT FROM section.fields;
`,
  },
];

export const MIGRATIONS_TABLE_SQL = /* sql */ `
CREATE TABLE IF NOT EXISTS cms_migrations (
  id         integer PRIMARY KEY,
  name       text NOT NULL,
  applied_at timestamptz NOT NULL DEFAULT now()
);
`;

export const MIGRATION_LOCK_KEY = "8324119407551002";
