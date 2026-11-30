import { createSlice } from "@reduxjs/toolkit";

const STORAGE_KEY = "berwaz_cart";

function loadItems() {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function persist(items) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // ignore write errors (private browsing, quota, etc.)
  }
}

function sameLine(a, b) {
  return (
    a.productId === b.productId &&
    a.variantId === b.variantId &&
    a.size === b.size
  );
}

const guestCartSlice = createSlice({
  name: "guestCart",
  // Always start empty (even on the client) so the first client render
  // matches the server-rendered HTML; real localStorage content is loaded
  // afterwards via `hydrate()`, dispatched from a mount-time effect.
  initialState: { items: [] },
  reducers: {
    hydrate: (state) => {
      state.items = loadItems();
    },
    addItem: (state, action) => {
      const line = action.payload;
      const existing = state.items.find((i) => sameLine(i, line));
      if (existing) {
        existing.qty += line.qty || 1;
      } else {
        state.items.push({ ...line, qty: line.qty || 1 });
      }
      persist(state.items);
    },
    incQty: (state, action) => {
      const item = state.items.find(
        (i) =>
          i.productId === action.payload.productId &&
          i.variantId === action.payload.variantId &&
          i.size === action.payload.size
      );
      if (item) item.qty += 1;
      persist(state.items);
    },
    decQty: (state, action) => {
      const item = state.items.find(
        (i) =>
          i.productId === action.payload.productId &&
          i.variantId === action.payload.variantId &&
          i.size === action.payload.size
      );
      if (item) item.qty = Math.max(1, item.qty - 1);
      persist(state.items);
    },
    removeItem: (state, action) => {
      state.items = state.items.filter(
        (i) =>
          !(
            i.productId === action.payload.productId &&
            i.variantId === action.payload.variantId &&
            i.size === action.payload.size
          )
      );
      persist(state.items);
    },
    clearCart: (state) => {
      state.items = [];
      persist(state.items);
    },
  },
});

export const { hydrate, addItem, incQty, decQty, removeItem, clearCart } =
  guestCartSlice.actions;

export function selectCartTotals(items) {
  const subtotal = items.reduce(
    (sum, i) => sum + (i.price || 0) * (i.qty || 0),
    0
  );
  const count = items.reduce((sum, i) => sum + (i.qty || 0), 0);
  return { subtotal, count };
}

export default guestCartSlice.reducer;
