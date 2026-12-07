# cache

A [Beast](https://www.npmjs.com/package/beast-tsrx) project powered by
[TSRX](https://tsrx.dev/) and [Octane](https://octanejs.dev/).

```bash
bun install
bun run dev
```

Stockroom includes a sample metal fabrication catalog. Add or edit items,
quantities, and per-unit market and sell prices in USD. Use List to scan
the catalog or Swipe to browse items one at a time.

Changes are saved in the current browser. The app follows the system light
and dark preference.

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

Start the development server with `STOCKROOM_DEVTOOLS=1 bun run dev` to enable the Beast overlays.

- Beast Devtools: press **Alt+Shift+D** while the dev server runs. Octane profiling is enabled only in development.
- Beast Page Builder: press **⌘B / Ctrl+B** while the dev server runs. Creating routes requires a TanStack router and an app shell with an Outlet; this starter does not create those automatically.
- Beast UI: `bun run beast-ui add button` copies editable components into `src/components/ui`. Tailwind CSS v4 and the `@/*` alias are already configured.
- Beast icons: import `{ Icon }` from `@/lib/icons`. Add SVGs to `src/lib/icons/svg`, then run `bun run icons:build`. Check generated output with `bun run icons:check`.

Setup commands (the builder runs these after installation; run them yourself with `--no-install`):

```sh
bun install
bun run beast-ui init --package-manager bun
bun run beast-ui icons init --framework beast
```
