import { test as setup, expect } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import { LoginPage } from '../pages/LoginPage';
import { ShopPage } from '../pages/ShopPage';

const roles = [
  { name: 'customer', email: process.env.SHOP_CUSTOMER_EMAIL ?? 'student@amit.test', password: process.env.SHOP_CUSTOMER_PASSWORD ?? 'Passw0rd!', destination: '/account', heading: 'My account' },
  { name: 'admin', email: process.env.SHOP_ADMIN_EMAIL ?? 'admin@amit.test', password: process.env.SHOP_ADMIN_PASSWORD ?? 'Admin123!', destination: '/admin', heading: 'Admin dashboard' },
];

setup('authenticate the customer and administrator once @regression', async ({ browser, baseURL }) => {
  await mkdir('playwright/.auth', { recursive: true });
  for (const role of roles) {
    const context = await browser.newContext({ baseURL: baseURL ?? undefined });
    const page = await context.newPage();
    const login = new LoginPage(page);
    const shop = new ShopPage(page);
    await login.open();
    await login.signIn(role.email, role.password);
    await expect(shop.heading(role.heading)).toBeVisible();
    await expect(page).toHaveURL(new RegExp(`${role.destination.replace('/', '\\/')}`));
    await context.storageState({ path: `playwright/.auth/${role.name}.json` });
    await context.close();
  }
});
