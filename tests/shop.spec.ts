import { test, expect } from '../fixtures';
import { LoginPage } from '../pages/LoginPage';
import { customerFactory } from '../data/customerFactory';

test.beforeEach(async ({}, testInfo) => {
  testInfo.annotations.push({ type: 'environment', description: process.env.TEST_ENV ?? 'local' });
  testInfo.annotations.push({ type: 'project', description: testInfo.project.name });
});

test.describe('Product discovery @smoke @regression', () => {
  test('the product listing shows the seeded shop inventory', async ({ productsPage }) => {
    await productsPage.open();
    await expect(productsPage.cards).toHaveCount(10);
    await expect(productsPage.card('Wireless Mouse').name).toHaveText('Wireless Mouse');
    await expect(productsPage.card('Wireless Mouse').price).toBeVisible();
  });

  test('a product detail page shows the current mouse price', async ({ page }) => {
    await page.goto('/products/1');
    await expect(page.getByRole('heading', { name: 'Wireless Mouse' })).toBeVisible();
    await expect(page.getByTestId('product-price')).toHaveText('EGP 450');
  });

  test('an out of stock item is clearly marked', async ({ page }) => {
    await page.goto('/products/8');
    await expect(page.getByRole('heading', { name: 'Webcam HD' })).toBeVisible();
    await expect(page.getByTestId('stock-status')).toHaveText('Out of stock');
  });

  test('search results include matching products only', async ({ productsPage, page }) => {
    await productsPage.open();
    await productsPage.searchFor('mouse');
    await expect(page.getByRole('heading', { name: 'Search results' })).toBeVisible();
    await expect(productsPage.cards).toHaveCount(2);
    await expect(productsPage.cards).toContainText(['Wireless Mouse', 'Gaming Mouse']);
  });

  test('a product card opens its matching detail page', async ({ productsPage, page }) => {
    await productsPage.open();
    await productsPage.card('Wireless Keyboard').name.click();
    await expect(page).toHaveURL(/products\/2$/);
    await expect(page.getByRole('heading', { name: 'Wireless Keyboard' })).toBeVisible();
  });
});

test.describe('Cart and checkout @regression', () => {
  test('a new guest cart shows its empty state', async ({ cartPage, page }) => {
    await cartPage.open();
    await expect(page.getByText('Your cart is empty.')).toBeVisible();
  });

  test('the cart total reflects the prepared mouse quantity', async ({ cartWithMouse, cartPage }) => {
    await cartPage.open();
    await expect(cartPage.total).toHaveText(`EGP ${cartWithMouse.total}`);
  });

  test('changing a cart quantity recalculates its total', async ({ cartWithMouse, cartPage, page }) => {
    await cartPage.open();
    await page.getByLabel('Quantity for Wireless Mouse').fill('3');
    await page.getByLabel('Quantity for Wireless Mouse').press('Enter');
    await expect(cartPage.total).toHaveText('EGP 1350');
  });

  test('removing the only cart item restores the empty state', async ({ cartWithMouse, cartPage, page }) => {
    await cartPage.open();
    await page.getByRole('button', { name: 'Remove Wireless Mouse' }).click();
    await expect(page.getByText('Your cart is empty.')).toBeVisible();
  });

  test('checkout confirms an order with a unique customer email', async ({ cartWithMouse, page }) => {
    const customer = customerFactory();
    await test.step('submit the prepared cart with a unique contact email', async () => {
      await page.goto('/checkout');
      await page.getByLabel('Email').fill(customer.email);
      await page.getByRole('button', { name: 'Place order' }).click();
    });
    await test.step('verify the resulting order and total', async () => {
      await expect(page.getByRole('heading', { name: 'Order confirmed' })).toBeVisible();
      await expect(page.getByTestId('order-total')).toHaveText('EGP 900');
      await expect(page.getByTestId('order-number')).toContainText('#');
    });
  });

  test('checkout keeps a generated email visible before placing an order', async ({ page }) => {
    const customer = customerFactory();
    await page.goto('/checkout');
    await page.getByLabel('Email').fill(customer.email);
    await expect(page.getByLabel('Email')).toHaveValue(customer.email);
  });

  test('the product page adds one item and updates the cart badge', async ({ page }) => {
    await page.goto('/products/2');
    await page.getByRole('button', { name: 'Add to cart' }).click();
    await expect(page.getByTestId('cart-count')).toHaveText('1');
  });
});

test.describe('Authentication and customer account @smoke @regression', () => {
  test('invalid credentials show the login error from an empty session', async ({ guestPage }) => {
    const login = new LoginPage(guestPage);
    await login.open();
    await login.signIn('missing-user@example.test', 'wrong-password');
    await expect(login.alert).toHaveText('Invalid email or password');
  });

  test('the customer can open the account page', async ({ accountPage, page }) => {
    await accountPage.open();
    await expect(page.getByRole('heading', { name: 'My account' })).toBeVisible();
    await expect(page.getByText('Welcome back')).toBeVisible();
  });

  test('the customer is denied access to the admin dashboard directly', async ({ page }) => {
    await page.goto('/admin');
    await expect(page.getByRole('heading', { name: 'Access denied' })).toBeVisible();
    await expect(page).toHaveURL(/admin$/);
  });

  test('a guest visiting the account is redirected to login', async ({ guestPage }) => {
    await guestPage.goto('/account');
    await expect(guestPage).toHaveURL(/login/);
    await expect(guestPage.getByRole('button', { name: 'Log in' })).toBeVisible();
  });

  test('logout ends the customer session', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Log out' }).click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole('link', { name: 'Login' })).toBeVisible();
    await page.goto('/account');
    await expect(page).toHaveURL(/login/);
  });
});

test.describe('Administrator permissions @regression', () => {
  test('the administrator can open the dashboard', async ({ adminPage }) => {
    await adminPage.goto('/admin');
    await expect(adminPage.getByRole('heading', { name: 'Admin dashboard' })).toBeVisible();
  });

  test('the administrator can view the order management page', async ({ adminPage }) => {
    await adminPage.goto('/admin/orders');
    await expect(adminPage.getByRole('heading', { name: 'Orders' })).toBeVisible();
  });

  test('a seeded sample order remains read only to administrators', async ({ adminPage }) => {
    const response = await adminPage.request.patch('/api/admin/orders/100', { data: { status: 'shipped' } });
    expect(response.status()).toBe(403);
    const body = await response.json();
    expect(body.error).toBe('SAMPLE_ORDER');
  });

  test('customer and administrator sessions expose only their own account links', async ({ adminPage, customerPage }) => {
    await customerPage.goto('/');
    await adminPage.goto('/');
    await expect(customerPage.getByRole('link', { name: 'Admin' })).toHaveCount(0);
    await expect(adminPage.getByRole('link', { name: 'Admin' })).toBeVisible();
    await expect(customerPage.getByRole('link', { name: 'My account' })).toBeVisible();
    await expect(adminPage.getByRole('link', { name: 'My account' })).toBeVisible();
  });

  test('the admin dashboard link is available to administrators', async ({ adminPage }) => {
    await adminPage.goto('/admin');
    await expect(adminPage.getByRole('link', { name: 'Admin' })).toBeVisible();
  });
});

test.describe('Network resilient states @regression', () => {
  test('an empty mocked inventory displays its empty result', async ({ page, productsPage }) => {
    await page.route('**/api/products**', async (route) => route.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
    await page.goto('/search?q=mouse');
    await expect(page.getByText('No products found')).toBeVisible();
  });

  test('a failed product request shows a readable error', async ({ page, productsPage }) => {
    await page.route('**/api/products**', (route) => route.abort());
    await productsPage.open();
    await expect(page.getByRole('alert')).toBeVisible();
  });

  test('an unmatched search term has an explicit no results message', async ({ productsPage, page }) => {
    await productsPage.open();
    await productsPage.searchFor('no-such-item-unique');
    await expect(page.getByText('No products found')).toBeVisible();
  });

  test('the search query is represented in the results heading', async ({ productsPage, page }) => {
    await productsPage.open();
    await productsPage.searchFor('keyboard');
    await expect(page.getByRole('heading', { name: 'Results for "keyboard"' })).toBeVisible();
  });
});

test.describe('Run evidence @smoke @regression', () => {
  test('the footer exposes the running shop build number', async ({ page }, testInfo) => {
    await page.goto('/');
    const build = page.getByTestId('build-number');
    await expect(build).toBeVisible();
    await testInfo.attach('shop-build.txt', { body: await build.innerText(), contentType: 'text/plain' });
  });

  test('checkout accepts a unique generated visitor email', async ({ page }) => {
    const customer = customerFactory({ name: 'QA Visitor' });
    await page.goto('/checkout');
    await page.getByLabel('Email').fill(customer.email);
    await expect(page.getByLabel('Email')).toHaveValue(customer.email);
  });
});
