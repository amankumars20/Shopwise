import { categories, products } from "../data/products.js";

// Demo-only in-memory store. Replace these functions with real backend API calls
// when connecting a production inventory, payment or fulfilment system.
let cart = [];
let orders = [];
let stateVersion = 0;

const clone = (value) => JSON.parse(JSON.stringify(value));

export function getProducts({ query = "", category = "All" } = {}) {
  const q = query.trim().toLowerCase();
  return clone(products.filter((p) =>
    (category === "All" || p.category === category) &&
    (!q || `${p.name} ${p.category} ${p.description}`.toLowerCase().includes(q))
  ));
}

export function getPublicStoreState() {
  return {
    products: clone(products),
    categories: clone(categories),
    policies: {
      delivery: { freeThreshold: 1500, fee: 79 },
      taxRate: 0.05,
      returns: "7-day return window",
      payment: "Cash on delivery or demo online payment",
      realPayment: false,
      realShipment: false,
      realTracking: false,
      refunds: false,
      coupons: false,
      orderCancellation: false
    }
  };
}

export function getProductById(productId) {
  const product = products.find((p) => p.id === productId);
  return product ? clone(product) : null;
}

export function getCart() {
  return clone(cart.map((item) => ({
    ...item,
    product: getProductById(item.productId),
    lineTotal: getProductById(item.productId).price * item.quantity
  })));
}

export function addToCart(productId, quantity = 1) {
  const check = checkAddToCart(productId, quantity);
  if (!check.ok) throw new Error(check.reason);
  const existing = cart.find((item) => item.productId === productId);
  const nextQuantity = (existing?.quantity || 0) + quantity;
  if (existing) existing.quantity = nextQuantity;
  else cart.push({ productId, quantity });
  stateVersion += 1;
  return getCartSummary();
}

export function checkAddToCart(productId, quantity = 1) {
  const product = products.find((p) => p.id === productId);
  if (!product) return { ok: false, reason: "Product not found." };
  if (!Number.isInteger(quantity) || quantity < 1) {
    return { ok: false, reason: "Quantity must be at least 1." };
  }
  const existing = cart.find((item) => item.productId === productId);
  const nextQuantity = (existing?.quantity || 0) + quantity;
  if (nextQuantity > product.stock) {
    return { ok: false, reason: `Only ${product.stock} units are available.` };
  }
  return { ok: true };
}

export function updateCartQuantity(productId, quantity) {
  const check = checkUpdateCartQuantity(productId, quantity);
  if (!check.ok) throw new Error(check.reason);
  const item = cart.find((entry) => entry.productId === productId);
  if (quantity === 0) cart = cart.filter((entry) => entry.productId !== productId);
  else item.quantity = quantity;
  stateVersion += 1;
  return getCartSummary();
}

export function checkUpdateCartQuantity(productId, quantity) {
  if (!Number.isInteger(quantity) || quantity < 0) {
    return { ok: false, reason: "Quantity must be zero or a positive whole number." };
  }
  const item = cart.find((entry) => entry.productId === productId);
  if (!item) return { ok: false, reason: "Item is not in the cart." };
  const product = products.find((p) => p.id === productId);
  if (quantity > product.stock) {
    return { ok: false, reason: `Only ${product.stock} units are available.` };
  }
  return { ok: true };
}

export function removeFromCart(productId) {
  cart = cart.filter((item) => item.productId !== productId);
  stateVersion += 1;
  return getCartSummary();
}

export function getCartSummary() {
  const items = getCart();
  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
  const shipping = subtotal === 0 || subtotal >= 1500 ? 0 : 79;
  const tax = Math.round(subtotal * 0.05);
  return { items, itemCount: items.reduce((sum, item) => sum + item.quantity, 0), subtotal, shipping, tax, total: subtotal + shipping + tax };
}

export function checkPlaceOrder({
  customerName,
  email,
  address,
  paymentMethod = "Cash on delivery",
  expectedVersion
} = {}) {
  const summary = getCartSummary();
  if (!summary.itemCount) return { ok: false, reason: "Your cart is empty." };
  if (!customerName?.trim() || !email?.trim() || !address?.trim()) {
    return { ok: false, reason: "Name, email and delivery address are required." };
  }
  if (!Number.isInteger(expectedVersion) || expectedVersion !== stateVersion) {
    return { ok: false, reason: "Your cart changed. Read the latest cart and try again." };
  }
  if (!["Cash on delivery", "Demo online payment"].includes(paymentMethod)) {
    return { ok: false, reason: "Choose a supported payment method." };
  }
  return {
    ok: true,
    details: {
      items: summary.items.map((item) => `${item.quantity} x ${item.product.name}`).join(", "),
      total: summary.total,
      customerName,
      email,
      address,
      paymentMethod
    }
  };
}

export function placeOrder(args = {}) {
  const check = checkPlaceOrder(args);
  if (!check.ok) throw new Error(check.reason);
  const { customerName, email, address, paymentMethod = "Cash on delivery" } = args;
  const summary = getCartSummary();
  const order = {
    id: `SW-${Date.now().toString().slice(-8)}`,
    status: "Confirmed",
    createdAt: new Date().toISOString(),
    customer: { customerName, email, address },
    paymentMethod,
    ...summary
  };
  orders.unshift(clone(order));
  cart = [];
  stateVersion += 1;
  return clone(order);
}

export function getOrderStatus(orderId) {
  const order = orders.find((entry) => entry.id.toLowerCase() === String(orderId).toLowerCase());
  if (!order) return null;
  return { orderId: order.id, status: order.status, createdAt: order.createdAt, itemCount: order.itemCount, total: order.total, deliveryAddress: order.customer.address };
}

export function listOrders() {
  return clone(orders);
}

export function getStoreState() {
  return {
    ...getPublicStoreState(),
    cart: getCart(),
    cartSummary: getCartSummary(),
    latestOrder: orders[0] ? clone(orders[0]) : null,
    orders: clone(orders),
    stateVersion
  };
}

// Stable browser-facing tool surface for the agent bridge.
// The agentify skill can inspect these functions and wire them as website tools.
export const storeTools = {
  getProducts,
  getProductById,
  getCart,
  getCartSummary,
  addToCart,
  updateCartQuantity,
  removeFromCart,
  placeOrder,
  getOrderStatus,
  listOrders,
  getPublicStoreState,
  getStoreState,
  checkAddToCart,
  checkUpdateCartQuantity,
  checkPlaceOrder
};

if (typeof window !== "undefined") {
  window.storeAPI = storeTools;
}