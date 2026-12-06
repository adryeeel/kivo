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

Create directories when they acquire code. Routes render page parts; layouts own shared route setup. Each `parts/<page>/page.tsx` composes the page, with a public `index.ts` for route imports. The root layout imports the shared stylesheet and reads configured metadata and language. The public route group uses `app/(public)/layout.tsx` to supply the header and preview notice for `/`. The auth routes at `app/(auth)/signin/` and `app/(auth)/signup/` render `/signin` and `/signup` through the shared composition in `parts/auth/`.

Keep a page's features self-contained beneath its part. At each feature root, a named main component composes its child components, and `index.ts` exports the component and the feature’s public API. Put child components in the feature's `components/` directory. For example, `parts/auth/signin/` owns its sign-in form, validation, password-recovery dialog, and tests. `parts/auth/signup/` owns invite verification and account-form validation. The shared fields and layout tests live directly under `parts/auth/`. `parts/home/preview/family-preview.tsx` composes its summary, expense, and goal from `preview/components/`. Prefer single-word folder and file base names within an owning module. Use descriptive component exports such as `NotificationBell` from `notifications/bell.tsx`. Shared UI lives in the [UI package](ui.md). The web app owns Next.js navigation, application copy and feature data.

When interaction logic makes a component harder to follow, move the state, effects, and event handlers into `hooks/` inside the owning feature. Put independently testable parsing, validation, and calculations in that feature’s `helpers/` or an existing domain module that owns the rules. A hook can call those helpers and coordinate the result with UI state or callbacks. Keep the rendering and simple bindings in the component.

## Dashboard ownership

Dashboard destinations live directly under `parts/dashboard/`. Each destination owns its page wiring, view, actions and tests. The routes under `app/(dashboard)/[spaceId]/` validate scope and filters, then render the destination. The shared shell owns navigation and dialogs. Group related parts under a named feature folder once they work together as a unit, as in [Expenses recurring bills](../../apps/web/src/parts/dashboard/expenses/recurring-bills). Keep those parts at their nearest shared owner.

Use `@dashboard/*` for dashboard entry points and relative imports for private files within their owner. Cross-destination UI imports through its owner's `index.ts`. For example, Overview imports goal cards from `@dashboard/goals` so Goals can change its internal component layout without changing callers. Use named, framework-independent entry points for calculations and types shared with other destinations or server code, such as `@dashboard/debts/summary` and `@dashboard/debts/model`. Keep private components and helpers inside their owner. Lazy imports may bypass a barrel when eager re-exports would load deferred code. Tests may import internals directly when testing them in isolation.

Keep shared dashboard data types in [the dashboard model](../../apps/web/src/parts/dashboard/model.ts). Put feature rules with their owner, such as expense splits in Expenses and balance calculations in Balances. Reserve `dashboard/utils/` for reusable operations independent of feature rules and preview state, such as money formatting and calendar-month helpers. Add folders when they acquire code.

The [preview adapter](../../apps/web/src/parts/dashboard/preview) owns loading the sample snapshot and keeping edits across in-app navigation. The [product architecture](../product/architecture.md) owns the planned API and authoritative financial boundaries. Introduce API contracts or shared financial packages when they have real callers.

Use `@/` to cross app-level modules and `@kivo/*` through the declared package exports. Cross-part imports use the part's public API.

Keep server components as the default and put client boundaries around browser behavior only. See [Code conventions](../quality/code.md) and [Test structure](../testing/structure.md).
