/**
 * Access pattern 2: Get all orders for a customer, most recent first.
 *
 * Query GSI1 with GSI1PK = CUST#<id> and GSI1SK begins_with ORDER#,
 * ScanIndexForward false for reverse-chronological.
 */
import { QueryCommand } from '@aws-sdk/client-dynamodb';
import { unmarshall, marshall } from '@aws-sdk/util-dynamodb';
import { ddb, TABLE_NAME } from '../lib/client.js';

const customerId = process.argv[2] ?? 'c1';

const res = await ddb.send(
  new QueryCommand({
    TableName: TABLE_NAME,
    IndexName: 'GSI1',
    KeyConditionExpression: 'GSI1PK = :pk AND begins_with(GSI1SK, :sk)',
    ExpressionAttributeValues: marshall({
      ':pk': `CUST#${customerId}`,
      ':sk': 'ORDER#',
    }),
    ScanIndexForward: false,
  }),
);

const orders = (res.Items ?? []).map((it) => unmarshall(it));
console.log(`Orders for ${customerId}:`);
for (const o of orders) {
  console.log(`  ${o.orderId}  ${o.status}  £${o.total}  ${o.createdAt}`);
}
