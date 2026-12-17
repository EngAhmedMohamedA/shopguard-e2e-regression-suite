# AI use log

An AI assistant was used to identify the project requirements, inspect the supplied course files and practice app, and draft most of the initial Playwright framework and supporting documentation. The work was constrained to the documented app behavior, accessible Playwright locators, web-first assertions, no fixed waits, isolated test data, and honest run evidence. No passwords or storage-state files were supplied to the assistant.

## Review and verification

- The first full regression run exposed that logout was attempted before the page had navigated to the shop. The test was corrected to open the home page first, then verified in a focused run and the full suite.
- Test data setup was reviewed to clean only the cart created by that test. Guest tests use a genuinely empty storage state.
- npm audit reported a high-severity advisory for Faker 9.x. The dependency was updated to Faker 10.6.0; the lockfile was refreshed and `npm audit` then reported zero vulnerabilities.
- Actual checks: `npx tsc --noEmit` passed; smoke passed 13 tests including setup; regression passed 28 tests including setup; the regression repeat-each command passed 281 runs with four workers and no flaky result; each of the five seeded defects caused its mapped test to fail as intended; an unknown `TEST_ENV` stopped configuration with a clear message.
- Measured run durations: smoke 6.2 seconds and repeat-each 1.3 minutes. These are command durations, not a claimed estimate of author effort.

The student still needs to review and understand the code, record their own review decisions, and capture the requested evidence screenshots before submission.

