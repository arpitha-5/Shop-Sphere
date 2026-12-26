export type ThemeStyle = 'editorial' | 'minimal' | 'dark';

export type AccentPreset =
  | 'bronze'
  | 'obsidian'
  | 'gold'
  | 'emerald'
  | 'cobalt'
  | 'crimson';

export type CardRadius = 'sharp' | 'soft' | 'rounded';

export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'INR';

export interface ThemeConfig {
  style: ThemeStyle;
  accent: AccentPreset;
  radius: CardRadius;
  currency: CurrencyCode;
  studioOpen: boolean;
}

export type CategorySlug =
  | 'all'
  | 'men'
  | 'women'
  | 'electronics'
  | 'accessories'
  | 'collections';

export interface ProductSpec {
  label: string;
  value: string;
}

export interface ProductColor {
  name: string;
  hex: string;
}

export interface Review {
  id: string;
  productId: string;
  userName: string;
  userAvatar?: string;
  rating: number;
  title: string;
  comment: string;
  verifiedPurchase: boolean;
  createdAt: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  brand: string;
  category: Exclude<CategorySlug, 'all' | 'collections'>;
  collectionTag: string;
  price: number;
  originalPrice: number;
  discountPercent: number;
  rating: number;
  reviewCount: number;
  images: string[];
  colors: ProductColor[];
  sizes: string[];
  stock: number;
  badge?: 'New' | 'Trending' | 'Best Seller' | 'Limited' | 'Exclusive';
  isTrending?: boolean;
  isNewArrival?: boolean;
  isBestSeller?: boolean;
  shortDescription: string;
  description: string;
  specifications: ProductSpec[];
  deliveryDays: string;
}

export interface CollectionItem {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  categoryLink: string;
  itemCount: number;
  tag: string;
}

export interface CartItem {
  productId: string;
  product: Product;
  quantity: number;
  selectedColor: string;
  selectedSize: string;
}

export interface Coupon {
  code: string;
  description: string;
  discountType: 'percent' | 'fixed';
  discountValue: number;
  minOrder: number;
  maxDiscount?: number;
}

export interface Address {
  id: string;
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  label: 'Home' | 'Work' | 'Other';
  isDefault?: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'customer' | 'admin';
  avatar?: string;
  phone?: string;
  memberSince: string;
}

export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Processing'
  | 'Packed'
  | 'Shipped'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Cancelled'
  | 'Return Requested';

export interface OrderTimelineEvent {
  status: OrderStatus;
  timestamp: string;
  description: string;
  completed: boolean;
}

export interface Order {
  id: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  items: {
    productId: string;
    name: string;
    brand: string;
    image: string;
    price: number;
    quantity: number;
    selectedColor: string;
    selectedSize: string;
  }[];
  shippingAddress: Address;
  deliveryMethod: 'standard' | 'express' | 'same-day';
  paymentMethod: 'razorpay' | 'card' | 'upi' | 'mock';
  paymentStatus: 'Paid' | 'Pending' | 'Refunded';
  paymentId?: string;
  currency?: CurrencyCode;
  subtotal: number;
  discount: number;
  tax: number;
  shippingFee: number;
  total: number;
  couponCode?: string;
  status: OrderStatus;
  estimatedDelivery: string;
  createdAt: string;
  timeline: OrderTimelineEvent[];
  returnReason?: string;
}

export type SortOption =
  | 'featured'
  | 'newest'
  | 'price-asc'
  | 'price-desc'
  | 'rating'
  | 'discount';

export interface FilterState {
  category: CategorySlug;
  search: string;
  brands: string[];
  priceRange: [number, number];
  minRating: number;
  colors: string[];
  sizes: string[];
  inStockOnly: boolean;
  collectionTag: string;
  sortBy: SortOption;
}
