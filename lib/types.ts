export interface Customer {
  customerId: string;
  name: string;
  email: string;
  createdAt: string;
}

export interface Product {
  sku: string;
  name: string;
  price: number;
}

export interface OrderHeader {
  orderId: string;
  customerId: string;
  status: 'PLACED' | 'SHIPPED' | 'DELIVERED';
  total: number;
  createdAt: string;
}

export interface OrderItem {
  orderId: string;
  sku: string;
  quantity: number;
  price: number;
}
