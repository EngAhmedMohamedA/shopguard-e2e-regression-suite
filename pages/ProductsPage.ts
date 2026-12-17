import { type Locator, type Page } from '@playwright/test';
import { ProductCard } from '../components/ProductCard';

export class ProductsPage {
  readonly search: Locator;
  readonly searchButton: Locator;
  readonly cards: Locator;
  readonly searchResultsHeading: Locator;

  constructor(private readonly page: Page) {
    this.search = page.getByRole('searchbox', { name: 'Search products' });
    this.searchButton = page.getByRole('button', { name: 'Search' });
    this.cards = page.getByTestId('product-card');
    this.searchResultsHeading = page.getByRole('heading', { name: 'Search results' });
  }

  async open() { await this.page.goto('/products'); }
  async searchFor(term: string) { await this.search.fill(term); await this.searchButton.click(); }
  card(name: string) { return new ProductCard(this.cards.filter({ hasText: name })); }
  productHeading(name: string) { return this.page.getByRole('heading', { name }); }
  productDetailRoute(id: number) { return `/products/${id}`; }
  get productPrice() { return this.page.getByTestId('product-price'); }
  get stockStatus() { return this.page.getByTestId('stock-status'); }
}
