import { DynamoDBClient } from '@aws-sdk/client-dynamodb';

const endpoint = process.env.AWS_ENDPOINT_URL;
export const ddb = new DynamoDBClient(endpoint ? { endpoint } : {});
export { TABLE_NAME } from './stack.js';
