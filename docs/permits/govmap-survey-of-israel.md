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

## API approval (2026-12-17)
Email from GovMap (גליה גרצ'ניקוב, 15:47 Israel time, subject "בקשת API עבור הדומיין amitagiv.github.io"), shown by the owner as screenshots:
- The request to use the **public GovMap API** was approved, **free of charge** (the ministry may charge for it in future).
- The token is in the owner's personal area on govmap.gov.il, under the API tab. It is bound to the domain/hostname that was submitted: **amitagiv.github.io**. Any other domain needs its own approval; it is not valid automatically.
- **The API may be used only from the client side (a browser page on the approved domain), not from a server.**
- Only use described in the API documentation (https://api.govmap.gov.il/docs/intro, examples https://www.govmap.gov.il/sites/api/index.html) is permitted or supported.
- The real-estate transactions layer is only partly available through the API (highlight, filter, brightness).

### What this means for the project
- No GovMap calls from the cloud build box or any script/server. Data is fetched by a page served from amitagiv.github.io, running in the owner's browser, with the owner's token typed into that page (kept in his browser's localStorage only — never committed, never pasted in chat, never stored on a server).
- The page follows the politeness rules above (one request at a time, ≥2 s apart, stop on error/slow answer) and saves only derived numbers (e.g. building heights/floors), which the owner sends back to the project.
- The Netlify address (if used) is **not** covered until GovMap approves that domain too.

## Open items
- [x] GovMap API token — issued for amitagiv.github.io (in the owner's GovMap account).
- [ ] Permit reference (number/date/contact) from the owner, if any beyond the email.
