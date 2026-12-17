import type { Page, Route } from '@playwright/test';

const defects = new Set(['wrong-product-price', 'wrong-cart-total', 'empty-search', 'wrong-account-heading', 'hidden-product-price']);

export async function seedDefect(page: Page) {
  const defect = process.env.DEFECT;
  if (!defect) return;
  if (!defects.has(defect)) throw new Error(`Unknown DEFECT "${defect}". Supported: ${[...defects].join(', ')}`);

  if (defect === 'wrong-product-price' || defect === 'empty-search') {
    await page.route('**/api/products**', async (route: Route) => {
      const response = await route.fetch();
      const body = await response.json();
      const products = Array.isArray(body) ? body : Array.isArray(body.products) ? body.products : [body];
      if (defect === 'wrong-product-price' && Array.isArray(products)) {
        for (const product of products) if (product.id === 1) product.price += 100;
      }
      if (defect === 'empty-search' && Array.isArray(body) && new URL(route.request().url()).searchParams.has('q')) body.splice(0, body.length);
      await route.fulfill({ response, json: body });
    });
  }
  if (defect === 'wrong-cart-total') {
    await page.route('**/api/cart', async (route: Route) => {
      if (route.request().method() !== 'GET') return route.continue();
      const response = await route.fetch();
      const body = await response.json();
      body.total += 50;
      await route.fulfill({ response, json: body });
    });
  }
  if (defect === 'wrong-account-heading') {
    await page.addInitScript(() => {
      const alter = () => {
        const heading = [...document.querySelectorAll('h1,h2')].find((item) => item.textContent?.trim() === 'My account');
        if (heading) heading.textContent = 'Customer portal';
      };
      new MutationObserver(alter).observe(document, { subtree: true, childList: true, characterData: true });
    });
  }
  if (defect === 'hidden-product-price') {
    page.on('load', async () => page.addStyleTag({ content: '[data-testid="product-card-price"] { display: none !important; }' }));
  }
}
