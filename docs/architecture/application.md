# Application structure

Use these boundaries when adding code to `apps/web/src`.

| Directory       | Owns                                    |
| --------------- | --------------------------------------- |
| `app/`          | Routes, layouts and metadata routes     |
| `parts/<page>/` | Page composition and its owned features |
| `components/`   | Components shared across page parts     |
| `hooks/`        | Hooks shared across page parts          |
| `const/`        | Application-wide configuration and copy |
| `tests/`        | Helpers and mocks shared across suites  |

Create directories when they acquire code. Routes render page parts; layouts own shared route setup. Each `parts/<page>/page.tsx` composes the page, with a public `index.ts` for route imports. The root layout imports the shared stylesheet and reads configured metadata and language.

Keep a page's features self-contained beneath its part. At each feature root, a named main component composes its child components, and `index.ts` only exports that main component. Put child components in the feature's `components/` directory. For example, `parts/login/form/login-form.tsx` composes its fields and help dialogs from `form/components/`; `parts/home/preview/family-preview.tsx` composes its summary, expense and goal from `preview/components/`. The form also owns its validation schema and tests. Page-level layout tests stay in `parts/login/tests/`. Shared controls remain in the UI package rather than being copied into a part.

The dashboard root wires data, mutations and view selection. Its layout feature owns shell state and composes the sidebar, header, settings, preview help and sign-in features through their public exports. The toolbar owns view actions and month selection; sidebar children remain with the sidebar feature. Keep interaction state beside its UI rather than accumulating page-local controls in a root `components/` directory.

Use `@/` for imports that cross page parts, routes, features or shared source folders. Use `@kivo/*` through the package’s exports for workspace imports. Keep relative imports inside an owning module, including its private components, helpers, styles and local tests. For example, a dashboard debt component imports its own helper from `../helpers/debt` and the dashboard’s shared finance helper from `@/parts/dashboard/helpers/finance`.

Cross-part imports use the part’s public API. Lazy imports may bypass a barrel when eager re-export would load deferred code. Tests can import constants or schemas directly to avoid loading unrelated modules. Add `const/`, `hooks/`, `helpers/`, `scripts/` or `tests/` only when that kind of file exists.

Keep server components as the default and put client boundaries around browser behavior only. See [Code conventions](../quality/code.md) and [Test structure](../testing/structure.md).
