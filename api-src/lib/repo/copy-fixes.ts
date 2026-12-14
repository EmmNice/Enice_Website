import { db, json } from "../db";

const MARKER = "copy_fixes_pridetrade_v1";

const REPLACEMENTS: [from: string, to: string][] = [
  [
    "PrideTrade is built into the same ecosystem as PulsePay. Move between crypto and traditional finance from a single account.",
    "PrideTrade runs on its own infrastructure, separate from PulsePay. One account for trading, custody and transfers.",
  ],
  [
    "PRIDE is built into the same ecosystem as PulsePay. Move between crypto and traditional finance from a single account.",
    "PrideTrade runs on its own infrastructure, separate from PulsePay. One account for trading, custody and transfers.",
  ],
  [
    "PulsePay is our digital payments platform and PRIDE is our digital asset platform, both running on the same shared infrastructure.",
    "PulsePay is our digital payments platform and PrideTrade is our digital asset platform. They are separate products, each on its own infrastructure.",
  ],
  [
    "PulsePay is our digital payments platform and PrideTrade is our digital asset platform, both running on the same shared infrastructure.",
    "PulsePay is our digital payments platform and PrideTrade is our digital asset platform. They are separate products, each on its own infrastructure.",
  ],
  [
    "PulsePay covers cards, wallets and transfers for businesses and individuals, and PRIDE covers trading and custody of digital assets in the same account.",
    "PulsePay covers cards, wallets and transfers for businesses and individuals, and PrideTrade covers trading and custody of digital assets in its own account.",
  ],
  [
    "PulsePay covers cards, wallets and transfers for businesses and individuals, and PrideTrade covers trading and custody of digital assets in the same account.",
    "PulsePay covers cards, wallets and transfers for businesses and individuals, and PrideTrade covers trading and custody of digital assets in its own account.",
  ],
  ["built on the same ledger as PulsePay.", "built on its own ledger and controls."],
  ["inside the same account as PulsePay.", "from one account."],
  ["while staying connected to the broader ENICE ecosystem.", "from one account."],
  ["fully integrated across the broader ENICE Group ecosystem.", "from one account."],
  [
    "Trading and custody for digital assets inside the same account, so a balance can move between payment rails and asset rails without leaving the platform.",
    "Trading and custody for digital assets in one account, with transfers between assets handled in the same place.",
  ],
  [
    "Early access to the digital asset platform for users already holding funds on PulsePay, ahead of the public launch.",
    "Early access to the digital asset platform ahead of the public launch.",
  ],
  [
    "Trading, custody and cross-ecosystem transfers open to PulsePay account holders.",
    "Trading, custody and transfers open to early-access accounts.",
  ],
  [
    "Move value between the payment and asset sides of the ecosystem without leaving ENICE or repeating identity checks.",
    "Move digital assets between your own accounts and external wallets, with identity checks already on file.",
  ],
  [
    "Move between PrideTrade and PulsePay without leaving the ENICE stack: one account, every service.",
    "Keep trading, custody and transfers in one place, with your own ledger and controls.",
  ],
  ["Shared Ecosystem Framework", "Shared Engineering Standards"],
  [
    "The unified AI pipeline, ledger, and compliance backbone that now underpins every ENICE product.",
    "The engineering, audit and security standards applied across every ENICE project.",
  ],
  ["Same KYC and monitoring as PulsePay", "KYC and monitoring built in from day one"],
  ["Cross-ecosystem transfers", "Asset transfers"],
  ["Cross-Ecosystem Transfers", "Transfers"],
  ["cross-ecosystem digital finance", "digital asset trading and custody"],
  ["cross-ecosystem transfers", "asset transfers"],
  ["Same KYC and monitoring as PulsePay", "KYC and monitoring built in from day one"],

  ["PRIDE", "PrideTrade"],
];

export async function applyCopyFixes(): Promise<void> {
  const sql = db();

  const existing = await sql<{ key: string }[]>`
    SELECT key FROM site_settings WHERE key = ${MARKER}
  `;
  if (existing.length > 0) return;

  for (const [from, to] of REPLACEMENTS) {
    await sql`
      UPDATE site_sections
         SET fields = replace(fields::text, ${from}, ${to})::jsonb,
             label  = replace(label, ${from}, ${to})
       WHERE fields::text LIKE ${"%" + from + "%"} OR label LIKE ${"%" + from + "%"}
    `;
    await sql`
      UPDATE site_settings
         SET value = replace(value::text, ${from}, ${to})::jsonb
       WHERE value::text LIKE ${"%" + from + "%"}
    `;
  }

  await sql`
    INSERT INTO site_settings (key, value) VALUES (${MARKER}, ${JSON.stringify({ applied: true })})
    ON CONFLICT (key) DO NOTHING
  `;
}

const PULSEPAY_MARKER = "copy_fixes_pulsepay_banking_v1";

const PULSEPAY_FEATURES = [
  {
    icon: "Landmark",
    title: "Instant Naira Bank Accounts",
    description:
      "Get a dedicated Nigerian bank account in minutes to receive salaries, collect payments, and hold funds securely.",
  },
  {
    icon: "Send",
    title: "Fast Transfers & P2P Payments",
    description:
      "Send money instantly to any Nigerian bank account or transfer between PulsePay wallets with zero friction.",
  },
  {
    icon: "CreditCard",
    title: "Naira & USD Virtual Cards",
    description:
      "Issue Naira and USD virtual cards in seconds for seamless local checkouts, international subscriptions, and global online spend.",
  },
  {
    icon: "Receipt",
    title: "Bills, Airtime & Utilities",
    description:
      "Pay electricity, cable TV, internet, airtime, and data bills in seconds with instant receipts and automated recurring schedules.",
  },
  {
    icon: "ShieldCheck",
    title: "Built-in KYC & Fraud Protection",
    description:
      "Tiered identity verification, real-time transaction screening, and dual-control security protecting every account and transfer.",
  },
  {
    icon: "Sparkles",
    title: "Fin AI Financial Assistant",
    description:
      "Track spending, get smart cashflow insights, and execute transfers or bill payments using natural voice and text commands.",
  },
];

export async function applyPulsePayCopy(): Promise<void> {
  const sql = db();

  const existing = await sql<{ key: string }[]>`
    SELECT key FROM site_settings WHERE key = ${PULSEPAY_MARKER}
  `;
  if (existing.length > 0) return;

  await sql`
    UPDATE site_sections
       SET fields = ${json({
         eyebrow: "Digital Banking & Financial Platform",
         heading: "PulsePay",
         subheading:
           "A complete digital banking platform for everyday money—open instant Naira accounts, send fast transfers, pay bills, spend globally with Naira and USD virtual cards, and manage your money with Fin, your built-in AI financial assistant.",
       })}
     WHERE key = 'portfolio.pulsepay'
  `;

  await sql`
    UPDATE site_sections
       SET fields = ${JSON.stringify({
         eyebrow: "Platform Capabilities",
         heading: "Everything a modern payments stack should be.",
         subheading:
           "PulsePay covers the whole of everyday money: accounts, transfers, cards, bills, protection and a built-in assistant, in one platform.",
         items: PULSEPAY_FEATURES,
       })}
     WHERE key = 'portfolio.pulsepay.features'
  `;

  await sql`
    UPDATE site_sections
       SET fields = jsonb_set(
             fields,
             '{subheading}',
             to_jsonb(
               'PulsePay operates within Nigeria''s regulatory framework, with row-level security, KYC screening on every account, and audit logging of privileged actions.'::text
             )
           )
     WHERE key = 'portfolio.pulsepay.compliance'
  `;

  await sql`
    UPDATE site_sections
       SET fields = replace(
             fields::text,
             ' PulsePay holds no third-party security certification today, and we will tell you so directly rather than imply otherwise.',
             ''
           )::jsonb
     WHERE fields::text LIKE '%third-party security certification%'
  `;

  await sql`
    INSERT INTO site_settings (key, value) VALUES (${PULSEPAY_MARKER}, ${JSON.stringify({ applied: true })})
    ON CONFLICT (key) DO NOTHING
  `;
}

const PRIDE_MARKER = "copy_fixes_pridetrade_platform_v1";

const PRIDE_CAPABILITIES = [
  {
    icon: "Globe",
    title: "Multi-Currency Accounts & Cross-Border Payments",
    description:
      "Hold and convert USD, EUR, GBP, and NGN in dedicated virtual accounts, send international payouts, and receive global payments seamlessly.",
  },
  {
    icon: "BarChart3",
    title: "Cryptocurrency & Stablecoin Trading",
    description:
      "Buy, sell, and swap BTC, ETH, USDT, and major digital assets with transparent live rates, instant Naira settlement, and allowlisted withdrawal security.",
  },
  {
    icon: "Gift",
    title: "Gift Card Exchange",
    description:
      "Buy and redeem major international retail, gaming, and lifestyle gift cards at competitive rates with instant wallet payout.",
  },
  {
    icon: "Smartphone",
    title: "Global Travel eSIMs & Compliance",
    description:
      "Activate instant international mobile data plans in 150+ countries with zero roaming fees, backed by built-in KYC, AML, and real-time transaction screening.",
  },
];

export async function applyPrideTradeCopy(): Promise<void> {
  const sql = db();

  const existing = await sql<{ key: string }[]>`
    SELECT key FROM site_settings WHERE key = ${PRIDE_MARKER}
  `;
  if (existing.length > 0) return;

  await sql`
    UPDATE site_sections
       SET fields = ${JSON.stringify({
         eyebrow: "Multi-Currency & Digital Assets",
         heading: "PrideTrade",
         subheading:
           "ENICE Group's global multi-currency and digital asset platform—hold USD, EUR, GBP, and Naira accounts, send cross-border payments, trade cryptocurrencies, buy and sell gift cards, and stay connected worldwide with instant travel eSIMs.",
       })}
     WHERE key = 'portfolio.pride'
  `;

  await sql`
    UPDATE site_sections
       SET fields = ${JSON.stringify({
         heading: "At launch",
         items: [
           { label: "Multi-Currency", value: "USD, EUR, GBP & NGN accounts" },
           { label: "Digital Assets", value: "Instant crypto & stablecoin trading" },
           { label: "Global Utility", value: "Gift cards & international travel eSIMs" },
         ],
       })}
     WHERE key = 'portfolio.pride.facts'
  `;

  await sql`
    UPDATE site_sections
       SET fields = ${JSON.stringify({
         eyebrow: "Platform Capabilities",
         heading: "A global account, not just a trading desk.",
         subheading:
           "The scope the platform is being built to, not a claim that any of it is live today.",
         items: PRIDE_CAPABILITIES,
       })}
     WHERE key = 'portfolio.pride.highlights'
  `;

  await sql`
    UPDATE site_sections
       SET fields = replace(fields::text, 'Same ledger', 'Own ledger')::jsonb
     WHERE fields::text LIKE '%Same ledger%'
  `;

  await sql`
    INSERT INTO site_settings (key, value) VALUES (${PRIDE_MARKER}, ${JSON.stringify({ applied: true })})
    ON CONFLICT (key) DO NOTHING
  `;
}

export async function normalizeSectionFields(): Promise<void> {
  const sql = db();
  await sql`
    UPDATE site_sections
       SET fields = (fields #>> '{}')::jsonb
     WHERE jsonb_typeof(fields) = 'string'
  `;
}

const PORTFOLIO_MARKER = "copy_fixes_portfolio_growth_v1";

const PORTFOLIO_PAIRS: [string, string][] = [
  [
    "Two products, held to the same standard of engineering",
    "A growing portfolio, held to one standard of engineering",
  ],
  [
    "Two separate products, each designed, built and operated by ENICE on infrastructure we run ourselves.",
    "PulsePay and PrideTrade are the first. Each is designed, built and operated by ENICE on its own infrastructure, and the portfolio is built to grow.",
  ],
  ["Two products, one platform", "The products we run today"],
  [
    "Payments and digital assets. Two products, each built and run on its own infrastructure, to operate at scale.",
    "Payments and digital assets today, with more to come. Each product is built and run on its own infrastructure, to operate at scale.",
  ],
  ["Two platforms, one foundation.", "Built one at a time, to one standard."],
  [
    "Payments and digital assets, built on the same ledger, compliance and infrastructure.",
    "Payments and digital assets today, with more in development. Each product stands on its own.",
  ],
  [
    "Shared identity, compliance and settlement run across both products, built to",
    "Each product runs its own identity, compliance and settlement stack, built to",
  ],
  [
    "PulsePay and PrideTrade, built and operated by ENICE Group. PulsePay is in pilot ahead of general availability; PrideTrade opens its waitlist ahead of launch.",
    "PulsePay and PrideTrade today, built and operated by ENICE Group. PulsePay is in pilot ahead of general availability; PrideTrade opens its waitlist ahead of launch, with more products in development.",
  ],
  [
    "PrideTrade for trading and custody. Two separate products.",
    "PrideTrade for trading and custody. Each runs on its own infrastructure.",
  ],
];

export async function applyPortfolioCopy(): Promise<void> {
  const sql = db();

  const existing = await sql<{ key: string }[]>`
    SELECT key FROM site_settings WHERE key = ${PORTFOLIO_MARKER}
  `;
  if (existing.length > 0) return;

  for (const [from, to] of PORTFOLIO_PAIRS) {
    await sql`
      UPDATE site_sections
         SET fields = replace(fields::text, ${from}, ${to})::jsonb
       WHERE fields::text LIKE ${"%" + from + "%"}
    `;
  }

  await sql`
    INSERT INTO site_settings (key, value) VALUES (${PORTFOLIO_MARKER}, ${json({ applied: true })})
    ON CONFLICT (key) DO NOTHING
  `;
}

const HOME_MARKER = "copy_fixes_home_products_v1";

const HOME_PAIRS: [string, string][] = [
  ["Start with the product you need, or run both together", "Start with the product you need"],
  [
    "Both products are built on the same ENICE Engine, so payments and digital assets share one secure foundation.",
    "PulsePay and PrideTrade today, each standing on its own. More products are in development.",
  ],
  ["Start with the product you need, or run all three together", "Start with the product you need"],
  [
    "Every product is built on the same ENICE Engine, so payments, conversations and email share one secure foundation.",
    "PulsePay and PrideTrade today, each standing on its own. More products are in development.",
  ],
];

export async function applyHomeCopy(): Promise<void> {
  const sql = db();

  const existing = await sql<{ key: string }[]>`
    SELECT key FROM site_settings WHERE key = ${HOME_MARKER}
  `;
  if (existing.length > 0) return;

  for (const [from, to] of HOME_PAIRS) {
    await sql`
      UPDATE site_sections
         SET fields = replace(fields::text, ${from}, ${to})::jsonb
       WHERE fields::text LIKE ${"%" + from + "%"}
    `;
  }

  await sql`
    UPDATE site_sections
       SET fields = jsonb_set(fields, '{items}', '[]'::jsonb)
     WHERE key = 'home.products'
  `;

  await sql`
    INSERT INTO site_settings (key, value) VALUES (${HOME_MARKER}, ${json({ applied: true })})
    ON CONFLICT (key) DO NOTHING
  `;
}

const APPROVED_PULSEPAY_COPY_MARKER = "copy_fixes_pulsepay_approved_copy_v1";

const APPROVED_PULSEPAY_FEATURES = [
  {
    icon: "Send",
    title: "Instant Transfer and Payments",
    description:
      "Send and receive money instantly across Nigerian bank accounts or between PulsePay wallets with zero friction.",
  },
  {
    icon: "Receipt",
    title: "Bills, Airtime & Utilities",
    description:
      "Pay electricity, cable TV, internet, airtime, and data bills in seconds with instant receipts and automated recurring schedules.",
  },
  {
    icon: "CreditCard",
    title: "Virtual Dollar Cards",
    description:
      "Issue virtual USD cards in seconds for seamless international subscriptions, global checkouts, and secure online payments.",
  },
  {
    icon: "PieChart",
    title: "Money Manager",
    description:
      "Track spending, categorize expenses, and monitor your cashflow in real time to stay in complete control of your personal finances.",
  },
  {
    icon: "Vault",
    title: "Smart Vault",
    description:
      "Automate your savings and lock away funds toward specific financial goals while managing your money effortlessly.",
  },
  {
    icon: "Sparkles",
    title: "Financial AI Assistant",
    description:
      "Get personalized financial insights and execute transfers, savings, or bill payments using natural voice and text commands.",
  },
  {
    icon: "ShieldCheck",
    title: "Financial Security and Protection",
    description:
      "Tiered identity verification, real-time transaction screening, and dual-control security protecting every account and transfer.",
  },
];

export async function applyAboutPageCopyFix(): Promise<void> {
  const sql = db();

  // Repair the persisted About hero heading, including older emphasis-marked variants.
  await sql`
    WITH candidate AS (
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
        jsonb_set(
          normalized_fields,
          '{heading}',
          to_jsonb('We build technology products. [[Then we operate them.]]'::text)
        ) AS fields
      FROM candidate
      WHERE jsonb_typeof(normalized_fields) = 'object'
        AND replace(replace(normalized_fields->>'heading', '[[', ''), ']]', '')
            LIKE 'We build technology products. Then we operate them. Then we operate them.%'
    )
    UPDATE site_sections AS section
       SET fields = corrected.fields,
           updated_at = now()
      FROM corrected
     WHERE section.key = corrected.key
       AND corrected.fields IS DISTINCT FROM section.fields
  `;

  // Keep the persisted What We Build copy aligned with the frontend fallback.
  await sql`
    UPDATE site_sections
       SET fields = jsonb_set(
         fields,
         '{body}',
         to_jsonb(replace(
           fields->>'body',
           'a Naira-native payment processing and digital banking system built for Nigerian businesses',
           'a Naira-native payment processing and digital payment system built for Nigerian businesses'
         ))
       ),
       updated_at = now()
     WHERE key = 'about.build'
       AND fields->>'body' LIKE '%a Naira-native payment processing and digital banking system built for Nigerian businesses%'
  `;
}

export async function applyApprovedPulsePayCopy(): Promise<void> {
  await applyAboutPageCopyFix();

  const sql = db();
  const existing = await sql<{ key: string }[]>`
    SELECT key FROM site_settings WHERE key = ${APPROVED_PULSEPAY_COPY_MARKER}
  `;
  if (existing.length > 0) return;

  await sql`
    UPDATE site_sections
       SET fields = jsonb_set(
         fields,
         '{subheading}',
         to_jsonb('A modern financial technology platform that makes everyday payments, money management and financial control easier.'::text)
       ),
       updated_at = now()
     WHERE key = 'portfolio.pulsepay'
  `;

  await sql`
    UPDATE site_sections
       SET fields = jsonb_set(fields, '{items}', ${json(APPROVED_PULSEPAY_FEATURES)}),
           updated_at = now()
     WHERE key = 'portfolio.pulsepay.features'
  `;

  await sql`
    UPDATE site_sections
       SET fields = jsonb_set(fields, '{items}', (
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
       )),
       updated_at = now()
     WHERE key = 'home.portfolio'
       AND fields->'items' @> '[{"url":"/portfolio/pulsepay"}]'::jsonb
  `;

  await sql`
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
         OR fields::text LIKE '%programmable spend controls%')
  `;

  await sql`
    INSERT INTO site_settings (key, value)
    VALUES (${APPROVED_PULSEPAY_COPY_MARKER}, ${json({ applied: true })})
    ON CONFLICT (key) DO NOTHING
  `;
}
