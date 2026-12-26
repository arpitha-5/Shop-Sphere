import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    slug: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    brand: { type: String, required: true },
    category: {
      type: String,
      enum: ['men', 'women', 'electronics', 'accessories'],
      required: true,
    },
    collectionTag: { type: String, default: 'autumn-atelier' },
    price: { type: Number, required: true, min: 0 },
    originalPrice: { type: Number, required: true, min: 0 },
    discountPercent: { type: Number, default: 0 },
    rating: { type: Number, default: 4.8 },
    reviewCount: { type: Number, default: 0 },
    images: [{ type: String }],
    colors: [{ name: String, hex: String }],
    sizes: [{ type: String }],
    stock: { type: Number, default: 10, min: 0 },
    badge: { type: String },
    isTrending: { type: Boolean, default: false },
    isNewArrival: { type: Boolean, default: false },
    isBestSeller: { type: Boolean, default: false },
    shortDescription: { type: String },
    description: { type: String },
    specifications: [{ label: String, value: String }],
    deliveryDays: { type: String, default: '2–3 business days' },
  },
  { timestamps: true }
);

export default mongoose.model('Product', productSchema);
