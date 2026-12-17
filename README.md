# ShopGuard E2E Regression Suite

![Passing Playwright HTML report](docs/evidence/passing-regression-report.png)

Playwright + TypeScript checks for the AMIT practice e-shop. The suite uses the shop's documented seeded products and roles, page objects, a rooted product-card component, role storage states, Faker data, tagged smoke/regression runs, and an external seeded-defect fixture.

## Prerequisites and setup

Install Node.js 22.9 or later, Git, Docker Desktop (Windows/macOS) or Docker Engine (Linux), then start Docker. Download and extract [AMIT practice applications](https://downloads.practice.amit-learning.com/amit-practice-apps.zip). From its `amit-practice-apps` directory, run `docker compose up -d`; check readiness with `docker compose ps`. The shop is at `http://localhost:3000`. Its demo accounts and the API contract are documented in `apps/eshop/README.md` and `apps/eshop/docs/API-REFERENCE.md`.

From this repository:

```sh
npm ci
npx playwright install chromium
npx playwright test --list
npx playwright test --project=setup
npm run test:smoke
npm run test:regression
npx playwright show-report
```

On PowerShell, set a variable with `$env:TEST_ENV='local'`; on macOS/Linux use `export TEST_ENV=local`. `TEST_ENV` supports `local` and `staging`; staging requires `STAGING_BASE_URL`. An unknown or unconfigured value fails before tests start. Demo credentials default to the synthetic values in the practice README and can be replaced with `SHOP_CUSTOMER_EMAIL`, `SHOP_CUSTOMER_PASSWORD`, `SHOP_ADMIN_EMAIL` and `SHOP_ADMIN_PASSWORD` using the same shell syntax.

## Structure and design

- `pages/` holds named locators and user-level actions; `components/ProductCard.ts` scopes every component locator to its root. A test file uses `test.use({ storageState: 'playwright/.auth/admin.json' })` for the administrator role, while the two-role fixture opens the customer context alongside it.
- `fixtures/` supplies page objects, an admin and customer context for two-role checks, an automatic defect injector, and a cart precondition fixture with `finally` cleanup.
- `data/customerFactory.ts` makes unique checkout identities with Faker and supports partial overrides.
- `tests/auth.setup.ts` authenticates customer and administrator once and saves ignored state files under `playwright/.auth/`.
- `tests/shop.spec.ts` covers discovery, cart and checkout, authentication, roles, and mocked responses.
- `defects/` contains five independent price, cart, search, text and presentation mutations. Set one `DEFECT` value per run; supported values are listed in `defects/README.md`.

The `setup` project is a dependency of `regression` and `smoke`. Regression tests all carry `@regression`; quick coverage also carries `@smoke`. HTML, list and JSON reporters are enabled. CI retries are enabled only on CI. Screenshots are captured on failure, video is retained on failure, and traces are recorded on the first retry.

## Environment examples

PowerShell:

```powershell
$env:TEST_ENV='local'
$env:DEFECT='wrong-product-price'
npx playwright test --project=regression
Remove-Item Env:DEFECT
```

macOS/Linux:

```sh
TEST_ENV=local DEFECT=wrong-product-price npx playwright test --project=regression
unset DEFECT
```

For a repeatability check use `npx playwright test --project=regression --repeat-each=10 --workers=4 --retries=2 --fail-on-flaky-tests`. To add coverage, add a page object in `pages/` if needed, then add a tagged test with observable assertions to `tests/shop.spec.ts`.

## Results, evidence and limitations

Real screenshots captured from the Playwright HTML reports and Trace Viewer are in `docs/evidence/`: a passing regression report, the 281-test repeat run, a seeded failure and its Trace Viewer. Generated browser state, reports and `node_modules` are ignored. Mocked responses prove UI reactions to the documented API shape, not server correctness. Seeded mutations exercise the test oracle and do not modify the practice app. The shop data resets when its Docker database is recreated. No external staging host has been supplied, so staging has not been exercised.


