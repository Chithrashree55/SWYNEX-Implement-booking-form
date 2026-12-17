# Assumptions, design decisions and limitations

| Decision | Explanation |
| --- | --- |
| Start from Task 1 | Reused the prior saved HomeEase Task 1 HTML/CSS and related navigation/catalog/history structure. Replaced its earlier illustrative six-record catalog with the 24 official Task 2 records. Kept the original HomeEase visual identity and responsive layout. |
| Input authority | The supplied practice-data CSV is authoritative; mock JSON is a cross-check. No records are invented, deleted, renamed or imputed. |
| service_id | Text identifier, unique, preserved exactly. Used in option labels, URLs and local bookings. |
| name | Fictional sample label, may repeat. Service ID disambiguates. |
| duration_min | Positive integer, minutes. Displayed dynamically. |
| price | Numeric fictional price; INR is an explicit display assumption because the supplied dictionary does not specify currency. No transaction occurs. |
| available_slot | Supplied HH:mm 24-hour start time; no alternate slots invented. Assumed to recur on all selectable dates; no timezone conversion or provider calendar. |
| Date range | Browser-local today through 90 days inclusive, following Task 1. No past calendar dates; the time of day is not evaluated for same-day slots. |
| Contact fields | Fictional customer name (trimmed, 2–80 characters) and email (simple syntax, up to 254 characters) replace Task 1's broad area field; no real contact data requested. Emails are not verified for deliverability. |
| Privacy | Contact inputs are only validated in memory, then cleared on confirmation. Local storage holds service ID, name, slot, price, duration, booking reference and status only. No network submission. |
| Duplicates | Same ID/date/slot already confirmed in the same browser is rejected; cancellation allows rebooking. The v2 storage key deliberately separates old Task 1 data. |
| Architecture | HTML/CSS/vanilla JS, local JSON and HTTP static hosting. No framework dependencies, API keys, accounts, external assets, backend or real provider. |
| Validation | Required fields, date range, coarse name/email syntax, exact service identity/slot, storage failures. Errors explain the corrective action. Real app code was exercised using Node with controlled DOM doubles, not an actual rendered page. |
| Evidence | Completed original validation-template schema with 14 executed cases and linked actual test log; separate 7-resource HTTP test. No fabricated screenshot or browser-pass claim. |
| Assets | Original Task 1 CSS artwork, Unicode and system fonts. Supplied SWYNEX practice inputs only; fictional demo contacts explicitly labeled. No stock photos, proprietary artwork or external CDN. |
| AI assistance | ChatGPT assisted with extending the prior project, implementing code, tests, and documentation. The intern should personally run, inspect and explain the work and disclose assistance in the final submission according to internship requirements. |

## Limitations

- Client-side checks are bypassable; a production service requires server-side validation, secure persistence, authentication and real provider availability/concurrency checks.
- Local-only history; clearing storage deletes records. No cross-device sync.
- No payment, email/SMS, real reservation, address or location management.
- Browser render and mobile-device visual verification remain manual because the test host lacked an accessible Chromium binary/preview. Optional Playwright tests generate screenshots on a working local browser. Node doubles test logic and event behavior but not browser-specific behavior, focus rendering, CSS layout, or accessibility.
- Public repo and LinkedIn links are not created yet. The user must review, run and upload the deliverables.

## Source changes from Task 1

- `data/services.json`: new working data exactly matching official CSV.
- `assets/app.js`: updated catalog/search, dynamic slot, validation, contact privacy, summary, local history.
- `booking.html`: updated field labels, required fictional inputs, disabled loading state and accessible field errors.
- `index.html`, `services.html`: copy updated to match supplied synthetic catalog.
- `assets/styles.css`: added validation feedback and responsive refinements.
- All seven resources included under inputs; tests/documentation generated separately.
