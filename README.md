# OfficialRecordsXpress (ORX) — prototype

Clickable prototype of the ORX back-office for Utah County Clerk & Auditor, built on the ApostilleXpress design system.

## Pages

| File | Page |
| --- | --- |
| `index.html` | Redirects to the login page |
| `shell.html` | Persistent app shell: sidebar mounts once; pages load in the content frame (`shell.html#page.dc.html`) |
| `signature-administration.html` | Placeholder ("Design in progress"); redirects into `shell.html` when opened alone |
| `e-register-verify.html` | Placeholder ("Design in progress"); redirects into `shell.html` when opened alone |
| `login.dc.html` | Log in, forgot password, code check, new password, success |
| `dashboard.dc.html` | Dashboard with date-range picker and live stat cards |
| `certificate-orders.dc.html` | Certificate Orders with per-column checkbox filters and sorting. Click a row for Certificate Details (Document Details, Customer Details, mailing or digital recipients, an Activity stepper). The header actions (View Certificate, Download Delivery Form for paper orders, and Revoke Certificate in the ⋯ menu) come from `PageActions.dc.html`. View Certificate opens a two-pane review modal: collapsible details on the left, a pannable and zoomable certificate preview on the right. Status tabs: All, Issued, Reissued, Revoked, Errors. Certificate Details has two layouts — press ⌘ ⇧ P (Ctrl ⇧ P on Windows) to open the Preview control and switch between Version 1 and Version 2. Queued apostille orders can be sent on their own with **Process Order**; the ⋯ menu also has **Resend Email** |
| `apostille-queue.dc.html` | Apostille Queue: affirm signature, select, process, snooze (menu follows the default in Platform Settings). Page-level tabs for **Order Queue** and **Batch History**; inside each, a Paper / Digital button group filters the table. Each view has search and per-column filters. Click an order to open it, or a batch to open its overview |
| `batch-order.dc.html` | Order Overview for a processed batch: batch details and a paginated sub-orders table (format and status match Certificate Details). Shows "Download All Delivery Forms (N)" when the batch has paper orders. Opens from a batch in Processed Batches (`batch-order.dc.html#<batch id>`); not in the sidebar |
| `reports-reconciliation.dc.html` | Reports & Reconciliation with per-column filters and CSV export |
| `audit-log.dc.html` | Audit Log with expandable rows and CSV export |
| `PageActions.dc.html` | Reusable page-actions row: one primary button, secondary buttons, and a ⋯ More actions menu (keyboard accessible) with destructive actions that open a Keep / confirm dialog |
| `email-certificate-digital.html`, `email-certificate-paper.html` | Send-ready HTML emails (600px, inline styles) telling a couple their digital or paper marriage certificate is ready. Replace the sample names, links and contact address before sending |
| `settings.dc.html` | Platform Settings (queue defaults, notifications) |
| `profile.dc.html` | My Profile (personal details, security, sessions) |

## Number formats

| # | Number | Issued by | Format | Example |
| --- | --- | --- | --- | --- |
| 1 | Marriage License Number | Utah County | 6 digits | 385440 |
| 2 | UTC Order Number | Utah County (DOP) | 6 digits | 105461 |
| 3 | ORX Order Number | ORX | UT- + UTC order number | UT-105461 |
| 4 | Certificate URLN | ORX | UTC- + 9 digits | UTC-482913076 |
| 5 | Batch # = CA Order # | ORX / CA (Lt. Governor) | UT- + 13 digits | UT-1763596805921 |
| 6 | CA Sub-Order # | CA (Lt. Governor) | Batch # + _000n | UT-1763596805921_0001 |
| 7 | Apostille Number | CA (Lt. Governor) | UT-XXXX-XXXX-XXXX | UT-2611-3000-4571 |

## Running locally

All paths are relative and there is no build step. Serve the folder with any static server and open `index.html` (sign in → `shell.html`). The pages must be served over HTTP; opening them from `file://` will not work:

```sh
npx serve .
```

## GitHub Pages

The `.nojekyll` file is included. In the repository settings choose **Pages → Deploy from a branch → main / (root)**. The site opens at `/index.html`.

## Folders

- `ds/` — ApostilleXpress design system bundle, tokens and styles (loaded by every page)
- `assets/` — ORX logo files
- `sidebar-pre.js` — pre-paints the sidebar when a page is opened standalone (hidden inside `shell.html`)
- `ax-map.js` — map/chart helpers used by the dashboard
- `flags.js` — prototype flags for login error states (bump `?v=` in `login.dc.html` when edited)
- `support.js` — runtime for the `.dc.html` pages

## Repository notes

- `uploads/` and `_ds/` are working folders and are git-ignored. `ds/` is the copy the pages load and must be committed.
- `LICENSE` is a proprietary "all rights reserved" notice; replace it if you want to open-source the project.
- To publish: `git init && git add . && git commit -m "Initial commit"`, then add your remote and push.

## Notes

- Order numbers are shared across Dashboard, Apostille Queue, Reports and Certificate Orders; clicking an order row anywhere opens it at `certificate-orders.dc.html#order=<number>` (inside `shell.html` this is handled by a message to the shell).
- Below 900px wide the sidebar collapses to the icon rail automatically.
- When the sidebar is collapsed, hovering or keyboard-focusing an icon shows its name as a tooltip.
- All data is sample data; nothing is sent to a server.
- Bootstrap Icons load from the jsDelivr CDN, so an internet connection is needed for icons.
- Settings, profile changes and processed batches are kept in the browser's local storage (`orx-settings2`, `orx-batches`).
- Sub-order rows on the batch overview page are generated sample data derived from the seven sample orders.
