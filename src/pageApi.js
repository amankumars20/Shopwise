import { products } from "./data/products.js";
import {
  addToCart,
  checkAddToCart,
  checkPlaceOrder,
  checkUpdateCartQuantity,
  getCart,
  getCartSummary,
  getOrderStatus,
  getProductById,
  getProducts,
  getStoreState,
  listOrders,
  placeOrder,
  removeFromCart,
  updateCartQuantity
} from "./services/storeApi.js";

const notifyStateChange = () => {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("shopwise:state-change"));
  }
};

export const page = {
  catalogIds: () => products.map(product => product.id),
  getState: getStoreState,
  getProducts,
  getProductById,
  getCart,
  getCartSummary,
  getOrderStatus,
  listOrders,
  addToCart(productId, quantity = 1) {
    const check = checkAddToCart(productId, quantity);
    if (!check.ok) return check;
    addToCart(productId, quantity);
    notifyStateChange();
    return { ok: true, state: getStoreState() };
  },
  updateCartQuantity(productId, quantity) {
    const check = checkUpdateCartQuantity(productId, quantity);
    if (!check.ok) return check;
    updateCartQuantity(productId, quantity);
    notifyStateChange();
    return { ok: true, state: getStoreState() };
  },
  removeFromCart(productId) {
    removeFromCart(productId);
    notifyStateChange();
    return { ok: true, state: getStoreState() };
  },
  checkPlaceOrder,
  placeOrder(args) {
    const check = checkPlaceOrder(args);
    if (!check.ok) return check;
    const order = placeOrder(args);
    notifyStateChange();
    return { ok: true, order };
  }
};
