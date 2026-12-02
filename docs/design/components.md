# Components and interaction

Prefer semantic HTML. Shared components belong in [the UI package](../architecture/ui.md), while feature composition stays in the app. Add dependencies and wrappers for actual interaction requirements.

Select triggers, select options and dropdown menu labels share the same text size as standard buttons. Secondary lines in menus use the smaller supporting text size.

Dashboard date fields use the shadcn Calendar in a Popover beside a typed date input. Expense, income and payment calendars disable dates outside the allowed period. The form submits a calendar date as `YYYY-MM-DD`, regardless of the browser’s time zone.

Appearance uses one labeled menu button showing the selected preference. Light, Dark and System are exclusive radio choices with a selected checkmark; System remains labeled System regardless of the resolved OS theme. Choosing a mode closes the menu and returns focus to the button. The control stays disabled until hydration, while the existing theme provider initializes the page appearance.

The dashboard uses shadcn SidebarProvider, Sidebar, SidebarInset, SidebarTrigger, header/content/footer, and menu components from the UI package. The provider owns desktop collapse, mobile drawer state and the standard keyboard shortcut. The collapsed desktop rail keeps the Kivo mark, space selector, navigation and footer controls visible. Icons retain their accessible names and show tooltips on hover and keyboard focus. The mobile drawer is bounded by the viewport at enlarged text sizes.

The dashboard space switcher is a raised button below the sidebar navigation and above the footer divider. It includes the active space, a space icon and its sharing context. Family and Personal are radio choices with one checked item; choosing a space updates the contextual navigation and opens its overview. The Manage or create spaces option opens the sign-in dialog. Keyboard dismissal returns focus to the switcher, or to the sidebar toggle when the mobile drawer closes. The breadcrumb toolbar includes a sidebar toggle and vertical separator: it collapses or expands the desktop sidebar, and opens the navigation drawer on phones. Collapsing the sidebar preserves the active view and workspace. On phones, switching spaces keeps the drawer open so the next destination remains available.

Settings and Help & preview sit at the bottom of the sidebar above the avatar account menu. The account menu repeats the member identity in its header and exposes Account, which opens the existing sign-in form in a dialog. Settings remains only in the footer. The account menu opens beside the avatar when space permits and falls back above it on narrow screens. Settings exposes the existing appearance preference and read-only regional details for the active workspace. The sign-in dialog reuses the login form, validation, password visibility and account-help dialogs. Profile editing and security settings remain unavailable until accounts are connected. Opening settings or sign-in from the mobile drawer closes the drawer; dismissal returns focus to the header’s sidebar button when the original trigger is no longer mounted. Menu dismissal must not steal focus back from a newly opened dialog.

On phones, the dock keeps destination labels visible and highlights the current icon with a small circular indicator.

Panel header actions align with the title’s first line. Ghost actions offset their padded hover area so their text aligns with the panel’s content edge. A colored marker and tinted row identify the current sidebar destination. Sidebar rows share icon/label columns and row heights, including settings and help; the scroll area reserves room for outward keyboard focus outlines.

Expense lists use shadcn Table with a header on the panel surface, even vertical header padding, centered amounts and alternating body row backgrounds and a receipt column with a chevron button labeled with the expense name and a screen-reader-only column heading. Rows are static. The receipt button opens a side Sheet on desktop and a bottom Drawer on mobile. Search and category filters share a toolbar with matching control heights. The Paid by column shows the payer first and uses the same avatar stacking as the receipt for split expenses. Accessible labels name the payer and split participants. On narrow tables, keep category badges in their column and show the payer’s name and split avatars in the receipt. The receipt groups the total, category, payer and date above the split breakdown. Participant avatars stack beside the split heading.

Supplementary contribution explanations use a small labeled info button with a shadcn Popover that opens on hover or activation. This preserves tap and keyboard access; Base UI disables Tooltip on touch devices. Keep the amount, month and agreement label visible, and put the commitment-versus-payment explanation and budget comparison in the popup. Escape dismisses the popup and keyboard dismissal restores its trigger. The contribution editor expands in place beneath the agreed amounts.

Family Expenses places the monthly summary, recurring bills and household contributions in a supporting column beside the wider one-off expense ledger on desktop. Phones stack the summary, bills, one-off expenses and contributions in that order. The Personal Budget pairs the monthly plan with a spending-by-category card. The debt payoff chart places estimate assumptions in an aside at wide widths and an inline disclosure below the chart at narrower widths.

Use the shadcn Accordion for related rows such as split expenses. Keep the expense and its key amounts visible in the trigger. Put the breakdown on a muted surface below it. Use Collapsible for a single explanation or inline form. The debt accrual table uses a disclosure button to open the payment breakdown in the row below. Both controls use a chevron that turns when expanded.

Chart summaries emphasize the headline amount and leave space before the legend or plot. Spending comparisons use a compact badge with an upward red arrow for higher spending or a downward green arrow for lower spending. The accessible text identifies the comparison period. Goal cards use a percentage badge for progress toward the target.

## Verification target

Give controls accessible names and visible keyboard focus. Use links for navigation and buttons for actions. Check tab order, keyboard activation, error feedback, disabled states and focus restoration when those behaviors exist. Test dialogs and menus with their real primitives rather than replacing them with mocks.

Verify narrow/wide layouts and realistic content extremes. Add loading, empty and error states only for behavior the product actually has. Browser tests and manual checks provide different evidence; report any untested assistive-technology or real-device behavior explicitly.
