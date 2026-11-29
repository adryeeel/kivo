# Components and interaction

Prefer semantic HTML. Shared components belong in [the UI package](../architecture/ui.md), while feature composition stays in the app. Add dependencies and wrappers for actual interaction requirements.

Appearance uses one labeled menu button showing the selected preference. Light, Dark and System are exclusive radio choices with a selected checkmark; System remains labeled System regardless of the resolved OS theme. Choosing a mode closes the menu and returns focus to the button. The control stays disabled until hydration, while the existing theme provider initializes the page appearance.

The dashboard space switcher is a menu button that includes the active space and its sharing context. Family and Personal are radio choices with one checked item; choosing a space updates the contextual navigation and opens its overview. Keyboard dismissal returns focus to the switcher. The breadcrumb toolbar includes a sidebar toggle and vertical separator: it collapses or expands the desktop sidebar, and opens the navigation drawer on phones. Collapsing the sidebar preserves the active view and workspace. On phones, switching spaces keeps the drawer open so the next destination remains available.

Dashboard settings and Help & preview sit at the bottom of the sidebar above the avatar account menu. The account menu repeats the member identity in its header and exposes Account, which opens the existing sign-in form in a dialog. Dashboard settings remains only in the footer. The account menu opens beside the avatar when space permits and falls back above it on narrow screens. Settings exposes the existing appearance preference and read-only regional details for the active workspace. The sign-in dialog reuses the login form, validation, password visibility and account-help dialogs. Profile editing and security settings remain unavailable until accounts are connected. Opening settings or sign-in from the mobile drawer closes the drawer; dismissal returns focus to the header’s sidebar button when the original trigger is no longer mounted. Menu dismissal must not steal focus back from a newly opened dialog.

Panel header actions align with the title’s first line. Ghost actions offset their padded hover area so their text aligns with the panel’s content edge. Sidebar rows share icon/label columns and row heights, including settings and help; the scroll area reserves room for outward keyboard focus outlines.

Supplementary contribution explanations use a small labeled info button with a shadcn Popover that opens on hover or activation. This preserves tap and keyboard access; Base UI disables Tooltip on touch devices. Keep the amount, month and agreement label visible, and put the commitment-versus-payment explanation and budget comparison in the popup. Escape dismisses the popup and keyboard dismissal restores its trigger.

## Verification target

Give controls accessible names and visible keyboard focus. Use links for navigation and buttons for actions. Check tab order, keyboard activation, error feedback, disabled states and focus restoration when those behaviors exist. Test dialogs and menus with their real primitives rather than replacing them with mocks.

Verify narrow/wide layouts and realistic content extremes. Add loading, empty and error states only for behavior the product actually has. Browser tests and manual checks provide different evidence; report any untested assistive-technology or real-device behavior explicitly.
