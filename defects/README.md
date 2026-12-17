# Seeded defect lab

`DEFECT` is read by the automatic Playwright fixture and injects exactly one mutation per worker page. It does not change the e-shop source or database. Run the targeted regression checks individually, then record the actual failing test and error in `../defect-detection-report.md`.

| Value | Technique | Expected detector |
|---|---|---|
| `wrong-product-price` | `page.route` changes product 1 price in the real API response shape. | Product detail price assertion |
| `wrong-cart-total` | `page.route` changes the cart total while retaining the cart response shape. | Prepared cart total assertion |
| `empty-search` | `page.route` returns an empty result for product search. | Search result count assertion |
| `wrong-account-heading` | `page.addInitScript` changes the rendered account heading. | Customer account heading assertion |
| `hidden-product-price` | `page.addStyleTag` hides product-card prices after navigation. | Product listing price visibility assertion |

Examples:

```powershell
$env:DEFECT='wrong-product-price'; npx playwright test --project=regression --grep 'product detail'
```

```sh
DEFECT=wrong-product-price npx playwright test --project=regression --grep 'product detail'
```

