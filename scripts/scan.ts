/**
 * Diagnostic: scan every row in the table.
 *
 * Not an access pattern - just here for debugging the seed.
 */
import { ScanCommand } from '@aws-sdk/client-dynamodb';
import { unmarshall } from '@aws-sdk/util-dynamodb';
import { ddb, TABLE_NAME } from '../lib/client.js';

const res = await ddb.send(new ScanCommand({ TableName: TABLE_NAME }));
const rows = (res.Items ?? []).map((it) => unmarshall(it));

const groups = new Map<string, any[]>();
for (const r of rows) {
  const key = r.entity ?? 'UNKNOWN';
  if (!groups.has(key)) groups.set(key, []);
  groups.get(key)!.push(r);
}

for (const [entity, items] of groups) {
  console.log(`\n${entity} (${items.length})`);
  for (const it of items) {
    console.log(`  PK=${it.PK}  SK=${it.SK}`);
  }
}
