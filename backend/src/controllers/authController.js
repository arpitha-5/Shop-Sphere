import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { getDbStatus } from '../config/db.js';
import { signToken } from '../middleware/authMiddleware.js';
import { memoryStore } from '../services/memoryStore.js';

const retiredSeedEmails = new Set(['arpitha@arpitha.store', 'admin@arpitha.store']);

export async function register(req, res) {
  try {
    const { name, email, password } = req.body;
    const normalizedName = typeof name === 'string' ? name.trim() : '';
    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    if (
      !normalizedName ||
      normalizedName.length > 100 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) ||
      typeof password !== 'string' ||
      password.length < 12 ||
      Buffer.byteLength(password, 'utf8') > 72
    ) {
      return res.status(400).json({
        message: 'Enter a valid name and email, and a password between 12 and 72 bytes',
      });
    }

    if (getDbStatus()) {
      const exists = await User.findOne({ email: normalizedEmail });
      if (exists) return res.status(409).json({ message: 'Email already registered' });

      const user = await User.create({
        name: normalizedName,
        email: normalizedEmail,
        password,
        role: 'customer',
      });
      const token = signToken(user);
      return res.status(201).json({
        token,
        user: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          role: user.role,
          memberSince: user.createdAt.toISOString().slice(0, 10),
        },
      });
    }

    const existsMem = memoryStore.users.find(
      (u) => u.email.toLowerCase() === normalizedEmail
    );
    if (existsMem) return res.status(409).json({ message: 'Email already registered' });

    const newUser = {
      id: `user-${Date.now()}`,
      name: normalizedName,
      email: normalizedEmail,
      password: bcrypt.hashSync(password, 12),
      role: 'customer',
      memberSince: new Date().toISOString().slice(0, 10),
      wishlist: [],
    };
    memoryStore.users.push(newUser);
    return res.status(201).json({
      token: signToken(newUser),
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        memberSince: newUser.memberSince,
      },
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: 'Email already registered' });
    }
    console.error('Registration failed:', err);
    return res.status(500).json({ message: 'Unable to create account' });
  }
}

export async function login(req, res) {
  try {
    const { email, password } = req.body;
    if (
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      password.length === 0 ||
      Buffer.byteLength(password, 'utf8') > 72
    ) {
      return res.status(400).json({ message: 'Email and password required' });
    }
    const normalizedEmail = email.trim().toLowerCase();
    const configuredAdminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    if (
      retiredSeedEmails.has(normalizedEmail) &&
      normalizedEmail !== configuredAdminEmail
    ) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    if (getDbStatus()) {
      const user = await User.findOne({ email: normalizedEmail });
      if (!user || !(await user.comparePassword(password))) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }
      return res.json({
        token: signToken(user),
        user: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          role: user.role,
          phone: user.phone,
          memberSince: user.createdAt.toISOString().slice(0, 10),
        },
      });
    }

    const memUser = memoryStore.users.find(
      (u) => u.email.toLowerCase() === normalizedEmail
    );
    if (!memUser || !bcrypt.compareSync(password, memUser.password)) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    return res.json({
      token: signToken(memUser),
      user: {
        id: memUser.id,
        name: memUser.name,
        email: memUser.email,
        role: memUser.role,
        phone: memUser.phone,
        memberSince: memUser.memberSince,
      },
    });
  } catch (err) {
    console.error('Login failed:', err);
    return res.status(500).json({ message: 'Unable to sign in' });
  }
}

export async function getMe(req, res) {
  if (getDbStatus()) {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    return res.json({ user });
  }
  const user = memoryStore.users.find((u) => u.id === req.user.id);
  if (!user) return res.status(404).json({ message: 'User not found' });
  const { password: _pwd, ...safe } = user;
  return res.json({ user: safe });
}
