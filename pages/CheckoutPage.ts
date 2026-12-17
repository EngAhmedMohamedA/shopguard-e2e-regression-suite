import { type Locator, type Page } from '@playwright/test';

export class CheckoutPage {
  readonly email: Locator;
  readonly submit: Locator;
  readonly confirmed: Locator;
  readonly orderTotal: Locator;
  readonly orderNumber: Locator;

  constructor(private readonly page: Page) {
    this.email = page.getByLabel('Email');
    this.submit = page.getByRole('button', { name: 'Place order' });
    this.confirmed = page.getByRole('heading', { name: 'Order confirmed' });
    this.orderTotal = page.getByTestId('order-total');
    this.orderNumber = page.getByTestId('order-number');
  }

  async open() { await this.page.goto('/checkout'); }
  async placeOrder(email: string) { await this.email.fill(email); await this.submit.click(); }
}
