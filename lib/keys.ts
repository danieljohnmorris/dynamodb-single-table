/**
 * Single-table key design.
 *
 * Entities:
 * - Customer
 * - Order (header + line items, same partition)
 * - Product
 *
 * Six access patterns:
 *   1. Get customer by ID                 -> GetItem(PK=CUST#<id>, SK=METADATA)
 *   2. Get all orders for a customer      -> Query(GSI1, PK=CUST#<id>, SK begins_with ORDER#)
 *   3. Get an order with all line items   -> Query(PK=ORDER#<id>) returns METADATA + ITEM# rows
 *   4. Get product by SKU                 -> GetItem(PK=PRODUCT#<sku>, SK=METADATA)
 *   5. Get all orders containing a SKU    -> Query(GSI1, PK=PRODUCT#<sku>)
 *   6. List all customers (chronological) -> Query(GSI1, PK=CUSTOMER)
 */

export const CUSTOMER_GSI = 'CUSTOMER';

export const customerKey = (customerId: string) => ({
  PK: `CUST#${customerId}`,
  SK: 'METADATA',
});

export const customerGsi = (createdAt: string) => ({
  GSI1PK: CUSTOMER_GSI,
  GSI1SK: createdAt,
});

export const orderHeaderKey = (orderId: string) => ({
  PK: `ORDER#${orderId}`,
  SK: 'METADATA',
});

export const orderHeaderGsi = (customerId: string, createdAt: string, orderId: string) => ({
  GSI1PK: `CUST#${customerId}`,
  GSI1SK: `ORDER#${createdAt}#${orderId}`,
});

export const orderItemKey = (orderId: string, sku: string) => ({
  PK: `ORDER#${orderId}`,
  SK: `ITEM#${sku}`,
});

export const orderItemGsi = (sku: string, orderId: string) => ({
  GSI1PK: `PRODUCT#${sku}`,
  GSI1SK: `ORDER#${orderId}`,
});

export const productKey = (sku: string) => ({
  PK: `PRODUCT#${sku}`,
  SK: 'METADATA',
});
