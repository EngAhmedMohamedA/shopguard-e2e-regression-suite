import { type Locator, type Page } from '@playwright/test';
import { ProductCard } from '../components/ProductCard';

export class ProductsPage {
  readonly search: Locator;
  readonly searchButton: Locator;
  readonly cards: Locator;

  constructor(private readonly page: Page) {
    this.search = page.getByRole('searchbox', { name: 'Search products' });
    this.searchButton = page.getByRole('button', { name: 'Search' });
    this.cards = page.getByTestId('product-card');
  }

  async open() { await this.page.goto('/products'); }
  async searchFor(term: string) { await this.search.fill(term); await this.searchButton.click(); }
  card(name: string) { return new ProductCard(this.cards.filter({ hasText: name })); }
}
