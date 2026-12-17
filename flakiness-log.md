# Flakiness log

Local Windows environment, Docker Desktop, Node.js 26.14.0, Chromium 160.0.8195.19, local practice e-shop.

| Date | Command / check | Result | Diagnosis / correction |
|---|---|---|---|
| 2026-12-17 | `npx playwright test --project=regression --workers=4` | Final architecture review run: 29 passed including setup, 9.4 seconds. | After switching the admin describe group to `test.use`, all admin and two-role tests passed. The first run after refactoring found the failed-request alert locator was wrong; changed it to the observed ARIA `alert` role and reran successfully. |
| 2026-12-17 | `npm run test:smoke` | 13 passed including setup, 6.2 seconds. | Smoke project includes 12 tagged shop tests and the required setup dependency. |
| 2026-12-17 | `npx playwright test tests/cleanup-probe.spec.ts --project=regression --workers=1` | Expected intentional failure: assertion expected quantity 99 but received 2. No fixture teardown error; the cart fixture's DELETE and subsequent GET empty-cart assertions both completed. The temporary probe file was removed. | Demonstrates `finally` cleanup and empty-cart verification run after a test assertion fails. |
| 2026-12-17 | `DEFECT=<each of the five values> npx playwright test --project=regression --workers=4` | Each of five full-suite runs: 28 passed and exactly one expected detector failed. | All 5 injected faults were caught; each failure screenshot is linked in `defect-detection-report.md`. The cart mutation was restricted to GET so it did not interfere with unrelated setup requests. |
| 2026-12-17 | `npx playwright test --project=regression --repeat-each=10 --workers=4 --retries=2 --fail-on-flaky-tests` | 281 passed including setup; no failures or flaky results; 1.2 minutes. | No further test changes after this run. |

Earlier explorations that led to the logout correction are excluded from the final pass counts; the corrected test passed in focused and full regression runs. Intentional seeded defect failures are documented separately in `defect-detection-report.md`.
