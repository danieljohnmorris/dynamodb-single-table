/**
 * Access pattern 5: Get every order that contains a given SKU.
 *
 * Order-item rows expose GSI1PK = PRODUCT#<sku>, so a Query on GSI1 returns
 * one row per order that bought this SKU. Each row carries the orderId, so
 * a second lookup can fetch the header if needed.
 */
import { QueryCommand } from '@aws-sdk/client-dynamodb';
import { unmarshall, marshall } from '@aws-sdk/util-dynamodb';
import { ddb, TABLE_NAME } from '../lib/client.js';

const sku = process.argv[2] ?? 'AVON-BLACK';

const res = await ddb.send(
  new QueryCommand({
    TableName: TABLE_NAME,
    IndexName: 'GSI1',
    KeyConditionExpression: 'GSI1PK = :pk',
    ExpressionAttributeValues: marshall({ ':pk': `PRODUCT#${sku}` }),
  }),
);

const rows = (res.Items ?? []).map((it) => unmarshall(it));
console.log(`Orders containing ${sku}:`);
for (const r of rows) {
  console.log(`  ${r.orderId}  qty=${r.quantity}  £${r.price}`);
}
