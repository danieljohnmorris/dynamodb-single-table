/**
 * Access pattern 3: Get an order with all its line items in one query.
 *
 * The order header and line items live under the same partition (PK=ORDER#<id>),
 * so a single Query returns METADATA + every ITEM# row.
 */
import { QueryCommand } from '@aws-sdk/client-dynamodb';
import { unmarshall, marshall } from '@aws-sdk/util-dynamodb';
import { ddb, TABLE_NAME } from '../lib/client.js';

const orderId = process.argv[2] ?? 'o101';

const res = await ddb.send(
  new QueryCommand({
    TableName: TABLE_NAME,
    KeyConditionExpression: 'PK = :pk',
    ExpressionAttributeValues: marshall({ ':pk': `ORDER#${orderId}` }),
  }),
);

const rows = (res.Items ?? []).map((it) => unmarshall(it));
const header = rows.find((r) => r.SK === 'METADATA');
const items = rows.filter((r) => typeof r.SK === 'string' && r.SK.startsWith('ITEM#'));

console.log(`Order ${orderId} for ${header?.customerId} (${header?.status}, £${header?.total})`);
for (const it of items) {
  console.log(`  ${it.quantity} x ${it.sku} @ £${it.price}`);
}
