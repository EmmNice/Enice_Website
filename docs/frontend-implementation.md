# Frontend implementation notes

## Public-site themes

- The public site defaults to light mode.
- `public/theme-init.js` runs before the React bundle and restores `enice-site-theme` from local storage, preventing a flash of the wrong theme.
- `src/components/site/header/ThemeToggle.tsx` updates the root theme class, browser color scheme, and theme-color metadata.
- The Website Manager under `/office-dc5zk6` remains light independently of the public-site preference.

## Public navigation

- `src/components/site/navigation.ts` is the built-in navigation source: Home, Products, Company, and Resources.
- `src/components/site/SiteHeader.tsx` owns header state and layout.
- `src/components/site/header/NavigationMenus.tsx` contains desktop dropdown and mobile drawer behaviour.
- The fixed header has a matching spacer in the header fragment so page content is not obscured. The scrolled state adds the stronger blurred surface.
- CMS-provided navigation is still supported. Home is added when a CMS navigation configuration omits it.

## Component boundaries introduced

- `src/components/site/about/content.ts` holds About-page editorial data separately from route composition.
- `src/components/site/docs/DocsPrimitives.tsx` holds reusable documentation primitives and the shared API base/navigation data.
- `src/components/site/contact/ContactField.tsx` and `field-styles.ts` hold the reusable contact form field and its shared treatments.
- `src/components/admin/AdminNavigation.tsx` holds the Website Manager command palette, sidebar navigation, brand and account menu. `AdminShell.tsx` retains the authentication/permission gate and responsive shell frame.

These extractions are presentational or organizational. They do not change CMS permissions, session handling, API contracts, database access, or server-side handlers.

## Local API bridge

The Vite development bridge now maps `/api/waitlist` to the existing `api-src/waitlist.ts` handler. The existing `/api/contact`, `/api/ping`, `/api/cms/*`, and `/api/site/*` routes remain mapped to their existing handlers. No handler source was modified.
