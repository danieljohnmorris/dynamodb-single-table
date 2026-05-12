import { App } from 'aws-cdk-lib';
import { SingleTableStack } from '../lib/stack.js';

const app = new App();
new SingleTableStack(app, 'DstSingleTable', {
  env: { region: process.env.AWS_REGION ?? 'eu-west-2' },
});
