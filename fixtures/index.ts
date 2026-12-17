import { test as base, expect, type Page } from '@playwright/test';
import { ProductsPage } from '../pages/ProductsPage';
import { CartPage } from '../pages/CartPage';
import { AccountPage } from '../pages/AccountPage';
import { seedDefect } from '../defects/seedDefect';

type ShopFixtures = {
  defectLab: void;
  productsPage: ProductsPage;
  cartPage: CartPage;
  accountPage: AccountPage;
  adminPage: Page;
  customerPage: Page;
  guestPage: Page;
  cartWithMouse: { total: number; quantity: number };
};

export const test = base.extend<ShopFixtures>({
  defectLab: [async ({ page }, use) => { await seedDefect(page); await use(); }, { auto: true }],
  productsPage: async ({ page }, use) => { await use(new ProductsPage(page)); },
  cartPage: async ({ page }, use) => { await use(new CartPage(page)); },
  accountPage: async ({ page }, use) => { await use(new AccountPage(page)); },
  adminPage: async ({ browser, baseURL }, use) => {
    const admin = await browser.newPage({ baseURL: baseURL ?? undefined, storageState: 'playwright/.auth/admin.json' });
    await use(admin);
    await admin.close();
  },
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
    const prepared = { total: 900, quantity: 2 };
    try { await use(prepared); }
    finally {
      const cleanup = await page.request.delete('/api/cart');
      expect(cleanup.ok()).toBeTruthy();
    }
  },
});

export { expect };
