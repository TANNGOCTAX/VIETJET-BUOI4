/**
 * Persistent client-side Cart state stored in localStorage.
 * All totals are recalculated from integer VND prices on read.
 */

const CART_STORAGE_KEY = 'vietjet_demo_cart_v1';

const cartListeners = new Set();
let cartItems = loadCartFromStorage();

function loadCartFromStorage() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item) =>
        item &&
        typeof item.key === 'string' &&
        typeof item.unitPriceVnd === 'number' &&
        Number.isFinite(item.unitPriceVnd)
    );
  } catch {
    return [];
  }
}

function saveCartToStorage() {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
  } catch (err) {
    console.warn('[Cart] Unable to persist cart to localStorage:', err.message);
  }
}

function notifyCartListeners() {
  const snapshot = getCartSnapshot();
  for (const fn of cartListeners) {
    try {
      fn(snapshot);
    } catch (err) {
      console.error('[Cart] Listener error:', err);
    }
  }
}

export function getCartSnapshot() {
  const items = cartItems.map((item) => ({ ...item }));
  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalVnd = items.reduce((sum, item) => sum + Math.round(item.unitPriceVnd) * item.quantity, 0);
  return {
    items,
    totalCount,
    uniqueCount: items.length,
    totalVnd,
  };
}

export const cartState = {
  getSnapshot: getCartSnapshot,

  subscribe(fn) {
    cartListeners.add(fn);
    return () => cartListeners.delete(fn);
  },

  upsertItem(newItem) {
    const existingIndex = cartItems.findIndex((i) => i.key === newItem.key);
    let action = 'added';

    if (existingIndex >= 0) {
      const current = cartItems[existingIndex];
      const nextQty = Math.min(20, current.quantity + (newItem.quantity || 1));
      cartItems[existingIndex] = {
        ...current,
        quantity: nextQty,
        unitPriceVnd: Math.round(Number(newItem.unitPriceVnd)),
      };
      action = 'updated';
    } else {
      cartItems.push({
        ...newItem,
        quantity: Math.max(1, Math.min(20, Number(newItem.quantity) || 1)),
        unitPriceVnd: Math.round(Number(newItem.unitPriceVnd)),
        addedAt: new Date().toISOString(),
      });
    }

    saveCartToStorage();
    notifyCartListeners();
    return action;
  },

  updateQuantity(key, quantity) {
    const idx = cartItems.findIndex((i) => i.key === key);
    if (idx < 0) return;
    const safeQty = Math.max(1, Math.min(20, Number(quantity) || 1));
    cartItems[idx] = { ...cartItems[idx], quantity: safeQty };
    saveCartToStorage();
    notifyCartListeners();
  },

  removeItem(key) {
    cartItems = cartItems.filter((i) => i.key !== key);
    saveCartToStorage();
    notifyCartListeners();
  },

  clearCart() {
    cartItems = [];
    saveCartToStorage();
    notifyCartListeners();
  },
};
