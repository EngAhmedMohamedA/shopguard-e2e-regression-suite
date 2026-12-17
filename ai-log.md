# AI use log

AI assisted the requirements review, framework implementation and code review for this project. The prompt constraints were to use the supplied AMIT practice app and documented accounts, prefer accessible locators, avoid fixed waits and hidden assertion failures, keep credentials out of committed files, validate all claims with real runs, and leave screenshots as authentic captured evidence.

## Review decisions and corrections

- Rejected the first logout check because it attempted to use the navigation before opening a shop page. The test now opens `/` first and verifies the actual redirect and `Login` link.
- Replaced hard-coded cart totals in checks with totals returned by the data-precondition fixture, so expectations track the generated fixture data.
- Added `test.use({ storageState: 'playwright/.auth/admin.json' })` to the administrator test group to exercise Playwright's documented role switch directly.
- Added page-object locator wrappers for shared shop elements and removed direct locator construction from the test specs.
- Added explicit acceptance-criterion annotations and a factual inventory of routes, roles, test IDs and API endpoints to the plan.
- Verified cart fixture teardown with a temporary, intentionally failing test; cleanup deleted the created cart and a following API read confirmed it empty. The probe test file was removed after the check.
- Replaced a misleading `I didn't use AI` statement with this accurate log. The LMS AI-use response must also be answered honestly by the author.
- npm audit identified a high-severity advisory in Faker 9.x; upgraded to Faker 10.6.0, refreshed the lockfile and rechecked that audit reports zero vulnerabilities.

## Verification and measured runs

- `npm ci`, `npx tsc --noEmit`, and `npm audit` pass; the audit reports zero vulnerabilities.
- Smoke: 12 tagged shop tests plus setup passed (13 total), measured duration 5.8 seconds on final code.
- Regression: 28 tagged shop tests plus setup passed (29 total), measured duration 8.5 seconds on final code.
- Repeat regression: all 28 tagged tests repeated ten times plus setup (281 total), four workers, no failures or flaky results, measured duration 1.2 minutes on final code using `npx playwright test --project=regression --repeat-each=10 --workers=4 --retries=2 --fail-on-flaky-tests`.
- All five seeded defects were enabled separately and each mapped assertion failed with the expected observed value. An unknown `TEST_ENV` stopped configuration before test listing.
- The first dependency audit install found one vulnerable dependency; after upgrading Faker, `npm audit` reported zero vulnerabilities.

Total active author/assistant working time was not tracked reliably during the session. The student should record their own measured review time if the LMS or rubric requires a personal-hours figure; no estimate has been invented.
