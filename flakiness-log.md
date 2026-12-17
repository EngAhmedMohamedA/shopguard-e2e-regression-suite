# Flakiness log

Local Windows 11 environment with Docker Desktop, Node.js 26.14.0 and Chromium 160.0.8195.19; the AMIT app ran from the supplied Docker Compose package.

| Date | Command | Result | Diagnosis / action |
|---|---|---|---|
| 2026-12-17 | `npx playwright test --project=regression --workers=4` | 29 passed, including setup; 9.5 seconds. | First attempt exposed that the logout test queried the header from a blank page. Added navigation to `/` before the logout action. |
| 2026-12-17 | `npx playwright test --project=regression --repeat-each=10 --workers=4 --retries=2 --fail-on-flaky-tests` | 281 passed, including setup; 1.3 minutes; no failure or flaky result. | No further changes needed after the repeat run. |
| 2026-12-17 | `npx playwright test --project=regression --grep 'logout ends' --workers=1` | 2 passed, including setup. | Verified the logout correction against the app's actual redirect and `Login` link. |

Earlier exploratory failures in the same logout test are omitted from acceptance totals because they were followed by a correction and a passing focused and full run. Seeded-defect failures are intentional and recorded separately in `defect-detection-report.md`.
