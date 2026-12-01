import { createSlice } from '@reduxjs/toolkit';

const stored = localStorage.getItem('odw_cart');

const persist = (items) => localStorage.setItem('odw_cart', JSON.stringify(items));

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    items: stored ? JSON.parse(stored) : [],
  },
  reducers: {
    addToCart: (state, action) => {
      const incoming = action.payload;
      const existing = state.items.find(
        (item) => item.productId === incoming.productId && item.shopId === incoming.shopId
      );
      if (existing) {
        existing.quantity += incoming.quantity || 1;
      } else {
        state.items.push({ ...incoming, quantity: incoming.quantity || 1 });
      }
      persist(state.items);
    },
    setQuantity: (state, action) => {
      const item = state.items.find((row) => row.productId === action.payload.productId);
      if (item) item.quantity = action.payload.quantity;
      state.items = state.items.filter((row) => row.quantity > 0);
      persist(state.items);
    },
    removeFromCart: (state, action) => {
      state.items = state.items.filter((row) => row.productId !== action.payload);
      persist(state.items);
    },
    clearCart: (state) => {
      state.items = [];
      persist(state.items);
    },
  },
});

export const { addToCart, setQuantity, removeFromCart, clearCart } = cartSlice.actions;
export default cartSlice.reducer;
