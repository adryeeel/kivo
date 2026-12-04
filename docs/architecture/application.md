# Application structure

Use these boundaries when adding code to `apps/web/src`.

| Directory       | Owns                                    |
| --------------- | --------------------------------------- |
| `app/`          | Routes, layouts and metadata routes     |
| `parts/<page>/` | Page composition and its owned features |
| `components/`   | Web-specific composition across parts   |
| `hooks/`        | Hooks shared across page parts          |
| `const/`        | Application-wide configuration and copy |
| `tests/`        | Helpers and mocks shared across suites  |

Create directories when they acquire code. Routes render page parts; layouts own shared route setup. Each `parts/<page>/page.tsx` composes the page, with a public `index.ts` for route imports. The root layout imports the shared stylesheet and reads configured metadata and language. The public route group uses `app/(public)/layout.tsx` to supply the header and preview notice for `/` and `/login`.

Keep a page's features self-contained beneath its part. At each feature root, a named main component composes its child components, and `index.ts` only exports that main component. Put child components in the feature's `components/` directory. For example, `parts/login/form/login-form.tsx` composes its fields and help dialogs from `form/components/`; `parts/home/preview/family-preview.tsx` composes its summary, expense and goal from `preview/components/`. The form also owns its validation schema and tests. Page-level layout tests stay in `parts/login/tests/`. Prefer single-word folder and file base names within an owning module. Use descriptive component exports such as `NotificationBell` from `notifications/bell.tsx`. Shared UI lives in the [UI package](ui.md). The web app owns Next.js navigation, application copy and feature data.

Dashboard destinations live directly under `parts/dashboard/`. Each destination owns its page wiring, view, actions and tests. The route files under `app/dashboard/` validate scope and filters, then render the destination's page. The shared shell owns navigation and dialogs. The preview adapter owns public sample data and keeps edits across in-app navigation. Use `@dashboard/*` for imports that reach outside the current folder within the dashboard, and use `./` for local imports. Cross-destination UI uses the owning module's public exports.

Use `@/` for imports that cross page parts, routes, features or shared source folders. Use `@kivo/*` through the package’s exports for workspace imports. Keep relative imports inside an owning module, including its private components, helpers, styles and local tests. For example, dashboard code uses `@dashboard/*` for parent-directory and cross-feature imports. A debt component can import its own helper from `@dashboard/debts/helpers/debt` and shared finance from `@dashboard/finance`.

Cross-part imports use the part’s public API. Lazy imports may bypass a barrel when eager re-export would load deferred code. Tests can import constants or schemas directly to avoid loading unrelated modules. Add `const/`, `hooks/`, `helpers/`, `scripts/` or `tests/` only when that kind of file exists.

Keep server components as the default and put client boundaries around browser behavior only. See [Code conventions](../quality/code.md) and [Test structure](../testing/structure.md).
