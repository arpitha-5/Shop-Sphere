import 'dotenv/config';
import { pathToFileURL } from 'node:url';
import Product from '../models/Product.js';
import Coupon from '../models/Coupon.js';
import Review from '../models/Review.js';
import User from '../models/User.js';
import { connectDB, getDbStatus } from '../config/db.js';
import { validateRuntimeConfig } from '../config/runtimeConfig.js';
import {
  SEED_COUPONS,
  SEED_PRODUCTS,
  SEED_REVIEWS,
} from '../data/seedCatalog.js';

async function provisionAdminFromEnvironment() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) return;

  const existing = await User.findOne({ email });
  if (existing) {
    if (existing.role !== 'admin') {
      throw new Error('ADMIN_EMAIL already belongs to a non-admin user');
    }
    const name = process.env.ADMIN_NAME?.trim() || 'Store Administrator';
    const passwordMatches = await existing.comparePassword(password);
    if (!passwordMatches || existing.name !== name) {
      existing.name = name;
      if (!passwordMatches) existing.password = password;
      await existing.save();
    }
    return;
  }

  await User.create({
    name: process.env.ADMIN_NAME?.trim() || 'Store Administrator',
    email,
    password,
    role: 'admin',
  });
  console.log('Provisioned administrator account from environment');
}

export async function seedDatabaseIfEmpty() {
  if (!getDbStatus()) return;

  await provisionAdminFromEnvironment();
  if (process.env.NODE_ENV === 'production') return;

  const productCount = await Product.countDocuments();
  if (productCount === 0) {
    await Product.insertMany(SEED_PRODUCTS);
    console.log(`Seeded ${SEED_PRODUCTS.length} products into MongoDB`);
  }

  if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    try {
      validateRuntimeConfig();
      await connectDB();
      await seedDatabaseIfEmpty();
      await User.db?.close();
    } catch (err) {
      console.error('Database seeding failed:', err);
      process.exitCode = 1;
    }
  }

  const couponCount = await Coupon.countDocuments();
  if (couponCount === 0) {
    await Coupon.insertMany(SEED_COUPONS);
  }

  const reviewCount = await Review.countDocuments();
  if (reviewCount === 0) {
    await Review.insertMany(SEED_REVIEWS);
  }
}
