# PR Triage — best-per-feature

Generated from local clone analysis on 2026-06-08. Base = `origin/main` @ `b95f966` (2026-05-27).

**How to read this:** 68 open branches collapse to ~20 distinct features. For each feature I recommend **one winner** to merge and the rest to **close as duplicate**. Winners are *candidates* — I will run `yarn lint && yarn test && yarn build` on each before actually merging (per CLAUDE.md pre-commit checklist). Anything touching RLS, migrations, or auth gates is marked **REVIEW** and will NOT be auto-merged — it waits for you.

> ⚠️ Branch ≠ open PR. Once the GitHub connector is live I'll reconcile each branch to its PR number and silently skip any that are already closed.

---

## A. Already merged into main / behind — close PR + delete branch (12)

These have zero commits ahead of `main`. Safe to close.

| Branch | Note |
|---|---|
| claude/keen-newton-DGbDJ | merged/behind |
| claude/keen-newton-q2NtI | merged/behind |
| claude/vigilant-cannon-46JZn | merged/behind |
| claude/vigilant-cannon-hbeef | merged/behind |
| routine/todos-2026-05-06-on-this-day-birthday-reminder-emails | merged/behind |
| routine/todos-2026-05-13-guided-story-prompts | merged/behind |
| routine/todos-2026-05-14-guided-story-prompts | merged/behind |
| claude/vigilant-cannon-YMUlW | merged/behind — **your branch**, confirm |
| claude/vigilant-cannon-jGNyW | merged/behind — **your branch**, confirm |
| codex-update-agents-workflows | merged/behind — **your branch**, confirm |
| in-loving-memory | merged/behind — **your branch**, confirm |
| ui-refresh | merged/behind — **your branch**, confirm |

---

## B. P0 / security — REVIEW REQUIRED (do not auto-merge)

| Feature | Winner (candidate) | Close as dup | Why review |
|---|---|---|---|
| **P0-1 RLS lockdown** | needs your pick | keen-newton-7pKNK *(app_users_rls_lockdown.sql)* **vs** keen-newton-ijgPf *(rls_lockdown.sql)* | Two competing RLS migrations. CLAUDE.md P0-1 requires your SQL review + branch test before prod. **You choose which.** |
| **P0-4 gate /api/seed** | claude/keen-newton-n0flg | — | Security gate on a route. Single branch, no dup. Merge after you OK. |
| **P0-6 escape PostgREST filters** | claude/vigilant-cannon-SjOG8 *(adds postgrestFilter.ts util + geocode + supabase)* | vigilant-cannon-EBFaF *(supabase.ts only — thinner)* | Injection-hardening fix. SjOG8 is the more complete version. |
| **T-15 edge-level auth gate** | claude/vigilant-cannon-jZrvX *(proxy.ts + presence cookie)* | — | New auth gate via Next 16 proxy.ts. Single branch; review because it gates all routes. |
| **1.2.a memory reactions (RLS)** | claude/keen-newton-y1Y7J *(schema, RLS, UI, tests)* | keen-newton-17Umz *(emoji-only, no RLS)* | Includes an RLS/schema migration → review. See also feature 1.2 below — may be redundant. |

---

## C. Phase 1 features — merge winner, close dups

| Feature | Winner (candidate) | Close as duplicate |
|---|---|---|
| **1.2 reactions + comments on memories** | routine/todos-2026-04-29-reactions-comments-memories *(notify route, MemoryEngagement, email, MemoryComment model)* | overlaps 1.2.a (B above) — pick **one** reactions implementation total |
| **1.4 guided story prompts** | claude/keen-newton-19t3O *(05-17; adds constants/storyPrompts.ts seed catalog — cleanest architecture)* | 9cOmS, G6I0f, E2VHK, wK9WC, JKMKs, cM92Q, dEibJ, keen-newton, routine/todos-2026-05-10, -05-16-story-prompts, -05-16-guided, -05-18-guided **(12 dups)** |
| **1.5.b half-siblings in relationship calc** | claude/vigilant-cannon-5uJ0h *(06-07, latest)* | IB3cB, n1Iup, E0yIv, XVXyU **(4 dups)** |
| **1.6.a arrow-key tree navigation** | claude/keen-newton-2FpVO *(06-07, latest; treeLayout + treeNavigation split)* | 0m6Gm, q6EtT, q1lX5, fGjKM, cKTc3, 5T4bC, PzuA9, tH6cY, UViZE, ITJW1, UYAfx, 3yr7J, Igqhn, oLAWl, 4p5sZ, nxh2O, nhcpQ, sFJwP, routine/todos-2026-05-21-arrow-key-tree-nav **(19 dups)** |
| **1.6 keyboard-accessible tree nodes** *(precursor to 1.6.a)* | superseded by 1.6.a winner | vigilant-cannon-3EtFG, keen-newton-SYAWA, vigilant-cannon-RPFYn |
| **1.6.b per-section landmarks** | claude/vigilant-cannon-ZlUq8 | — (single) |
| **1.6.c focus main after SPA nav** | claude/vigilant-cannon-FEJBm *(general RouteFocusManager)* | Ywtam, GZHQi *(narrower profile-only versions)* |

---

## D. Tech debt / bugs — merge winner, close dups

| Feature | Winner (candidate) | Close as duplicate |
|---|---|---|
| **T-3 PhotoFrame → next/image** | claude/vigilant-cannon-EkUdE *(06-03, latest; routes Avatar too)* | ZIEoN, VXrNL, 0wpKk, LXxuz **(4 dups)** |
| **T-3 remove dead MemoryImage / pre-redesign cleanup** | claude/vigilant-cannon-lroKA *(06-06, broader cleanup)* | vigilant-cannon-f6vlu *(MemoryImage only)* |
| **T-14 collapse webhook email filter** | claude/vigilant-cannon-FWjCe *(05-17, latest)* | 77e2P, uOLCU **(2 dups)** |
| **T-16 restore lint baseline** | claude/keen-newton-5FybA | — (single) |
| **T-17 webhook-secret guard** | — | claude/keen-newton-ziPM6 *("already implemented" — TODOS-only, close)* |
| **styling: ConfirmDialog + ProtectedRoute → paper DS** | claude/vigilant-cannon-UItv2 | — (single) |
| **bug: Feb 29 → Feb 28 in non-leap years** | claude/vigilant-cannon-iCsyl | — (single) |
| **bug: HEIC URLs through toDisplayImageUrl** | claude/vigilant-cannon-x4AFH | — (single) |

---

## Net effect

- **~16 merges** (winners): mostly Phase 1 + tech-debt, after lint/test/build passes on each.
- **5 REVIEW items** held for you (RLS x2 competing, P0-4, P0-6, T-15 auth gate, reactions-RLS).
- **~47 closes** as duplicate + **12 stale** branch closes.
- 68 open → ~16 clean merges, the noise gone.

**Open question for you:** the duplicate winners above are picked by "latest + cleanest module split," which is a heuristic. Want me to (a) trust it and verify each winner with the test suite before merging, or (b) diff the top 2 candidates per feature and show you before I merge the high-traffic ones (1.4, 1.6.a)?
