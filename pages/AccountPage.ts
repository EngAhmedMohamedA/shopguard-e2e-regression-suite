import { type Locator, type Page } from '@playwright/test';

export class AccountPage {
  constructor(private readonly page: Page) {}
  get heading(): Locator { return this.page.getByRole('heading', { name: 'My account' }); }
  get welcome(): Locator { return this.page.getByText('Welcome back'); }
  async open() { await this.page.goto('/account'); }
}
