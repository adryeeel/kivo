# Components and interaction

## Composition and layout

Use the repository’s shadcn components and shared defaults wherever they fit. Keep keyboard behavior, focus return and responsive control sizing in those primitives. Use Tailwind and native layout for local composition.

Keep one clear action per task. Combine related information when people use it together. Add a heading, badge or tab only when it helps people navigate, distinguish a state or act. Name actions and amounts in the language people see in the surrounding view.

Use matching hierarchy and spacing for related panels. Check the visible strokes and text against dividers and content edges, including at phone widths. A centered SVG box can still contain an off-center glyph. Validate the rendered result alongside keyboard behavior and the relevant empty, due or settled states.

## Dashboard patterns

Prefer semantic HTML. Shared components belong in [the UI package](../architecture/ui.md), while feature composition stays in the app. Add dependencies and wrappers for actual interaction requirements.

Use the shared 36px minimum height for standalone buttons, select triggers, and date fields. Calendar and password triggers match the 36px field height. Table controls and calendar grid navigation use compact variants. Menu options share the same text size as standard buttons. Secondary lines in menus use the smaller supporting text size.

Dashboard date fields use the shadcn Calendar in a Popover beside a typed date input. Expense, income and payment calendars disable dates outside the allowed period. The form submits a calendar date as `YYYY-MM-DD`, regardless of the browser’s time zone.

Appearance and Language use matching labeled Select controls in Settings. The site header uses an Appearance menu button. Light, Dark and System show the selected choice with a checkmark. System keeps its label regardless of the resolved OS theme. Choosing a mode closes the menu and returns focus to the button. The control stays disabled until hydration, while the existing theme provider initializes the page appearance.

The dashboard uses shadcn SidebarProvider, Sidebar, SidebarInset, SidebarTrigger, header/content/footer, and menu components from the UI package. The provider owns desktop collapse, mobile drawer state and the standard keyboard shortcut. The collapsed desktop rail keeps the Kivo mark, space selector, navigation and footer controls visible. Icons retain their accessible names and show tooltips on hover and keyboard focus. The mobile drawer is bounded by the viewport at enlarged text sizes.

The sidebar puts the space switcher under Spaces near the top. It lists both spaces with an icon and sharing context. Select the other space directly or open the current space’s menu to manage spaces. The active destination uses emerald text and a heavier weight without a background fill. Choosing Family or Personal updates the navigation, opens that space’s overview, and closes the mobile drawer. The breadcrumb shows the active space and current view at every viewport width.

Dashboard labels the sidebar destinations. Settings and Help & preview sit in the footer above the account menu. Settings and Help open dialogs with a blurred backdrop above the mobile drawer. The profile menu links directly to the login page. Manage or create spaces shows a short explanation and a login link. Settings includes a preview language selector. Dismissing a dialog or prompt returns focus to its trigger in the sidebar.

On phones, the dock keeps destination labels visible and highlights the current icon with a rounded background.

Panel header actions align with the title’s first line. Ghost actions offset their padded hover area so their text aligns with the panel’s content edge. A colored marker and emphasized label identify the current sidebar destination. Overview and Expenses lead both spaces, followed by Balances in Family and Savings in Personal. The remaining destinations sit in a second group with Insights last. Sidebar rows share icon/label columns and row heights, including settings and help; the scroll area reserves room for outward keyboard focus outlines.

Expense lists use shadcn Table with a header on the panel surface, even vertical header padding, centered amounts and alternating body row backgrounds and a receipt column with a chevron button labeled with the expense name and a screen-reader-only column heading. Rows are static. The receipt button opens a side Sheet on desktop and a bottom Drawer on mobile. Search, category and sort controls share a toolbar. The filtered total covers the displayed ledger. The Paid by column shows the payer first and uses the same avatar stacking as the receipt for split expenses. Accessible labels name the payer and split participants. On narrow tables, keep category badges in their column and show the payer’s name and split avatars in the receipt. The receipt groups the total, category, payer and date above the split breakdown. Participant avatars stack beside the split heading.

Supplementary contribution explanations use a small labeled info button with a shadcn Popover that opens on hover or activation. This preserves tap and keyboard access; Base UI disables Tooltip on touch devices. Keep the amount, month and agreement label visible, and put the commitment-versus-payment explanation and budget comparison in the popup. Escape dismisses the popup and keyboard dismissal restores its trigger. The contribution editor expands in place beneath the agreed amounts.

Family Expenses places the monthly summary, recurring bills and household contributions in a supporting column beside the wider one-off expense ledger on desktop. Phones stack the summary, bills, one-off expenses and contributions in that order. Personal Expenses places the monthly budget and spending by category beside the private ledger on wide screens. On phones it shows the budget, ledger and categories in that order. The debt payoff chart places estimate assumptions in an aside at wide widths and an inline disclosure below the chart at narrower widths.

Use the shadcn Accordion for related rows such as split expenses. Keep the expense and its key amounts visible in the trigger. Put the breakdown on a muted surface below it. Use Collapsible for a single explanation or inline form. The debt accrual table uses a disclosure button to open the payment breakdown in the row below. Both controls use a chevron that turns when expanded.

Chart summaries emphasize the headline amount and leave space before the legend or plot. Spending comparisons use a compact badge with an upward red arrow for higher spending or a downward green arrow for lower spending. The accessible text identifies the comparison period. Goal cards use a percentage badge for progress toward the target.

## Verification target

Give controls accessible names and visible keyboard focus. Use links for navigation and buttons for actions. Check tab order, keyboard activation, error feedback, disabled states and focus restoration when those behaviors exist. Test dialogs and menus with their real primitives rather than replacing them with mocks.

Verify narrow/wide layouts and realistic content extremes. Add loading, empty and error states only for behavior the product actually has. Browser tests and manual checks provide different evidence; report any untested assistive-technology or real-device behavior explicitly.
