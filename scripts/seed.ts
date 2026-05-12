import { BatchWriteItemCommand } from '@aws-sdk/client-dynamodb';
import { marshall } from '@aws-sdk/util-dynamodb';
import { ddb, TABLE_NAME } from '../lib/client.js';
import {
  customerKey,
  customerGsi,
  orderHeaderKey,
  orderHeaderGsi,
  orderItemKey,
  orderItemGsi,
  productKey,
} from '../lib/keys.js';

const customers = [
  { customerId: 'c1', name: 'Ada Lovelace', email: 'ada@example.com', createdAt: '2026-01-05T09:00:00Z' },
  { customerId: 'c2', name: 'Grace Hopper', email: 'grace@example.com', createdAt: '2026-02-12T15:30:00Z' },
  { customerId: 'c3', name: 'Alan Turing', email: 'alan@example.com', createdAt: '2026-03-18T11:15:00Z' },
];

const products = [
  { sku: 'AVON-BLACK', name: 'Avon (Black)', price: 145 },
  { sku: 'AVON-TORTOISE', name: 'Avon (Tortoise)', price: 145 },
  { sku: 'GRANBY-CLEAR', name: 'Granby (Clear)', price: 165 },
];

const orders = [
  {
    orderId: 'o100',
    customerId: 'c1',
    createdAt: '2026-03-01T10:00:00Z',
    status: 'DELIVERED' as const,
    items: [{ sku: 'AVON-BLACK', quantity: 1, price: 145 }],
  },
  {
    orderId: 'o101',
    customerId: 'c1',
    createdAt: '2026-04-10T14:00:00Z',
    status: 'SHIPPED' as const,
    items: [
      { sku: 'GRANBY-CLEAR', quantity: 1, price: 165 },
      { sku: 'AVON-TORTOISE', quantity: 1, price: 145 },
    ],
  },
  {
    orderId: 'o200',
    customerId: 'c2',
    createdAt: '2026-04-15T09:30:00Z',
    status: 'PLACED' as const,
    items: [{ sku: 'AVON-BLACK', quantity: 2, price: 145 }],
  },
];

const items: Record<string, any>[] = [];

for (const c of customers) {
  items.push({
    ...customerKey(c.customerId),
    ...customerGsi(c.createdAt),
    entity: 'CUSTOMER',
    ...c,
  });
}

for (const p of products) {
  items.push({
    ...productKey(p.sku),
    entity: 'PRODUCT',
    ...p,
  });
}

for (const o of orders) {
  const total = o.items.reduce((s, i) => s + i.quantity * i.price, 0);
  items.push({
    ...orderHeaderKey(o.orderId),
    ...orderHeaderGsi(o.customerId, o.createdAt, o.orderId),
    entity: 'ORDER',
    orderId: o.orderId,
    customerId: o.customerId,
    createdAt: o.createdAt,
    status: o.status,
    total,
  });
  for (const it of o.items) {
    items.push({
      ...orderItemKey(o.orderId, it.sku),
      ...orderItemGsi(it.sku, o.orderId),
      entity: 'ORDER_ITEM',
      orderId: o.orderId,
      sku: it.sku,
      quantity: it.quantity,
      price: it.price,
    });
  }
}

async function main() {
  // DynamoDB BatchWriteItem max 25 items per request
  for (let i = 0; i < items.length; i += 25) {
    const batch = items.slice(i, i + 25);
    await ddb.send(
      new BatchWriteItemCommand({
        RequestItems: {
          [TABLE_NAME]: batch.map((Item) => ({ PutRequest: { Item: marshall(Item) } })),
        },
      }),
    );
  }
  console.log(`Seeded ${items.length} items into ${TABLE_NAME}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
