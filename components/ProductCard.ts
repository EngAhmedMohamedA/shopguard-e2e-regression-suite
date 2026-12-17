import { type Locator } from '@playwright/test';

export class ProductCard {
  constructor(private readonly root: Locator) {}
  get name() { return this.root.getByRole('link'); }
  get price() { return this.root.getByTestId('product-card-price'); }
  get addButton() { return this.root.getByRole('button', { name: 'Add to cart' }); }
  async addToCart() { await this.addButton.click(); }
}
