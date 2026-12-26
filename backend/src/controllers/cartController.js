import Cart from '../models/Cart.js';
import User from '../models/User.js';
import { getDbStatus } from '../config/db.js';
import { memoryStore } from '../services/memoryStore.js';

export async function getCart(req, res) {
  const userId = req.user.id;
  if (getDbStatus()) {
    const cart = await Cart.findOne({ userId });
    return res.json({ items: cart?.items || [] });
  }
  return res.json({ items: memoryStore.carts.get(userId) || [] });
}

export async function addToCart(req, res) {
  const userId = req.user.id;
  const { productId, quantity = 1, selectedColor = 'Default', selectedSize = 'One Size' } =
    req.body;
  if (!productId || quantity < 1) {
    return res.status(400).json({ message: 'Valid productId and positive quantity required' });
  }

  if (getDbStatus()) {
    let cart = await Cart.findOne({ userId });
    if (!cart) cart = new Cart({ userId, items: [] });
    const existing = cart.items.find(
      (i) => i.productId === productId && i.selectedColor === selectedColor && i.selectedSize === selectedSize
    );
    if (existing) existing.quantity += quantity;
    else cart.items.push({ productId, quantity, selectedColor, selectedSize });
    await cart.save();
    return res.status(201).json({ items: cart.items });
  }

  const list = memoryStore.carts.get(userId) || [];
  const existing = list.find(
    (i) => i.productId === productId && i.selectedColor === selectedColor && i.selectedSize === selectedSize
  );
  if (existing) existing.quantity += quantity;
  else list.push({ productId, quantity, selectedColor, selectedSize });
  memoryStore.carts.set(userId, list);
  return res.status(201).json({ items: list });
}

export async function updateCartItem(req, res) {
  const userId = req.user.id;
  const { id } = req.params;
  const { quantity } = req.body;
  if (quantity < 1) return res.status(400).json({ message: 'Quantity must be >= 1' });

  if (getDbStatus()) {
    const cart = await Cart.findOne({ userId });
    if (!cart) return res.status(404).json({ message: 'Cart not found' });
    const item = cart.items.find((i) => i.productId === id);
    if (item) item.quantity = quantity;
    await cart.save();
    return res.json({ items: cart.items });
  }

  const list = memoryStore.carts.get(userId) || [];
  const item = list.find((i) => i.productId === id);
  if (item) item.quantity = quantity;
  return res.json({ items: list });
}

export async function removeCartItem(req, res) {
  const userId = req.user.id;
  const { id } = req.params;

  if (getDbStatus()) {
    const cart = await Cart.findOne({ userId });
    if (cart) {
      cart.items = cart.items.filter((i) => i.productId !== id);
      await cart.save();
      return res.json({ items: cart.items });
    }
    return res.json({ items: [] });
  }

  const list = (memoryStore.carts.get(userId) || []).filter((i) => i.productId !== id);
  memoryStore.carts.set(userId, list);
  return res.json({ items: list });
}

export async function getWishlist(req, res) {
  const userId = req.user.id;
  if (getDbStatus()) {
    const user = await User.findById(userId);
    return res.json({ wishlist: user?.wishlist || [] });
  }
  const user = memoryStore.users.find((u) => u.id === userId);
  return res.json({ wishlist: user?.wishlist || [] });
}
