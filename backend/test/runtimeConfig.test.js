import assert from 'node:assert/strict';
import { test } from 'node:test';
import { validateRuntimeConfig } from '../src/config/runtimeConfig.js';

const configKeys = [
  'NODE_ENV',
  'MONGO_URI',
  'JWT_SECRET',
  'ADMIN_EMAIL',
  'ADMIN_PASSWORD',
  'ADMIN_NAME',
  'RAZORPAY_KEY_ID',
  'RAZORPAY_KEY_SECRET',
  'CLIENT_URL',
];

function withEnvironment(values, run) {
  const previous = Object.fromEntries(
    configKeys.map((key) => [key, process.env[key]])
  );
  for (const key of configKeys) delete process.env[key];
  Object.assign(process.env, values);
  try {
    run();
  } finally {
    for (const key of configKeys) {
      if (previous[key] === undefined) delete process.env[key];
      else process.env[key] = previous[key];
    }
  }
}

const validProductionConfig = {
  NODE_ENV: 'production',
  MONGO_URI: 'mongodb+srv://cluster.example.net/store',
  JWT_SECRET: 's'.repeat(48),
  ADMIN_EMAIL: 'owner@example.com',
  ADMIN_PASSWORD: 'unique-password-at-least-twelve',
  RAZORPAY_KEY_ID: 'rzp_live_example',
  RAZORPAY_KEY_SECRET: 'payment-secret-example',
  CLIENT_URL: 'https://store.example.com',
};

test('allows local development without production credentials', () => {
  withEnvironment({ NODE_ENV: 'development' }, () => {
    assert.doesNotThrow(validateRuntimeConfig);
  });
});

test('accepts a fully configured production environment', () => {
  withEnvironment(validProductionConfig, () => {
    assert.doesNotThrow(validateRuntimeConfig);
  });
});

test('rejects missing production configuration', () => {
  withEnvironment({ NODE_ENV: 'production' }, () => {
    assert.throws(validateRuntimeConfig, /Missing required production configuration/);
  });
});

test('rejects a placeholder production JWT secret', () => {
  withEnvironment(
    { ...validProductionConfig, JWT_SECRET: 'replace_with_a_random_secret_at_least_32_characters' },
    () => {
      assert.throws(validateRuntimeConfig, /randomly generated secret/);
    }
  );
});
