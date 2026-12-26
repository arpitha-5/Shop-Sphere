import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import {
  AccentPreset,
  CardRadius,
  CurrencyCode,
  ThemeConfig,
  ThemeStyle,
} from '@/types';

const STORAGE_KEY = 'arpitha_theme_v1';

function loadInitialTheme(): ThemeConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<ThemeConfig>;
      return {
        style: parsed.style ?? 'editorial',
        accent: parsed.accent ?? 'bronze',
        radius: parsed.radius ?? 'soft',
        currency: parsed.currency ?? 'USD',
        studioOpen: false,
      };
    }
  } catch {
    // ignore storage errors
  }
  return {
    style: 'editorial',
    accent: 'bronze',
    radius: 'soft',
    currency: 'USD',
    studioOpen: false,
  };
}

function saveTheme(config: ThemeConfig) {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        style: config.style,
        accent: config.accent,
        radius: config.radius,
        currency: config.currency,
      })
    );
  } catch {
    // ignore storage errors
  }
}

const initialState: ThemeConfig = loadInitialTheme();

const themeSlice = createSlice({
  name: 'theme',
  initialState,
  reducers: {
    setThemeStyle(state, action: PayloadAction<ThemeStyle>) {
      state.style = action.payload;
      if (action.payload === 'dark' && state.accent === 'obsidian') {
        state.accent = 'gold';
      } else if (action.payload === 'editorial' && state.accent === 'gold') {
        state.accent = 'bronze';
      }
      saveTheme(state);
    },
    setAccentPreset(state, action: PayloadAction<AccentPreset>) {
      state.accent = action.payload;
      saveTheme(state);
    },
    setCardRadius(state, action: PayloadAction<CardRadius>) {
      state.radius = action.payload;
      saveTheme(state);
    },
    setCurrency(state, action: PayloadAction<CurrencyCode>) {
      state.currency = action.payload;
      saveTheme(state);
    },
    setThemeStudioOpen(state, action: PayloadAction<boolean>) {
      state.studioOpen = action.payload;
    },
    toggleThemeStudio(state) {
      state.studioOpen = !state.studioOpen;
    },
  },
});

export const {
  setThemeStyle,
  setAccentPreset,
  setCardRadius,
  setCurrency,
  setThemeStudioOpen,
  toggleThemeStudio,
} = themeSlice.actions;

export default themeSlice.reducer;
