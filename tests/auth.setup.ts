import { test as setup, expect } from '@playwright/test';
import { mkdir } from 'node:fs/promises';

const roles = [
  { name: 'customer', email: process.env.SHOP_CUSTOMER_EMAIL ?? 'student@amit.test', password: process.env.SHOP_CUSTOMER_PASSWORD ?? 'Passw0rd!', destination: '/account', heading: 'My account' },
  { name: 'admin', email: process.env.SHOP_ADMIN_EMAIL ?? 'admin@amit.test', password: process.env.SHOP_ADMIN_PASSWORD ?? 'Admin123!', destination: '/admin', heading: 'Admin dashboard' },
];

setup('authenticate the customer and administrator once @regression', async ({ browser, baseURL }) => {
  await mkdir('playwright/.auth', { recursive: true });
  for (const role of roles) {
    const context = await browser.newContext({ baseURL: baseURL ?? undefined });
    const page = await context.newPage();
    await page.goto('/login');
    await page.getByLabel('Email').fill(role.email);
    await page.getByLabel('Password').fill(role.password);
    await page.getByRole('button', { name: 'Log in' }).click();
    await expect(page.getByRole('heading', { name: role.heading })).toBeVisible();
    await expect(page).toHaveURL(new RegExp(`${role.destination.replace('/', '\\/')}`));
    await context.storageState({ path: `playwright/.auth/${role.name}.json` });
    await context.close();
  }
});
