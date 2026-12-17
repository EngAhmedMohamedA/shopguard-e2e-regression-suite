# Risk-based test plan

Behavior and locators below are taken from `apps/eshop/README.md`, `docs/API-REFERENCE.md`, and inspection of the downloaded practice app. P = priority; C = customer, A = administrator, G = guest. Smoke marks short release-blocking checks.

| ID | Acceptance criterion | Role | Priority | Smoke | Test |
|---|---|---|---|---|---|
| ES-01 | Product listing shows seeded inventory and named product cards. | G | P1 | Yes | product listing |
| ES-02 | Product detail shows the current product name and price. | G | P1 | Yes | product detail |
| ES-03 | Out-of-stock products state that they cannot be purchased. | G | P1 | No | stock status |
| ES-04 | Search returns only items matching the requested term. | G | P1 | Yes | search results |
| ES-05 | Product-card link opens the matching product detail route. | G | P2 | No | product card navigation |
| ES-06 | A new cart shows an explicit empty state. | G | P1 | Yes | empty cart |
| ES-07 | Cart total is the sum of the selected product quantities. | G | P1 | Yes | prepared cart total |
| ES-08 | Updating quantity recalculates the total. | G | P1 | No | quantity recalculation |
| ES-09 | Removing the last item returns the cart to its empty state. | G | P1 | No | remove cart item |
| ES-10 | Checkout confirms an order and its displayed total. | G/C | P1 | Yes | checkout confirmation |
| ES-11 | Wrong credentials show the application's invalid-login alert. | G | P1 | Yes | invalid credentials |
| ES-12 | A signed-in customer sees the account page and welcome text. | C | P1 | Yes | customer account |
| ES-13 | A customer directly requesting `/admin` receives the actual 403 denial page. | C | P1 | No | customer admin denial |
| ES-14 | A guest requesting `/account` is redirected to login. | G | P1 | No | guest account redirect |
| ES-15 | Logging out removes the session; protected account navigation returns to login. | C | P1 | No | logout |
| ES-16 | An administrator can open the dashboard and order list. | A | P1 | Yes | admin dashboard, order list |
| ES-17 | Administrators cannot mutate seeded sample orders. | A | P1 | No | sample order API denial |
| ES-18 | Customer and administrator sessions expose the correct admin navigation. | C/A | P1 | No | two-role nav comparison |
| ES-19 | An empty product API result produces the documented no-results state. | G | P2 | No | empty mocked inventory |
| ES-20 | A failed product request produces a visible error alert. | G | P2 | No | failed product request |
| ES-21 | A search with no matches presents the explicit no-results message. | G | P2 | No | unmatched search |
| ES-22 | Search results identify the entered query in the heading. | G | P2 | No | query heading |
| ES-23 | The page exposes a build identifier for support triage. | G | P3 | No | build attachment |
| ES-24 | Checkout accepts a unique generated email without data collisions. | G | P2 | No | generated checkout email |

Not automated: visual comparisons across browsers, accessibility audits, payment processing, and production/staging behavior. This project brief calls for Chromium and local demo behavior; those checks need separate scope or an available external environment.
