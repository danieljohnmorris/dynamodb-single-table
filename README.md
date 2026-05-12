# dynamodb-single-table

A worked single-table DynamoDB design: four entities, six access patterns, one table, one GSI. Deployable on LocalStack Hobby (no Pro features needed).

## Entities

- Customer
- Order (header + line items, same partition)
- Product

## Access patterns

| # | Pattern | Operation |
|---|---|---|
| 1 | Get customer by ID | `GetItem(PK=CUST#<id>, SK=METADATA)` |
| 2 | Get all orders for a customer, newest first | `Query(GSI1, PK=CUST#<id>, SK begins_with ORDER#)` |
| 3 | Get an order with all line items | `Query(PK=ORDER#<id>)` |
| 4 | Get product by SKU | `GetItem(PK=PRODUCT#<sku>, SK=METADATA)` |
| 5 | Every order containing a SKU | `Query(GSI1, PK=PRODUCT#<sku>)` |
| 6 | List all customers chronologically | `Query(GSI1, PK=CUSTOMER)` |

The table has one GSI (`GSI1`) that all the cross-partition patterns piggyback on. Single-table designs typically need one or two GSIs; this example uses one.

## Quick start

```sh
cp .env.example .env
docker compose up -d            # LocalStack (free tier, just DynamoDB)
pnpm install
pnpm run deploy                 # create the table + GSI
pnpm run seed                   # populate sample customers, products, orders
pnpm run scan                   # see every row grouped by entity
```

Then run any of the access patterns:

```sh
pnpm run query:customer-orders c1
pnpm run query:order-detail o101
pnpm run query:product-orders AVON-BLACK
pnpm run query:all-customers
```

Get items use raw AWS CLI:

```sh
AWS_ACCESS_KEY_ID=test AWS_SECRET_ACCESS_KEY=test aws --endpoint-url=http://localhost:4566 \
  dynamodb get-item --table-name dst-app \
  --key '{"PK":{"S":"CUST#c1"},"SK":{"S":"METADATA"}}'
```

## Author

Built by [Daniel John Morris](https://danieljohnmorris.com). Part of a series on production-grade backend patterns on AWS.
