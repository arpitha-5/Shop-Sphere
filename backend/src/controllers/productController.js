import Product from '../models/Product.js';
import Review from '../models/Review.js';
import { getDbStatus } from '../config/db.js';
import { memoryStore } from '../services/memoryStore.js';

export async function getProducts(req, res) {
  try {
    const {
      category,
      q,
      brand,
      maxPrice,
      minRating,
      color,
      size,
      inStock,
      collectionTag,
      sort,
    } = req.query;

    let list;
    if (getDbStatus()) {
      list = await Product.find({}).lean();
    } else {
      list = [...memoryStore.products];
    }

    if (category && category !== 'all' && category !== 'collections') {
      list = list.filter((p) => p.category === category);
    }
    if (collectionTag) {
      list = list.filter((p) => p.collectionTag === collectionTag);
    }
    if (q) {
      const needle = String(q).toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(needle) ||
          p.brand.toLowerCase().includes(needle) ||
          p.category.toLowerCase().includes(needle) ||
          (p.shortDescription || '').toLowerCase().includes(needle)
      );
    }
    if (brand) {
      const brands = String(brand).split(',');
      list = list.filter((p) => brands.includes(p.brand));
    }
    if (maxPrice) {
      list = list.filter((p) => p.price <= Number(maxPrice));
    }
    if (minRating) {
      list = list.filter((p) => p.rating >= Number(minRating));
    }
    if (inStock === 'true') {
      list = list.filter((p) => p.stock > 0);
    }
    if (color) {
      const cNeedle = String(color).toLowerCase();
      list = list.filter((p) =>
        (p.colors || []).some((c) => c.name.toLowerCase().includes(cNeedle))
      );
    }
    if (size) {
      list = list.filter((p) => (p.sizes || []).includes(String(size)));
    }

    switch (sort) {
      case 'price-asc':
        list.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        list.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        list.sort((a, b) => b.rating - a.rating);
        break;
      case 'discount':
        list.sort((a, b) => b.discountPercent - a.discountPercent);
        break;
      case 'newest':
        list.sort((a, b) => Number(b.isNewArrival ?? false) - Number(a.isNewArrival ?? false));
        break;
      default:
        list.sort((a, b) => Number(b.isBestSeller ?? false) - Number(a.isBestSeller ?? false));
    }

    return res.json({ count: list.length, products: list });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
}

export async function getProductById(req, res) {
  try {
    const { id } = req.params;
    if (getDbStatus()) {
      const product = await Product.findOne({ $or: [{ id }, { slug: id }] }).lean();
      if (!product) return res.status(404).json({ message: 'Product not found' });
      const reviews = await Review.find({ productId: product.id })
        .sort({ createdAt: -1 })
        .lean();
      return res.json({ product, reviews });
    }
    const product = memoryStore.products.find((p) => p.id === id || p.slug === id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    const reviews = memoryStore.reviews.filter((r) => r.productId === product.id);
    return res.json({ product, reviews });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
}

export async function getAllReviews(_req, res) {
  try {
    if (getDbStatus()) {
      const reviews = await Review.find({}).sort({ createdAt: -1 }).lean();
      return res.json({ reviews });
    }
    return res.json({ reviews: memoryStore.reviews });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
}

export async function addProductReview(req, res) {
  try {
    const { id } = req.params;
    const { userName, rating, title, comment } = req.body;
    if (!title || !comment || !rating) {
      return res.status(400).json({ message: 'Rating, title, and comment required' });
    }

    const numericRating = Math.min(5, Math.max(1, Number(rating)));
    const newReview = {
      id: `rev-${Date.now()}`,
      productId: id,
      userId: req.user?.id || 'guest',
      userName: userName || 'Verified Client',
      rating: numericRating,
      title: title.trim(),
      comment: comment.trim(),
      verifiedPurchase: true,
      createdAt: new Date().toISOString().slice(0, 10),
    };

    if (getDbStatus()) {
      const created = await Review.create(newReview);
      const prodReviews = await Review.find({ productId: id });
      const avg =
        prodReviews.reduce((s, r) => s + r.rating, 0) / Math.max(1, prodReviews.length);
      await Product.findOneAndUpdate(
        { id },
        { rating: Number(avg.toFixed(1)), $inc: { reviewCount: 1 } }
      );
      return res.status(201).json({ review: created });
    }

    memoryStore.reviews.unshift(newReview);
    const prod = memoryStore.products.find((p) => p.id === id);
    if (prod) {
      const prodReviews = memoryStore.reviews.filter((r) => r.productId === id);
      const avg =
        prodReviews.reduce((s, r) => s + r.rating, 0) / Math.max(1, prodReviews.length);
      prod.rating = Number(avg.toFixed(1));
      prod.reviewCount += 1;
    }
    return res.status(201).json({ review: newReview });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
}

export async function createProduct(req, res) {
  try {
    const payload = req.body;
    if (!payload.name || !payload.price) {
      return res.status(400).json({ message: 'Product name and price required' });
    }
    const normalized = {
      ...payload,
      id: payload.id || `custom-${Date.now()}`,
      slug:
        payload.slug ||
        `${payload.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString(36)}`,
    };

    if (getDbStatus()) {
      const created = await Product.create(normalized);
      return res.status(201).json({ product: created });
    }
    memoryStore.products.unshift(normalized);
    return res.status(201).json({ product: normalized });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
}

export async function updateProduct(req, res) {
  try {
    const { id } = req.params;
    if (getDbStatus()) {
      const updated = await Product.findOneAndUpdate({ id }, req.body, { new: true });
      if (!updated) return res.status(404).json({ message: 'Product not found' });
      return res.json({ product: updated });
    }
    const idx = memoryStore.products.findIndex((p) => p.id === id);
    if (idx === -1) return res.status(404).json({ message: 'Product not found' });
    memoryStore.products[idx] = { ...memoryStore.products[idx], ...req.body };
    return res.json({ product: memoryStore.products[idx] });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
}

export async function deleteProduct(req, res) {
  try {
    const { id } = req.params;
    if (getDbStatus()) {
      await Product.findOneAndDelete({ id });
      return res.json({ message: 'Deleted' });
    }
    memoryStore.products = memoryStore.products.filter((p) => p.id !== id);
    return res.json({ message: 'Deleted' });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
}
