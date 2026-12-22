# ShopWise — Agent-ready ecommerce demo

A small React + Vite storefront built as a starting point for the agentify-website workflow.

## Run locally

Requirements: Node.js 22 or newer.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (usually http://localhost:5173).

Create a production build:

```bash
npm run build
npm run preview
```

## What's included

- Product catalogue with search and category filters.
- Cart with quantity updates, removal, subtotal, delivery fee and estimated tax.
- Demo checkout and generated order ID.
- In-memory order status lookup.
- A browser assistant connected to the Neuro SAN network in `ecommerce_shopping_network.hocon`.

## Agent integration surface

The website functions are in `src/services/storeApi.js`. They are deliberately kept separate from React UI code.

The module exports:

- `getProducts({ query, category })`
- `getProductById(productId)`
- `getCart()`
- `getCartSummary()`
- `addToCart(productId, quantity)`
- `updateCartQuantity(productId, quantity)`
- `removeFromCart(productId)`
- `placeOrder({ customerName, email, address, paymentMethod })`
- `getOrderStatus(orderId)`
- `listOrders()`

For browser-side experimentation, the same functions are exposed as `window.storeAPI`.

The agent runtime uses `site-actions.js` to expose these operations as `website_*` tools. The
front agent handles discovery, recommendations, inventory and reversible cart actions.
The `order_management_agent` handles the irreversible demo checkout.

## Agent network

- Network: `ecommerce_shopping_network`
- Front agent: `orchestrator`
- Specialist: `order_management_agent`
- Manifest: `agent-manifest.json`
- Runtime: `runtime/`
- Page actions: `site-actions.js`
- Shared public read: `bridge/bridge-actions.js`

The assistant uses the visitor's own AI provider key through the settings panel. It
creates demo orders only in the current browser tab. It does not create real payments,
shipments, tracking records, refunds or coupons.

## Demo limitations

This is a frontend-only demo. Cart and orders are held in browser memory and reset on refresh. Checkout does not charge a payment method, send an order to a restaurant/warehouse, or create a real shipment. Replace the in-memory functions with authenticated backend APIs before production use.

## Build and test the network

```bash
node C:\Users\amank\Downloads\shopwise-agentic-store\skills\agentify-website\scripts\build_network.mjs ecommerce_shopping_network.hocon --manifest agent-manifest.json
node --test "tests/*.test.mjs"
```

Run the agentified site:

```bash
npm run dev
```
