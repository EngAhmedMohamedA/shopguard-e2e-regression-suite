import { type Locator, type Page } from '@playwright/test';

export class CartPage {
  readonly total: Locator;
  readonly rows: Locator;
  constructor(private readonly page: Page) {
    this.total = page.getByTestId('cart-total');
    this.rows = page.getByTestId('cart-item');
  }
  async open() { await this.page.goto('/cart'); }
  async checkout() { await this.page.getByRole('button', { name: 'Checkout' }).click(); }
}
