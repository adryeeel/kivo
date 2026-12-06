# Testing

Choose checks by what can break.

| Boundary                          | Evidence                                                       |
| --------------------------------- | -------------------------------------------------------------- |
| Pure application logic            | Vitest with the shared base config                             |
| React interaction and layout      | Vitest browser config, Playwright Chromium and real components |
| Framework resolution and metadata | Production build and targeted runtime checks                   |
| Container packaging               | Docker smoke check                                             |
| Documentation                     | Formatting, local links and source accuracy                    |

`pnpm turbo run test:check` runs package tests. `apps/web` runs pure logic in a Node project and interactions in a Browser Mode project. `packages/ui` uses Browser Mode for component and presentation tests. Tests stay at their owning boundary: app suites cover feature behavior and page composition; UI suites cover shared primitives. The shared configuration permits packages without tests.

Use the [everyday commands](../getting-started.md#everyday-commands) to run or watch tests and install Chromium.

Run targeted tests during iteration, then checks appropriate to the combined change. Use `pnpm --filter web test:check --project unit` for pure logic and `pnpm --filter web test:check --project "browser*"` for Browser Mode. Inspect selected Turbo tasks; a cached pass is not a new execution. Tests should protect behavior and errors, without duplicating implementation or testing a trivial wrapper.

For the auth and dashboard route smoke suites, build and start the web app with `pnpm --filter web build` and `pnpm --filter web start`. With Chromium installed, run `pnpm --filter web exec node --test tests/auth-routes.mjs tests/dashboard-routes.mjs`. Set `KIVO_TEST_URL` when the server uses a different address. The suites exercise real Next.js routes and browser history.

Read [Structure](structure.md), [Assertions](assertions.md) and [Browser pitfalls](browser.md) when authoring suites.
