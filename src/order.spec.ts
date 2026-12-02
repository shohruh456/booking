import { orderTotal } from './order.js';

describe('orderTotal', () => {
  it('adds the price of each item multiplied by its quantity', () => {
    expect(
      orderTotal([
        { price: 10, quantity: 2 },
        { price: 5, quantity: 3 },
      ]),
    ).toBe(35);
  });
});
