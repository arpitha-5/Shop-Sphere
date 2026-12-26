export function validateRuntimeConfig() {
  const isProduction = process.env.NODE_ENV === 'production';
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (adminEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(adminEmail)) {
    throw new Error('ADMIN_EMAIL must be a valid email address');
  }
  if (Boolean(adminEmail) !== Boolean(adminPassword)) {
    throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD must be configured together');
  }
  if (adminPassword && adminPassword.length < 12) {
    throw new Error('ADMIN_PASSWORD must be at least 12 characters');
  }

  if (!isProduction) return;

  const required = [
    'MONGO_URI',
    'JWT_SECRET',
    'ADMIN_EMAIL',
    'ADMIN_PASSWORD',
    'RAZORPAY_KEY_ID',
    'RAZORPAY_KEY_SECRET',
    'CLIENT_URL',
  ];
  const missing = required.filter((key) => !process.env[key]?.trim());
  if (missing.length > 0) {
    throw new Error(`Missing required production configuration: ${missing.join(', ')}`);
  }
  if (process.env.JWT_SECRET.length < 32) {
    throw new Error('JWT_SECRET must be at least 32 characters in production');
  }
  if (/^(your_|replace_|development|change_me)/i.test(process.env.JWT_SECRET)) {
    throw new Error('JWT_SECRET must be replaced with a randomly generated secret');
  }
  if (process.env.ADMIN_PASSWORD.length < 12) {
    throw new Error('ADMIN_PASSWORD must be at least 12 characters in production');
  }
  if (/^(your_|replace_|change_me)/i.test(process.env.ADMIN_PASSWORD)) {
    throw new Error('ADMIN_PASSWORD must not use a placeholder value');
  }
  if (
    /^(your_|replace_|change_me|placeholder)/i.test(process.env.RAZORPAY_KEY_ID) ||
    /^(your_|replace_|change_me|placeholder)/i.test(process.env.RAZORPAY_KEY_SECRET)
  ) {
    throw new Error('Production payment credentials cannot use placeholder values');
  }

  const clientUrl = new URL(process.env.CLIENT_URL);
  if (clientUrl.protocol !== 'https:' && !['localhost', '127.0.0.1'].includes(clientUrl.hostname)) {
    throw new Error('CLIENT_URL must use HTTPS in production');
  }
  if (/localhost|127\.0\.0\.1/i.test(process.env.MONGO_URI)) {
    throw new Error('Production must use a remote MongoDB connection');
  }
}
