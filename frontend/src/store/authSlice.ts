import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Address, User } from '@/types';

const AUTH_STORAGE_KEY = 'arpitha_auth_v2';

interface AuthState {
  user: User | null;
  token: string | null;
  addresses: Address[];
}

function loadAuth(): AuthState {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        user: parsed.user ?? null,
        token: parsed.token ?? null,
        addresses: Array.isArray(parsed.addresses) ? parsed.addresses : [],
      };
    }
  } catch {
    // ignore
  }
  return { user: null, token: null, addresses: [] };
}

function persistAuth(state: AuthState) {
  try {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore
  }
}

const initialState: AuthState = loadAuth();

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials(state, action: PayloadAction<{ user: User; token: string }>) {
      if (state.user?.id !== action.payload.user.id) {
        state.addresses = [];
      }
      state.user = action.payload.user;
      state.token = action.payload.token;
      persistAuth(state);
    },
    updateProfile(state, action: PayloadAction<Partial<User>>) {
      if (state.user) {
        state.user = { ...state.user, ...action.payload };
        persistAuth(state);
      }
    },
    logout(state) {
      state.user = null;
      state.token = null;
      state.addresses = [];
      persistAuth(state);
    },
    addAddress(state, action: PayloadAction<Omit<Address, 'id'>>) {
      const newAddr: Address = {
        ...action.payload,
        id: `addr-${Date.now()}`,
      };
      if (newAddr.isDefault) {
        state.addresses.forEach((a) => {
          a.isDefault = false;
        });
      }
      state.addresses.push(newAddr);
      persistAuth(state);
    },
    deleteAddress(state, action: PayloadAction<string>) {
      state.addresses = state.addresses.filter((a) => a.id !== action.payload);
      persistAuth(state);
    },
    setDefaultAddress(state, action: PayloadAction<string>) {
      state.addresses.forEach((a) => {
        a.isDefault = a.id === action.payload;
      });
      persistAuth(state);
    },
  },
});

export const {
  setCredentials,
  updateProfile,
  logout,
  addAddress,
  deleteAddress,
  setDefaultAddress,
} = authSlice.actions;

export default authSlice.reducer;
