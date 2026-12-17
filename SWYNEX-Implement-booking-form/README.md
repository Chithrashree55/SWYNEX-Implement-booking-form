# HomeEase — SWYNEX Task 2: Implement Booking Form

A fictional service booking website for the SWYNEX Web Development Internship. This extends the actual Task 1 HomeEase responsive website and uses the official Task 2 dataset, not Task 1's illustrative service records.

## Quick start (Windows / VS Code)

1. Extract this ZIP, then open the inner `SWYNEX-Implement-booking-form` folder in VS Code.
2. Select **Terminal → New Terminal**. Make sure `index.html` is in the current folder (`dir`).
3. Run:

   ```powershell
   python -m http.server 5500
   ```

   If `python` isn't recognized, try `py -m http.server 5500`.
4. Open http://localhost:5500/ in Chrome or Edge. Open **Book a service** or go to http://localhost:5500/booking.html.
5. Stop the server with Ctrl+C when finished.

Alternative: use VS Code's Live Server extension to serve `index.html`. Use HTTP rather than double-clicking an HTML file: browser fetch reads the local JSON over HTTP. No npm installation, backend, database, credentials or API key is needed to run the app.

## Features

- Responsive Home, Services, Book a service and My bookings pages, carried over from Task 1.
- All 24 official services, identified by unique IDs even when names repeat.
- Search catalog by service ID, sample name or slot; click Book now to preselect that service.
- Live booking summary: name, unique ID, duration, estimated price, date and selected slot.
- Actionable required-input, name, email, date and available-slot validation. Invalid fields are marked and keyboard focus moves to the first error on submit.
- One supplied time slot per service; changing service clears the old slot. Submission also checks the chosen slot against the dataset.
- Local booking confirmation with reference number, duplicate prevention, and browser-local booking history/cancellation.
- Demo contact data is validated in memory only and is not stored or transmitted.

## Demonstrate the form

Use only fictional contacts. On the booking page:

1. Choose **Sample A · SERVICE-0001 · ₹306**. The summary displays 84 minutes and the service ID.
2. Select tomorrow's date and the supplied **11:00** slot.
3. Enter `Demo Customer` and `demo@example.com`, then select Confirm booking. A local confirmation appears with a reference.
4. Open My bookings to see the entry. Cancel it if you want to repeat the same booking.
5. Return to the booking page and submit empty fields to show actionable errors.
6. Fill all fields again but enter `not-an-email`: submission is blocked. Correct it and show confirmation.
7. Use browser developer tools' responsive mode, width 390px, to demonstrate the stacked layout (manual check recommended).

## Files and original-to-output workflow

| Input / file | Purpose |
| --- | --- |
| inputs/task-brief(1).pdf | Task requirements and acceptance criteria |
| inputs/learning-guide(1).pdf | Workflow and minimum three tests |
| inputs/submission-checklist(1).pdf | Final quality review |
| inputs/practice-data(1).csv | Authoritative 24-row practice dataset |
| inputs/data-dictionary(1).csv | Original five fields and meanings |
| inputs/mock-input(1).json | Independent cross-check for all rows |
| inputs/validation-template(1).csv | Original expected/observed/evidence schema |
| data/services.json | Generated working copy of practice-data.csv |
| assets/app.js | Actual form validation, summary, booking and catalog logic |
| assets/styles.css | Responsive Task 1 styling with validation improvements |
| evidence/validation-results.csv | Completed test matrix using original column names |
| evidence/test-log.txt | Observed results from executed Node tests |
| evidence/http-smoke.txt | Actual HTTP smoke test and source hashes |
| tests/prepare_data.py | CSV conversion; integrity checks |
| tests/validate-node.cjs | Reproducible validation of actual application code |
| tests/http_smoke.py | Reproducible HTTP and source integrity checks |
| tests/validate.py | Optional real-browser test suite with screenshot capture |
| DECISIONS.md | Assumptions, changes, limitations, attribution |
| SUBMISSION_GUIDE.md | VS Code/GitHub/LinkedIn instructions |

The seven original inputs are unchanged. The working JSON was generated from the CSV after checking row count, field names, unique IDs, required values, numeric types and slot format; every parsed record matches the supplied mock JSON exactly.

## Run validation

Python 3 and Node.js are needed for these tests, not for using the app via an HTTP server other than Python's server. From the project root:

```powershell
python tests/prepare_data.py
node tests/validate-node.cjs
python tests/http_smoke.py
```

**Observed results:** 14/14 Node integration tests passed using the actual app.js with controlled DOM/event/fetch/localStorage doubles. Seven actual HTTP requests returned 200 and matched the saved files exactly; data equality was also verified. Tests include valid confirmation, empty input, invalid email, past and far-future dates, incorrect slot, all 24 mappings, stale slot reset, duplicate, load/storage failures, correction and deep link. Logs are genuine outputs, not manually assigned PASS marks.

**Browser limitation:** The environment's Chromium executable was unavailable and the prior preview could not be accessed. Rendered screenshots, physical-device testing and true browser layout checks are NOT claimed. Optional browser suite is included for you to run:

```powershell
python -m pip install playwright
python -m playwright install chromium
python tests/validate.py
```

The browser suite generates separate screenshot and CSV evidence under `evidence/browser/` when successfully run. It does not overwrite the supplied Node test evidence. If browser tests fail, inspect the recorded outputs and correct the problem before submission.

## Scope

Frontend simulation only. No real booking, provider, email, payment or server-side security. See DECISIONS.md for complete constraints and known limitations. Review and understand the generated code, reproduce the demonstration, and disclose AI assistance before submitting.
