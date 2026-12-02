export interface OrderItem {
  price: number;
  quantity: number;
}

export function orderTotal(items: OrderItem[]): number {
  return items.reduce((total, item) => total + item.price * item.quantity, 0);
}
