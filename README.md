# cache

A [Beast](https://www.npmjs.com/package/beast-tsrx) project powered by
[TSRX](https://tsrx.dev/) and [Octane](https://octanejs.dev/).

```bash
bun install
bun run dev
```

Select **Get Started** or **Inventory** and sign in with Google. Stockroom opens
`/overview` after sign-in and when you visit the home page with an active session.
Overview shows warehouse totals, the five largest categories by unit count,
and the five items with the fewest units left. Configure the hosting server
to serve `index.html` for `/overview`, `/inventory`, and `/settings`. These routes
share a dashboard layout so the sidebar and header stay mounted during navigation.
Existing `?page=settings` bookmarks open `/settings`.

Select **Inventory** in the sidebar to open **Main warehouse** with your
existing inventory and sample metal fabrication catalog. Select **Add warehouse**
to create an empty warehouse. Each warehouse has its own settings, viewer
list, and stock totals. Bookmark the selected warehouse URL to return to it.

Add or edit items,
quantities, and per-unit market and sell prices. Use List to scan
the catalog or Swipe to browse items one at a time.

Inventory edits are saved in the current browser. The app follows your system
theme until you use the **Dark mode** switch in the footer. Stockroom remembers
your choice in the current browser.

Sign in and open **Settings** from the account popover to set the warehouse type,
currency, and address for your account. Convex stores the settings, and the
currency setting formats the stored amounts.

Firebase handles Google sign-in. Set `FIREBASE_PROJECT_ID` on the Convex
deployment to the same project ID as `PUBLIC_FIREBASE_PROJECT_ID` in the frontend.
The frontend uses `CONVEX_URL` from `convex dev` for local development. Set
`PUBLIC_CONVEX_URL` to the intended deployment URL when building for hosting.

**Invite viewer** grants a verified email read-only access. Copy the viewer link
or open an email draft to share it. The first invitation publishes a copy of the
saved warehouse details and current inventory. Use **Publish updates** to refresh
that copy and **Remove** to revoke a viewer's access.

Run the type check and production build with:

```bash
bun run check
```

Use `scope` when setup belongs to an exact child position instead of the whole
component:

```btsx
scope
  setup const label = "Owned by this child";
  p #{label}
```

Octane signals need no build option. Import `octane/signals` in a module to
enable native signal reads there:

```btsx
import { createScope } from "octane/signals"
```

Record application changes in [CHANGELOG.md](CHANGELOG.md).

Node compiler builds require `@tsrx/oxc@0.24.0`, included explicitly in the
starter. The TSRX type-checking plugin is pinned to `0.7.15`.

## Selected stack

- Bundler: rsbuild
- UI: base-ui (@octanejs/base-ui)
- Styling: Tailwind CSS v4

```ts
import { Button } from "@octanejs/base-ui/button";
```

## Optional tools

- Beast DevTools: click the **Beast** button or press **Alt+Shift+D** while the dev server runs. Octane profiling is enabled only in development.
- Beast Page Builder: press **⌘B / Ctrl+B** while the dev server runs. Creating routes requires a TanStack router and an app shell with an Outlet; this starter does not create those automatically.
- Beast UI: `bun run beast-ui add button` copies editable components into `src/components/ui`. Tailwind CSS v4 and the `@/*` alias are already configured.
- Beast icons: import `{ Icon }` from `@/lib/icons`. Add SVGs to `src/lib/icons/svg`, then run `bun run icons:build`. Check generated output with `bun run icons:check`.

Setup commands (the builder runs these after installation; run them yourself with `--no-install`):

```sh
bun install
bun run beast-ui init --package-manager bun
bun run beast-ui icons init --framework beast
```
