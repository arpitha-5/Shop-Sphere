import Coupon from '../models/Coupon.js';
import Address from '../models/Address.js';
import Newsletter from '../models/Newsletter.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import { getDbStatus } from '../config/db.js';
import { memoryStore } from '../services/memoryStore.js';

// ================= COUPONS =================
export async function getCoupons(_req, res) {
  if (getDbStatus()) {
    const coupons = await Coupon.find({ active: true }).lean();
    return res.json({ coupons });
  }
  return res.json({ coupons: memoryStore.coupons.filter((c) => c.active !== false) });
}

export async function validateCoupon(req, res) {
  const { code, subtotal = 0 } = req.body;
  const normalized = String(code || '').trim().toUpperCase();
  const list = getDbStatus() ? await Coupon.find({ active: true }).lean() : memoryStore.coupons;
  const match = list.find((c) => c.code === normalized);
  if (!match) return res.status(404).json({ valid: false, message: 'Coupon not found' });
  if (Number(subtotal) < match.minOrder) {
    return res.status(400).json({
      valid: false,
      message: `Minimum order of $${match.minOrder} required`,
    });
  }
  return res.json({ valid: true, coupon: match });
}

export async function createCoupon(req, res) {
  const { code, description, discountType = 'percent', discountValue, minOrder = 0, maxDiscount } =
    req.body;
  if (!code || !discountValue) {
    return res.status(400).json({ message: 'Code and discount value required' });
  }
  const normalized = code.trim().toUpperCase();
  const couponObj = {
    code: normalized,
    description: description || `${discountValue}${discountType === 'percent' ? '%' : '$'} off`,
    discountType,
    discountValue: Number(discountValue),
    minOrder: Number(minOrder) || 0,
    maxDiscount: maxDiscount ? Number(maxDiscount) : undefined,
    active: true,
  };

  if (getDbStatus()) {
    const created = await Coupon.findOneAndUpdate({ code: normalized }, couponObj, {
      upsert: true,
      new: true,
    });
    return res.status(201).json({ coupon: created });
  }

  const idx = memoryStore.coupons.findIndex((c) => c.code === normalized);
  if (idx !== -1) memoryStore.coupons[idx] = couponObj;
  else memoryStore.coupons.unshift(couponObj);
  return res.status(201).json({ coupon: couponObj });
}

export async function deleteCoupon(req, res) {
  const code = req.params.code.toUpperCase();
  if (getDbStatus()) {
    await Coupon.findOneAndDelete({ code });
  } else {
    memoryStore.coupons = memoryStore.coupons.filter((c) => c.code !== code);
  }
  return res.json({ message: 'Coupon removed' });
}

// ================= ADDRESSES =================
export async function getAddresses(req, res) {
  const userId = req.user.id;
  if (getDbStatus()) {
    const addresses = await Address.find({ userId }).lean();
    return res.json({ addresses });
  }
  return res.json({
    addresses: memoryStore.addresses.filter((a) => a.userId === userId),
  });
}

export async function createAddress(req, res) {
  const userId = req.user.id;
  const payload = { ...req.body, userId, id: `addr-${Date.now()}` };

  if (getDbStatus()) {
    if (payload.isDefault) {
      await Address.updateMany({ userId }, { isDefault: false });
    }
    const created = await Address.create(payload);
    return res.status(201).json({ address: created });
  }

  if (payload.isDefault) {
    memoryStore.addresses.forEach((a) => {
      if (a.userId === userId) a.isDefault = false;
    });
  }
  memoryStore.addresses.push(payload);
  return res.status(201).json({ address: payload });
}

export async function deleteAddress(req, res) {
  const { id } = req.params;
  const userId = req.user.id;
  if (getDbStatus()) {
    await Address.findOneAndDelete({
      userId,
      $or: [{ id }, { _id: id }],
    });
  } else {
    memoryStore.addresses = memoryStore.addresses.filter(
      (address) => address.id !== id || address.userId !== userId
    );
  }
  return res.json({ message: 'Address deleted' });
}

// ================= WISHLIST =================
export async function toggleWishlistApi(req, res) {
  const userId = req.user.id;
  const { productId } = req.body;
  if (!productId) return res.status(400).json({ message: 'productId required' });

  if (getDbStatus() && req.user?.id) {
    const user = await User.findById(userId);
    if (user) {
      const exists = user.wishlist.includes(productId);
      user.wishlist = exists
        ? user.wishlist.filter((p) => p !== productId)
        : [productId, ...user.wishlist];
      await user.save();
      return res.json({ wishlist: user.wishlist });
    }
  }

  const memUser = memoryStore.users.find((u) => u.id === userId);
  if (memUser) {
    const exists = memUser.wishlist.includes(productId);
    memUser.wishlist = exists
      ? memUser.wishlist.filter((p) => p !== productId)
      : [productId, ...memUser.wishlist];
    return res.json({ wishlist: memUser.wishlist });
  }
  return res.json({ wishlist: [] });
}

// ================= NEWSLETTER =================
export async function subscribeNewsletter(req, res) {
  const { email, source = 'storefront' } = req.body;
  if (!email || !String(email).includes('@')) {
    return res.status(400).json({ message: 'Valid email required' });
  }
  const cleanEmail = String(email).trim().toLowerCase();

  if (getDbStatus()) {
    await Newsletter.findOneAndUpdate(
      { email: cleanEmail },
      { email: cleanEmail, source },
      { upsert: true }
    );
  } else if (!memoryStore.subscribers.some((s) => s.email === cleanEmail)) {
    memoryStore.subscribers.unshift({
      email: cleanEmail,
      source,
      createdAt: new Date().toISOString().slice(0, 10),
    });
  }
  return res.status(201).json({
    subscribed: true,
    message: 'Welcome to the Arpitha update list',
  });
}

// ================= STYLE CONCIERGE (SMART PRODUCT ADVISOR) =================
export async function conciergeRecommend(req, res) {
  const { query = '' } = req.body;
  const q = String(query).toLowerCase();

  const products = getDbStatus()
    ? await Product.find({}).lean()
    : memoryStore.products;

  // Parse budget hints like "under 250", "< 300", "below $200"
  const budgetMatch = q.match(/(?:under|below|less than|<|max)\s*\$?\s*(\d+)/i);
  const maxBudget = budgetMatch ? Number(budgetMatch[1]) : null;

  let catFilter = null;
  if (/\b(men|mens|suit|blazer|overcoat|jeans|oxford|chelsea)\b/.test(q)) catFilter = 'men';
  else if (/\b(women|womens|dress|silk|trench|blouse|skirt|heel)\b/.test(q)) catFilter = 'women';
  else if (/\b(tech|audio|headphone|speaker|camera|watch|keyboard|lamp|earbud|turntable)\b/.test(q))
    catFilter = 'electronics';
  else if (/\b(bag|tote|watch|chronograph|sunglasses|scarf|wallet|perfume|gift|necklace|backpack)\b/.test(q))
    catFilter = 'accessories';

  const keywords = q
    .replace(/under|below|less|than|for|with|and|the|need|want|show|me|gift|best/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2);

  let scored = products.map((p) => {
    let score = p.rating;
    if (catFilter && p.category === catFilter) score += 8;
    const text = `${p.name} ${p.brand} ${p.category} ${p.shortDescription} ${p.collectionTag}`.toLowerCase();
    for (const kw of keywords) {
      if (text.includes(kw)) score += 6;
    }
    if (p.isBestSeller) score += 1.5;
    return { product: p, score };
  });

  if (maxBudget) {
    scored = scored.filter((s) => s.product.price <= maxBudget);
  }

  scored.sort((a, b) => b.score - a.score);
  const picks = scored.slice(0, 3).map((s) => s.product);

  let reply = 'Here are curated pieces from our Atelier tailored to your request:';
  if (picks.length === 0) {
    reply = 'No exact match under those constraints—here are our top-rated signature picks instead:';
  } else if (maxBudget) {
    reply = `Here are our finest selections under $${maxBudget}:`;
  } else if (catFilter) {
    reply = `Selected from our ${catFilter.toUpperCase()} edit based on quality & client ratings:`;
  }

  return res.json({
    reply,
    products: picks.length > 0 ? picks : products.slice(0, 3),
  });
}
