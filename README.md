# Support Ticket Dashboard

A focused React (JavaScript) support ticket triage dashboard featuring an in-memory asynchronous mock API, status filtering, keyboard-accessible controls, predictable first-save failure simulation, and safe retry recovery.

## Tech Stack

- **React 19 + Vite** (pure JavaScript — `.jsx` / `.js`)
- **CSS Modules + CSS Custom Properties** (zero external UI or CSS runtime bloat)
- **Vitest + React Testing Library + `@testing-library/user-event`**
- **ESLint 10** (`eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`)

---

## Starting Data

Loaded asynchronously via [`src/api/ticketsApi.js`](src/api/ticketsApi.js) (`~420ms` simulated latency):

| ID | Title | Initial Status |
| :--- | :--- | :--- |
| `#101` | Invoice PDF fails to download | `Open` |
| `#102` | Update billing contact | `In progress` |
| `#103` | Duplicate confirmation email | `Resolved` |

---

## How to Run Locally

**Prerequisites:** Node.js 20+ and npm.

```bash
git clone <your-repo-url>
cd support-ticket-dashboard
npm install
npm run dev
```

Open the local URL printed by Vite (by default `http://localhost:5173`).

### Available Scripts

| Command | Purpose |
| :--- | :--- |
| `npm run dev` | Start Vite development server |
| `npm test` | Run all 5 Vitest + Testing Library integration tests |
| `npm run lint` | Run ESLint across `src/` |
| `npm run build` | Build the production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |

---

## Reproducing the Failed Save & Verifying Retry

The mock API in [`src/api/ticketsApi.js`](src/api/ticketsApi.js) deterministically rejects the **first save attempt** per session (or after clicking **Reset demo**), without mutating the in-memory store.

1. Start the app (`npm run dev`). You will briefly see the loading skeleton (`Loading support tickets from mock API…`) before tickets `#101`, `#102`, and `#103` appear.
2. Confirm the header indicator reads **`1st save armed to fail`**.
3. Select the **`Open`** filter button — only ticket **`#101`** (`Invoice PDF fails to download`) is shown.
4. Change ticket `#101`'s status dropdown from **`Open`** to **`Resolved`** (or **`In progress`**).
5. **Observe the failed-save handling**:
   - After `~420ms`, the save rejects and the header indicator switches to **`Retry / saves ready`**.
   - An inline `role="alert"` banner appears inside ticket `#101`:
     `Could not save "Resolved" — saved status remains "Open".`
   - Both the saved status badge **and** the `<select>` control still display **`Open`**.
   - Ticket `#101` stays visible under the **`Open`** filter because its last successfully saved status has not changed.
6. **Verify retry & filter update**:
   - Click (or press `Enter` / `Space` on) **`Retry "Resolved"`**.
   - The retry succeeds after `~420ms`. Ticket `#101` updates to **`Resolved`**, moves out of the **`Open`** list, filter counts update (`Open 0`, `Resolved 2`), and the **`No tickets with status "Open"`** empty state appears (moving keyboard focus safely to **`Show all tickets`**).
   - Click **`Show all tickets`** (or the **`Resolved`** filter) to confirm `#101` now shows **`Resolved`** in both its badge and dropdown.
7. Click **`Reset demo`** in the top-right header anytime to restore the original three tickets and re-arm the first-save failure without reloading the page.

---

## Keyboard Navigation

Every interactive control works without a mouse:

| Control | Keys | Behavior |
| :--- | :--- | :--- |
| Status filter bar (`All`, `Open`, `In progress`, `Resolved`) | `Tab` / `Shift+Tab`, `ArrowLeft` / `ArrowRight`, `Home` / `End` | Moves across filters, activates with `Enter` / `Space` or arrow keys, exposes `aria-pressed` |
| Ticket status selector (`<select>`) | `Tab`, `ArrowUp` / `ArrowDown`, `Enter` / `Space` | Opens and selects a new status; disabled only on the row currently saving |
| Inline error actions (`Retry "..."`, `Dismiss`) | `Tab`, `Enter` / `Space` | Retries the exact failed target status or dismisses the alert |
| Empty filter recovery (`Show all tickets`) | `Tab`, `Enter` / `Space` | Automatically receives focus when a keyboard retry filters out the last visible ticket |

---

## Project Structure

```text
src/
├── api/
│   └── ticketsApi.js             # In-memory mock API, ~420ms delay, deterministic 1st-save failure
├── hooks/
│   └── useTickets.js             # Ticket state, per-row saving/error maps, retry, epoch guard, aria-live
├── components/
│   ├── Icons.jsx                 # Crisp geometric inline SVG icons
│   ├── StatusBadge.jsx           # Saved status pill badge
│   ├── StatusFilterBar.jsx       # Keyboard-accessible status filter group with live counts
│   ├── TicketList.jsx            # Ledger header, loading skeleton, empty filter state, load error state
│   └── TicketRow.jsx             # Ticket row, controlled <select>, inline role="alert" retry/dismiss
├── test/
│   └── setup.js                  # Vitest + jest-dom setup
├── App.jsx                       # Dashboard layout, header demo controls, focus restoration
├── App.test.jsx                  # 5 integration tests covering all core & edge-case flows
├── index.css                     # Design tokens, typography, :focus-visible, reduced-motion support
└── main.jsx                      # React root entry
```

---

## Key Engineering Decisions

- **Committed status stays visible on error**: `tickets` state only updates after `updateTicketStatus()` resolves. In-flight saves (`savingById`) and failed updates (`failedById`) are tracked independently per ticket ID so a failure on one row keeps its last saved status visible and never locks or interferes with other rows.
- **Stale async protection**: An incrementing `requestEpochRef` inside [`src/hooks/useTickets.js`](src/hooks/useTickets.js) discards stale in-flight responses if **Reset demo** is triggered mid-request.
- **Focus restoration on filter eviction**: When a keyboard-triggered retry moves the last visible ticket out of an active status filter (unmounting the `Retry` button), focus is moved explicitly to **Show all tickets** (or the active filter button) rather than falling back to `document.body`.

---

## What I Would Finish Next (Beyond the 75-Minute Scope)

- **Search & sorting**: Filter tickets by ID or title keyword and sort by ID or status.
- **URL query-param persistence**: Sync the active filter (e.g., `?status=open`) with `URLSearchParams` so refreshes preserve the current view.
- **Persistent storage / backend integration**: Persist changes across reloads via `localStorage` or connect to a REST API with optimistic locking / ETags.
- **Cross-browser E2E tests**: Add Playwright tests covering mobile (`375px`) and desktop keyboard flows.

---

## AI Tools Used & What I Checked Myself

- **How AI tools were used**: Used AI assistance to scaffold the React + Vite JavaScript setup, structure CSS Module tokens and responsive styles, draft the `useTickets` hook and component code, write the initial Vitest + Testing Library integration suite, and organize this README.
- **What I verified myself**:
  - Walked through [`src/api/ticketsApi.js`](src/api/ticketsApi.js) and [`src/hooks/useTickets.js`](src/hooks/useTickets.js) to verify the deterministic first-save failure, committed-status preservation on failure, retry payload handling, and filter updates after retry.
  - Tested the full flow manually in the browser (mouse and keyboard-only via `Tab`, `Arrow` keys, `Enter`, and `Space`): loading skeleton, status filtering, first-save error banner, preserved `Open` status, retry transition into the `Open` empty state, `Dismiss`, and `Reset demo`.
  - Verified all automated checks locally: `npm test` (5/5 passing), `npm run lint` (0 errors/warnings), and `npm run build` (clean production bundle).
