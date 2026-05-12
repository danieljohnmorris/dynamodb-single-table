import { describe, expect, it } from 'vitest';
import {
  customerKey,
  customerGsi,
  orderHeaderKey,
  orderHeaderGsi,
  orderItemKey,
  orderItemGsi,
  productKey,
  CUSTOMER_GSI,
} from '../lib/keys.js';

describe('key design', () => {
  it('customer rows live under CUST#<id> / METADATA', () => {
    expect(customerKey('c1')).toEqual({ PK: 'CUST#c1', SK: 'METADATA' });
  });

  it('all customers share a constant GSI1PK so listing is one Query', () => {
    expect(customerGsi('2026-01-01').GSI1PK).toBe(CUSTOMER_GSI);
  });

  it('order header and items share the ORDER#<id> partition', () => {
    expect(orderHeaderKey('o1').PK).toBe('ORDER#o1');
    expect(orderItemKey('o1', 'AVON').PK).toBe('ORDER#o1');
  });

  it('order header GSI lets a customer find their orders chronologically', () => {
    const k = orderHeaderGsi('c1', '2026-03-01T10:00:00Z', 'o100');
    expect(k.GSI1PK).toBe('CUST#c1');
    expect(k.GSI1SK).toBe('ORDER#2026-03-01T10:00:00Z#o100');
  });

  it('order item GSI lets a product find every order containing it', () => {
    expect(orderItemGsi('AVON-BLACK', 'o100').GSI1PK).toBe('PRODUCT#AVON-BLACK');
  });

  it('product rows live under PRODUCT#<sku> / METADATA', () => {
    expect(productKey('AVON-BLACK')).toEqual({ PK: 'PRODUCT#AVON-BLACK', SK: 'METADATA' });
  });
});
