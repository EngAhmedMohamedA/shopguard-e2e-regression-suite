import { test as base, expect, type Page } from '@playwright/test';
import { ProductsPage } from '../pages/ProductsPage';
import { CartPage } from '../pages/CartPage';
import { AccountPage } from '../pages/AccountPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { ShopPage } from '../pages/ShopPage';
import { seedDefect } from '../defects/seedDefect';

type ShopFixtures = {
  defectLab: void;
  productsPage: ProductsPage;
  cartPage: CartPage;
  accountPage: AccountPage;
  checkoutPage: CheckoutPage;
  shopPage: ShopPage;
  customerPage: Page;
  guestPage: Page;
  cartWithMouse: { total: number; quantity: number };
};

export const test = base.extend<ShopFixtures>({
  defectLab: [async ({ page }, use) => { await seedDefect(page); await use(); }, { auto: true }],
  productsPage: async ({ page }, use) => { await use(new ProductsPage(page)); },
  cartPage: async ({ page }, use) => { await use(new CartPage(page)); },
  accountPage: async ({ page }, use) => { await use(new AccountPage(page)); },
  checkoutPage: async ({ page }, use) => { await use(new CheckoutPage(page)); },
  shopPage: async ({ page }, use) => { await use(new ShopPage(page)); },
  customerPage: async ({ browser, baseURL }, use) => {
    const customer = await browser.newPage({ baseURL: baseURL ?? undefined, storageState: 'playwright/.auth/customer.json' });
    await use(customer);
    await customer.close();
  },
  guestPage: async ({ browser, baseURL }, use) => {
    const guest = await browser.newPage({ baseURL: baseURL ?? undefined, storageState: { cookies: [], origins: [] } });
    await use(guest);
    await guest.close();
  },
  cartWithMouse: async ({ page }, use) => {
    const response = await page.request.post('/api/cart', { data: { productId: 1, quantity: 2 } });
    expect(response.ok()).toBe(true);
    const cart = await response.json() as { total: number; items: Array<{ quantity: number }> };
    const prepared = { total: cart.total, quantity: cart.items[0]?.quantity ?? 0 };
    try { await use(prepared); }
    finally {
      const cleanup = await page.request.delete('/api/cart');
      expect(cleanup.ok()).toBe(true);
      const remaining = await page.request.get('/api/cart');
      expect(remaining.ok()).toBe(true);
      const emptyCart = await remaining.json() as { items: unknown[] };
      expect(emptyCart.items).toEqual([]);
    }
  },
});

export { expect };
