import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CreditCard,
  Heart,
  LogOut,
  MapPin,
  Package,
  Plus,
  Settings,
  Trash2,
  User as UserIcon,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAppDispatch, useAppSelector } from '@/store';
import {
  addAddress,
  deleteAddress,
  logout,
  setDefaultAddress,
  updateProfile,
} from '@/store/authSlice';
import { addressService } from '@/services/shopService';
import { formatCurrency } from '@/utils/pricing';
import { EmptyState } from '@/components/ui/Primitives';

export const AccountPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const { user, addresses } = useAppSelector((s) => s.auth);
  const orders = useAppSelector((s) => s.orders.orders);
  const wishlistEntries = useAppSelector((s) => s.wishlist.entries);
  const currency = useAppSelector((s) => s.theme.currency);

  const [tab, setTab] = useState<'profile' | 'orders' | 'addresses' | 'payments'>(
    'profile'
  );

  // Profile form
  const [name, setName] = useState(user?.name ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');

  // New Address form
  const [showNewAddr, setShowNewAddr] = useState(false);
  const [addrLine1, setAddrLine1] = useState('');
  const [addrCity, setAddrCity] = useState('');
  const [addrState, setAddrState] = useState('');
  const [addrZip, setAddrZip] = useState('');
  const [addrLabel, setAddrLabel] = useState<'Home' | 'Work' | 'Other'>('Home');

  if (!user) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20">
        <EmptyState
          icon={<UserIcon size={26} />}
          title="Sign In to View Your Account"
          description="Access your saved addresses, private order history, and client concierge preferences."
          action={
            <Link to="/auth" className="ss-btn-primary px-7 py-3 text-xs font-semibold">
              Go to Sign In
            </Link>
          }
        />
      </div>
    );
  }

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    dispatch(updateProfile({ name, phone }));
    toast.success('Profile updated');
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addrLine1.trim() || !addrCity.trim()) {
      toast.error('Enter street address and city');
      return;
    }
    const newAddr = {
      fullName: user.name,
      phone: user.phone ?? '+1 (415) 890-3421',
      line1: addrLine1.trim(),
      city: addrCity.trim(),
      state: addrState.trim() || 'NY',
      postalCode: addrZip.trim() || '10001',
      country: 'United States',
      label: addrLabel,
      isDefault: addresses.length === 0,
    };
    await addressService.createAddress(newAddr);
    dispatch(addAddress(newAddr));
    setAddrLine1('');
    setAddrCity('');
    setAddrState('');
    setAddrZip('');
    setShowNewAddr(false);
    toast.success('Address saved');
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[var(--ss-border)] mb-8">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[var(--ss-accent)] font-semibold">
            Client Portal
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold mt-1">
            Hello, {user.name}
          </h1>
          <p className="text-xs text-[var(--ss-text-muted)] mt-1">
            {user.email} · Member since {user.memberSince}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {user.role === 'admin' && (
            <Link
              to="/admin"
              className="ss-btn-primary px-4 py-2 text-xs font-semibold"
            >
              Open Admin Dashboard
            </Link>
          )}

          <button
            type="button"
            onClick={() => {
              dispatch(logout());
              navigate('/auth');
            }}
            className="px-4 py-2 rounded-full border border-rose-500/30 text-rose-500 text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-rose-500/10"
          >
            <LogOut size={14} /> Sign Out
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3 ss-card p-3 space-y-1">
          {[
            { id: 'profile' as const, label: 'Profile & Settings', icon: <Settings size={16} /> },
            { id: 'orders' as const, label: `Order History (${orders.length})`, icon: <Package size={16} /> },
            { id: 'addresses' as const, label: `Saved Addresses (${addresses.length})`, icon: <MapPin size={16} /> },
            { id: 'payments' as const, label: 'Payment Information', icon: <CreditCard size={16} /> },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                tab === item.id
                  ? 'bg-[var(--ss-accent)] text-[var(--ss-accent-contrast)]'
                  : 'hover:bg-[var(--ss-surface-elevated)] text-[var(--ss-text)]'
              }`}
            >
              {item.icon}
              {item.label}
            </button>
          ))}

          <Link
            to="/wishlist"
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium hover:bg-[var(--ss-surface-elevated)] text-[var(--ss-text)]"
          >
            <Heart size={16} /> Saved Wishlist ({wishlistEntries.length})
          </Link>
        </aside>

        {/* Main Content */}
        <div className="lg:col-span-9">
          {tab === 'profile' && (
            <form onSubmit={handleSaveProfile} className="ss-card p-6 sm:p-8 space-y-5 max-w-2xl">
              <h2 className="font-display text-2xl font-semibold">Account Settings</h2>
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-semibold block mb-1.5">Full Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-[var(--ss-bg)] border border-[var(--ss-border)] text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold block mb-1.5">Email Address</label>
                  <input
                    type="email"
                    value={user.email}
                    disabled
                    className="w-full px-4 py-3 rounded-xl bg-[var(--ss-surface-elevated)] border border-[var(--ss-border)] text-sm opacity-75"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold block mb-1.5">Phone Number</label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-[var(--ss-bg)] border border-[var(--ss-border)] text-sm"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="ss-btn-primary px-6 py-3 text-xs font-semibold"
              >
                Save Changes
              </button>
            </form>
          )}

          {tab === 'orders' && (
            <div className="space-y-4">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="ss-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-3">
                      <span className="font-display text-lg font-semibold">{order.id}</span>
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[var(--ss-accent-soft)] text-[var(--ss-accent)]">
                        {order.status}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--ss-text-muted)]">
                      {order.items.length} item(s) · Total {formatCurrency(order.total, currency)} · Est.{' '}
                      {order.estimatedDelivery}
                    </p>
                  </div>
                  <Link
                    to={`/orders/track?id=${order.id}`}
                    className="ss-btn-outline px-5 py-2.5 text-xs font-semibold hover:border-[var(--ss-accent)] w-fit"
                  >
                    Track & Manage →
                  </Link>
                </div>
              ))}
            </div>
          )}

          {tab === 'addresses' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl font-semibold">Saved Addresses</h2>
                <button
                  type="button"
                  onClick={() => setShowNewAddr(!showNewAddr)}
                  className="ss-btn-primary px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <Plus size={14} /> Add Address
                </button>
              </div>

              {showNewAddr && (
                <form onSubmit={handleAddAddress} className="ss-card p-5 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={addrLine1}
                      onChange={(e) => setAddrLine1(e.target.value)}
                      placeholder="Street Address"
                      className="px-3.5 py-2.5 rounded-xl bg-[var(--ss-bg)] border border-[var(--ss-border)] text-sm"
                    />
                    <input
                      type="text"
                      value={addrCity}
                      onChange={(e) => setAddrCity(e.target.value)}
                      placeholder="City"
                      className="px-3.5 py-2.5 rounded-xl bg-[var(--ss-bg)] border border-[var(--ss-border)] text-sm"
                    />
                    <input
                      type="text"
                      value={addrState}
                      onChange={(e) => setAddrState(e.target.value)}
                      placeholder="State"
                      className="px-3.5 py-2.5 rounded-xl bg-[var(--ss-bg)] border border-[var(--ss-border)] text-sm"
                    />
                    <input
                      type="text"
                      value={addrZip}
                      onChange={(e) => setAddrZip(e.target.value)}
                      placeholder="Postal Code"
                      className="px-3.5 py-2.5 rounded-xl bg-[var(--ss-bg)] border border-[var(--ss-border)] text-sm"
                    />
                  </div>
                  <div className="flex items-center justify-between pt-2">
                    <select
                      value={addrLabel}
                      onChange={(e) => setAddrLabel(e.target.value as 'Home' | 'Work' | 'Other')}
                      className="px-3 py-2 rounded-lg bg-[var(--ss-bg)] border border-[var(--ss-border)] text-xs"
                    >
                      <option value="Home">Home</option>
                      <option value="Work">Work</option>
                      <option value="Other">Other</option>
                    </select>
                    <button
                      type="submit"
                      className="ss-btn-primary px-5 py-2 text-xs font-semibold"
                    >
                      Save Address
                    </button>
                  </div>
                </form>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {addresses.map((addr) => (
                  <div key={addr.id} className="ss-card p-5 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-widest text-[var(--ss-accent)]">
                        {addr.label} {addr.isDefault && '· Default'}
                      </span>
                      <div className="flex items-center gap-2">
                        {!addr.isDefault && (
                          <button
                            type="button"
                            onClick={() => dispatch(setDefaultAddress(addr.id))}
                            className="text-xs text-[var(--ss-accent)] hover:underline"
                          >
                            Set Default
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={async () => {
                            await addressService.deleteAddress(addr.id);
                            dispatch(deleteAddress(addr.id));
                          }}
                          className="text-rose-500 p-1"
                          aria-label="Delete address"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                    <p className="text-sm font-semibold">{addr.fullName}</p>
                    <p className="text-xs text-[var(--ss-text-muted)]">
                      {addr.line1}, {addr.city}, {addr.state} {addr.postalCode}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'payments' && (
            <div className="ss-card p-6 sm:p-8 space-y-4">
              <h2 className="font-display text-2xl font-semibold">Payment Methods & History</h2>
              <div className="p-4 rounded-xl bg-[var(--ss-surface-elevated)] border border-[var(--ss-border)] flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <CreditCard size={20} className="text-[var(--ss-accent)]" />
                  <div>
                    <p className="text-sm font-semibold">Razorpay Verified Wallet & Cards</p>
                    <p className="text-xs text-[var(--ss-text-muted)]">
                      Visa •••• 4242 · Server-verified checkout enabled
                    </p>
                  </div>
                </div>
                <span className="text-xs text-emerald-600 font-semibold">Active</span>
              </div>

              <div className="space-y-2 pt-3">
                <h3 className="text-xs font-semibold uppercase tracking-widest text-[var(--ss-text-muted)]">
                  Recent Transactions
                </h3>
                {orders.map((o) => (
                  <div
                    key={o.id}
                    className="py-3 border-b border-[var(--ss-border)] flex items-center justify-between text-xs"
                  >
                    <span>
                      {o.id} ({o.paymentMethod.toUpperCase()})
                    </span>
                    <span className="font-semibold">
                      {formatCurrency(o.total, currency)} · {o.paymentStatus}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
