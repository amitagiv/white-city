# GovMap — Survey of Israel (המרכז למיפוי ישראל, MAPI)

**Recorded:** 2026-12-15, from the project owner's statement. The permit document itself (number, date, signatory) is not in this repository yet; add it here when available.

## What was granted (as reported by the owner)
- Permission from the Survey of Israel (MAPI) to use GovMap (govmap.gov.il) for the game White City (עיר לבנה).

## Scope
- Area: Even Yehuda and the game's play area around it only.
- Take only what the game needs.

## Conditions (as the Survey recommended)
- Raw downloads (imagery, layer responses) stay in `data/raw/` — never committed, never shipped.
- Ship only derived data (e.g. building heights or classes computed from GovMap).
- Log every use in `docs/sources.md`.
- Credit the Survey of Israel in the game.
- Be gentle with the servers ("GovMap is fragile"): one request at a time, at least 1–2 s between requests, back off and stop on any error or slow answer, fetch each tile/item once and reuse the cached copy, run big fetches in small batches. Overloading the servers could cost the permission.

## Technical status
- GovMap's data endpoints answer `401 {"message":"API token is required"}` without a GovMap API token (checked 2026-12-15 with one request). A token must be issued by GovMap/MAPI and entered through the environment's secure credential form — never committed or pasted in chat.

## Open items
- [ ] Permit reference (number/date/contact) from the owner.
- [ ] GovMap API token.
