import { type Locator, type Page } from '@playwright/test';

/** Shared accessible locators for navigation and standard content used across shop areas. */
export class ShopPage {
  constructor(readonly page: Page) {}

  heading(name: string): Locator { return this.page.getByRole('heading', { name }); }
  button(name: string): Locator { return this.page.getByRole('button', { name }); }
  link(name: string): Locator { return this.page.getByRole('link', { name }); }
  text(name: string): Locator { return this.page.getByText(name); }
  field(name: string): Locator { return this.page.getByLabel(name); }
  alert(): Locator { return this.page.getByRole('alert'); }
  testId(name: string): Locator { return this.page.getByTestId(name); }

  async open(path: string) { await this.page.goto(path); }
}
