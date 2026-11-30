# UI package

`packages/ui` owns reusable UI shared with the application. Application-specific composition stays in the app; see [Application structure](application.md).

Before using or extending the package, inspect its [manifest](../../packages/ui/package.json) for current exports, dependencies and scripts. Follow the export targets to inspect available APIs and defaults, including icons and providers.

Consume shared UI through declared package exports. Public paths can differ from the source layout and TypeScript aliases. Add shared components under `src/components/` when needed, and use an existing wildcard export when it covers the new module; otherwise declare a suitable public path in the manifest.

Keep shared third-party UI dependencies in this package. Declare runtime dependencies here and consumer contracts in peer dependencies where appropriate. Follow [Code conventions](../quality/code.md) when deciding whether a dependency or wrapper is needed.

When changing shared styles, providers or packaging, check the consuming app's [layout](../../apps/web/src/app/layout.tsx) and [Next.js configuration](../../apps/web/next.config.ts) for affected imports, provider setup and transpilation settings. Verify public imports from the consuming app, since an internal alias alone does not establish a working package export.

Follow [Design](../design/README.md) for accessibility and visual decisions, including accessible names for icon-only controls. Choose checks using [Testing](../testing/README.md) and the package's current configuration.

## shadcn CLI

The UI package owns the `components.json` configuration for the Base Nova style, with Lucide icons. From the repository root, run `pnpm dlx shadcn@latest add <component> -c packages/ui` to install shared primitives in `packages/ui/src/components/primitive`; import them through paths such as `@kivo/ui/primitive/button`. Package-only CLI use also places app-specific blocks in the UI package, so add application-specific composition in `apps/web` instead. Base Nova provides modest corners for future CLI additions. The shared stylesheet owns Kivo’s radius and color tokens, and the app uses `next/font/google` for Public Sans and Manrope. Reapplying a preset may overwrite the font setup or icon library, so check the UI configuration and app layout afterward.

The dashboard composes the official shadcn Sidebar and Table primitives instead of maintaining its own drawer/collapse shell or clickable grid rows. The native sidebar source keeps a viewport width bound for enlarged text; feature-level layout and callbacks remain in the app.

## Charts

The UI package owns the Recharts dependency and the shadcn Chart container and tooltip in `primitive/chart`. That module also exposes the Recharts primitives used by the app through the existing UI package export. Feature components build typed chart data and format currency or dates; financial calculations remain in dashboard helpers. Use Recharts for geometry, resizing and interaction rather than a second gesture or SVG plotting implementation. The shared tooltip uses readable type, viewport-bounded wrapping and a live output, and chart surfaces retain a visible keyboard focus outline.
