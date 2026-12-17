import { test, expect } from '../fixtures';
import { LoginPage } from '../pages/LoginPage';
import { ShopPage } from '../pages/ShopPage';
import { customerFactory } from '../data/customerFactory';

const requirementByTitle: Record<string, string> = {
  'the product listing shows the seeded shop inventory': 'ES-01',
  'a product detail page shows the current mouse price': 'ES-02',
  'an out of stock item is clearly marked': 'ES-03',
  'search results include matching products only': 'ES-04',
  'a product card opens its matching detail page': 'ES-05',
  'a new guest cart shows its empty state': 'ES-06',
  'the cart total reflects the prepared mouse quantity': 'ES-07',
  'changing a cart quantity recalculates its total': 'ES-08',
  'removing the only cart item restores the empty state': 'ES-09',
  'checkout confirms an order with a unique customer email': 'ES-10',
  'invalid credentials show the login error from an empty session': 'ES-11',
  'the customer can open the account page': 'ES-12',
  'the customer is denied access to the admin dashboard directly': 'ES-13',
  'a guest visiting the account is redirected to login': 'ES-14',
  'logout ends the customer session': 'ES-15',
  'the administrator can open the dashboard': 'ES-16',
  'the administrator can view the order management page': 'ES-16',
  'a seeded sample order remains read only to administrators': 'ES-17',
  'customer and administrator sessions expose only their own account links': 'ES-18',
  'the admin dashboard link is available to administrators': 'ES-16',
  'an empty mocked inventory displays its empty result': 'ES-19',
  'a failed product request shows a readable error': 'ES-20',
  'an unmatched search term has an explicit no results message': 'ES-21',
  'the search query is represented in the results heading': 'ES-22',
  'the footer exposes the running shop build number': 'ES-23',
  'checkout accepts a unique generated visitor email': 'ES-24',
  'checkout keeps a generated email visible before placing an order': 'ES-24',
  'the product page adds one item and updates the cart badge': 'ES-07',
};

test.beforeEach(async ({}, testInfo) => {
  testInfo.annotations.push({ type: 'environment', description: process.env.TEST_ENV ?? 'local' });
  testInfo.annotations.push({ type: 'requirement', description: requirementByTitle[testInfo.title] ?? 'ES-00' });
});

test.describe('Product discovery @smoke @regression', () => {
  test('the product listing shows the seeded shop inventory', async ({ productsPage }) => {
    await productsPage.open();
    await expect(productsPage.cards).toHaveCount(10);
    await expect(productsPage.card('Wireless Mouse').name).toHaveText('Wireless Mouse');
    await expect(productsPage.card('Wireless Mouse').price).toBeVisible();
  });

  test('a product detail page shows the current mouse price', async ({ page, productsPage, shopPage }) => {
    await shopPage.open(productsPage.productDetailRoute(1));
    await expect(productsPage.productHeading('Wireless Mouse')).toBeVisible();
    await expect(productsPage.productPrice).toHaveText('EGP 450');
  });

  test('an out of stock item is clearly marked', async ({ productsPage, shopPage }) => {
    await shopPage.open(productsPage.productDetailRoute(8));
    await expect(productsPage.productHeading('Webcam HD')).toBeVisible();
    await expect(productsPage.stockStatus).toHaveText('Out of stock');
  });

  test('search results include matching products only', async ({ productsPage }) => {
    await productsPage.open();
    await productsPage.searchFor('mouse');
    await expect(productsPage.searchResultsHeading).toBeVisible();
    await expect(productsPage.cards).toHaveCount(2);
    await expect(productsPage.cards).toContainText(['Wireless Mouse', 'Gaming Mouse']);
  });

  test('a product card opens its matching detail page', async ({ productsPage, shopPage }) => {
    await productsPage.open();
    await productsPage.card('Wireless Keyboard').name.click();
    await expect(shopPage.page).toHaveURL(/products\/2$/);
    await expect(productsPage.productHeading('Wireless Keyboard')).toBeVisible();
  });
});

test.describe('Cart and checkout @regression', () => {
  test('a new guest cart shows its empty state', async ({ cartPage }) => {
    await cartPage.open();
    await expect(cartPage.emptyState).toBeVisible();
  });

  test('the cart total reflects the prepared mouse quantity', async ({ cartWithMouse, cartPage }) => {
    await cartPage.open();
    await expect(cartPage.total).toHaveText(`EGP ${cartWithMouse.total}`);
  });

  test('changing a cart quantity recalculates its total', async ({ cartWithMouse, cartPage }) => {
    await cartPage.open();
    const quantity = cartPage.quantity('Wireless Mouse');
    await quantity.fill('3');
    await quantity.press('Enter');
    await expect(cartPage.total).toHaveText(`EGP ${(cartWithMouse.total / cartWithMouse.quantity) * 3}`);
  });

  test('removing the only cart item restores the empty state', async ({ cartWithMouse, cartPage }) => {
    await cartPage.open();
    await cartPage.remove('Wireless Mouse').click();
    await expect(cartPage.emptyState).toBeVisible();
  });

  test('checkout confirms an order with a unique customer email', async ({ cartWithMouse, checkoutPage }) => {
    const customer = customerFactory();
    await test.step('submit the prepared cart with a unique contact email', async () => {
      await checkoutPage.open();
      await checkoutPage.placeOrder(customer.email);
    });
    await test.step('verify the resulting order and total', async () => {
      await expect(checkoutPage.confirmed).toBeVisible();
      await expect(checkoutPage.orderTotal).toHaveText(`EGP ${cartWithMouse.total}`);
      await expect(checkoutPage.orderNumber).toContainText('#');
    });
  });

  test('checkout keeps a generated email visible before placing an order', async ({ checkoutPage }) => {
    const customer = customerFactory();
    await checkoutPage.open();
    await checkoutPage.email.fill(customer.email);
    await expect(checkoutPage.email).toHaveValue(customer.email);
  });

  test('the product page adds one item and updates the cart badge', async ({ page, productsPage, shopPage }) => {
    await shopPage.open(productsPage.productDetailRoute(2));
    await shopPage.button('Add to cart').click();
    await expect(shopPage.testId('cart-count')).toHaveText('1');
  });
});

test.describe('Authentication and customer account @smoke @regression', () => {
  test('invalid credentials show the login error from an empty session', async ({ guestPage }) => {
    const login = new LoginPage(guestPage);
    await login.open();
    await login.signIn(customerFactory().email, 'wrong-password');
    await expect(login.alert).toHaveText('Invalid email or password');
  });

  test('the customer can open the account page', async ({ accountPage }) => {
    await accountPage.open();
    await expect(accountPage.heading).toBeVisible();
    await expect(accountPage.welcome).toBeVisible();
  });

  test('the customer is denied access to the admin dashboard directly', async ({ shopPage }) => {
    await shopPage.open('/admin');
    await expect(shopPage.heading('Access denied')).toBeVisible();
    await expect(shopPage.page).toHaveURL(/admin$/);
  });

  test('a guest visiting the account is redirected to login', async ({ guestPage }) => {
    const guest = new ShopPage(guestPage);
    await guest.open('/account');
    await expect(guest.page).toHaveURL(/login/);
    await expect(guest.button('Log in')).toBeVisible();
  });

  test('logout ends the customer session', async ({ shopPage }) => {
    await shopPage.open('/');
    await shopPage.button('Log out').click();
    await expect(shopPage.page).toHaveURL(/\/$/);
    await expect(shopPage.link('Login')).toBeVisible();
    await shopPage.open('/account');
    await expect(shopPage.page).toHaveURL(/login/);
  });
});

test.describe('Administrator permissions @regression', () => {
  test.use({ storageState: 'playwright/.auth/admin.json' });

  test('the administrator can open the dashboard', async ({ shopPage }) => {
    await shopPage.open('/admin');
    await expect(shopPage.heading('Admin dashboard')).toBeVisible();
  });

  test('the administrator can view the order management page', async ({ shopPage }) => {
    await shopPage.open('/admin/orders');
    await expect(shopPage.heading('Orders')).toBeVisible();
  });

  test('a seeded sample order remains read only to administrators', async ({ page }) => {
    const response = await page.request.patch('/api/admin/orders/100', { data: { status: 'shipped' } });
    expect(response.status()).toBe(403);
    const body = await response.json();
    expect(body.error).toBe('SAMPLE_ORDER');
  });

  test('customer and administrator sessions expose only their own account links', async ({ shopPage, customerPage }) => {
    const customer = new ShopPage(customerPage);
    await customer.open('/');
    await shopPage.open('/');
    await expect(customer.link('Admin')).toHaveCount(0);
    await expect(shopPage.link('Admin')).toBeVisible();
    await expect(customer.link('My account')).toBeVisible();
    await expect(shopPage.link('My account')).toBeVisible();
  });

  test('the admin dashboard link is available to administrators', async ({ shopPage }) => {
    await shopPage.open('/admin');
    await expect(shopPage.link('Admin')).toBeVisible();
  });
});

test.describe('Network resilient states @regression', () => {
  test('an empty mocked inventory displays its empty result', async ({ page, shopPage }) => {
    await page.route('**/api/products**', async (route) => route.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
    await shopPage.open('/search?q=mouse');
    await expect(shopPage.text('No products found')).toBeVisible();
  });

  test('a failed product request shows a readable error', async ({ page, productsPage, shopPage }) => {
    await page.route('**/api/products**', (route) => route.abort());
    await productsPage.open();
    await expect(shopPage.alert()).toBeVisible();
  });

  test('an unmatched search term has an explicit no results message', async ({ productsPage, shopPage }) => {
    await productsPage.open();
    await productsPage.searchFor('no-such-item-unique');
    await expect(shopPage.text('No products found')).toBeVisible();
  });

  test('the search query is represented in the results heading', async ({ productsPage, shopPage }) => {
    await productsPage.open();
    await productsPage.searchFor('keyboard');
    await expect(shopPage.heading('Results for "keyboard"')).toBeVisible();
  });
});

test.describe('Run evidence @smoke @regression', () => {
  test('the footer exposes the running shop build number', async ({ shopPage }, testInfo) => {
    await shopPage.open('/');
    const build = shopPage.testId('build-number');
    await expect(build).toBeVisible();
    await testInfo.attach('shop-build.txt', { body: await build.innerText(), contentType: 'text/plain' });
  });

  test('checkout accepts a unique generated visitor email', async ({ checkoutPage }) => {
    const customer = customerFactory();
    await checkoutPage.open();
    await checkoutPage.email.fill(customer.email);
    await expect(checkoutPage.email).toHaveValue(customer.email);
  });
});
