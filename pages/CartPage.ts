import { type Locator, type Page } from '@playwright/test';

export class CartPage {
  readonly total: Locator;
  readonly rows: Locator;
  constructor(private readonly page: Page) {
    this.total = page.getByTestId('cart-total');
    this.rows = page.getByTestId('cart-line');
  }
  async open() { await this.page.goto('/cart'); }
  async checkout() { await this.page.getByRole('button', { name: 'Checkout' }).click(); }
  quantity(product: string): Locator { return this.page.getByLabel(`Quantity for ${product}`); }
  remove(product: string): Locator { return this.page.getByRole('button', { name: `Remove ${product}` }); }
  get emptyState(): Locator { return this.page.getByText('Your cart is empty.'); }
}
