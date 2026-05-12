/**
 * Access pattern 6: List every customer, chronologically.
 *
 * Customer rows expose GSI1PK = CUSTOMER (a constant) and GSI1SK = createdAt,
 * so a Query on GSI1 with that PK returns all customers, sorted by signup time.
 *
 * Caveat: GSI1PK = CUSTOMER is a single partition, which is fine for small
 * to mid sizes but does not scale to millions of customers. For that you would
 * shard by month, region, or letter of the alphabet.
 */
import { QueryCommand } from '@aws-sdk/client-dynamodb';
import { unmarshall, marshall } from '@aws-sdk/util-dynamodb';
import { ddb, TABLE_NAME } from '../lib/client.js';

const res = await ddb.send(
  new QueryCommand({
    TableName: TABLE_NAME,
    IndexName: 'GSI1',
    KeyConditionExpression: 'GSI1PK = :pk',
    ExpressionAttributeValues: marshall({ ':pk': 'CUSTOMER' }),
  }),
);

const customers = (res.Items ?? []).map((it) => unmarshall(it));
console.log('All customers (oldest first):');
for (const c of customers) {
  console.log(`  ${c.customerId}  ${c.name}  ${c.email}  (joined ${c.createdAt})`);
}
