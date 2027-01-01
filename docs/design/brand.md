# Brand and voice

Kivo's intended product is a mobile-first family finance app for sharing expenses and goals while keeping personal finances private. See [Product](../product/README.md) for the current scope. Its tone is clear, calm and approachable.

## Identity

The selected Balance mark uses two mirrored forms separated by a narrow space. They suggest people contributing as equals while retaining their own space. This is an intended interpretation, not a claim about what every viewer will see.

The mark is available in [SVG](../../apps/web/public/brand/kivo-mark.svg). Render the name as text beside it in Manrope. The app also supplies browser and Apple touch icons.

The Balance mark and browser icons use emerald-700 (`#007a55`), matching the light action color. Dark actions use the muted emerald and dark foreground defined by the theme. The browser icon uses a white mark on a green tile so it stays visible on dark tabs. Shared color values live in the [theme stylesheet](../../packages/ui/src/styles/global.css). Do not rely on color alone to convey financial status.

## Visual direction

Use quiet neutral surfaces, clear hierarchy and precise alignment to make family finances easy to read. Give each section a distinct job: the month’s spending position, recent activity, household obligations or longer-term goals. Let one monthly summary lead the overview; use spacing and separators to organize supporting details. Keep Manrope headings and Public Sans body text, with aligned tabular figures for comparable amounts.

Use emerald for actions, progress, the current destination and financial signals. Keep routine surfaces and inactive navigation quiet. Use the landscape illustrations on entry screens, the spending and balance summaries and savings goals to connect the product to what families are saving for. Prefer useful recorded details and grounded observations over decorative charts, repeated totals or extra panels. Preserve the distinction between monthly expenses, all-time balances and contribution agreements. See [Visual values](tokens.md) for the implemented theme and component treatment.

[Site constants](../../apps/web/src/const/site.ts) supply the configured name and description. The [design workflow](workflow.md) guides future design decisions.
