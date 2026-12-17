import { faker } from '@faker-js/faker';

export type CheckoutCustomer = { name: string; email: string };
export function customerFactory(overrides: Partial<CheckoutCustomer> = {}): CheckoutCustomer {
  const suffix = `${Date.now()}-${faker.string.alphanumeric(6).toLowerCase()}`;
  return {
    name: faker.person.fullName(),
    email: `shopguard-${suffix}@example.test`,
    ...overrides,
  };
}
