import { page } from "./src/pageApi.js";

class SiteActions {
  static registerActions(actions) {
    actions.register(SiteActions.getStoreStateAction());
    actions.register(SiteActions.getProductByIdAction());
    actions.register(SiteActions.getCartAction());
    actions.register(SiteActions.getCartSummaryAction());
    actions.register(SiteActions.getOrderStatusAction());
    actions.register(SiteActions.listOrdersAction());
    actions.register(SiteActions.addToCartAction());
    actions.register(SiteActions.updateCartQuantityAction());
    actions.register(SiteActions.removeFromCartAction());
    actions.register(SiteActions.placeOrderAction());
  }

  static getStoreStateAction() {
    return {
      name: "get_store_state",
      description: "Read the live ShopWise catalog, categories, cart, cart summary, latest order, order history, policies and state version. Call it before answering about products, stock, cart totals or policies, and again in each turn that needs current state.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => page.getState()
    };
  }

  static getProductByIdAction() {
    return {
      name: "get_product_by_id",
      description: "Read one live product by its id from website_get_store_state. Call it when the visitor asks for details about a specific product.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["productId"],
        properties: {
          productId: {
            type: "string",
            enum: page.catalogIds(),
            description: "A product id from website_get_store_state."
          }
        }
      },
      execute: args => page.getProductById(args.productId)
    };
  }

  static getCartAction() {
    return {
      name: "get_cart",
      description: "Read the live cart with product details and line totals. Call it before answering about cart contents.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => page.getCart()
    };
  }

  static getCartSummaryAction() {
    return {
      name: "get_cart_summary",
      description: "Read the live item count, subtotal, delivery fee, tax and total. Call it before answering about cart totals or delivery fees.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => page.getCartSummary()
    };
  }

  static getOrderStatusAction() {
    return {
      name: "get_order_status",
      description: "Read the status and details of a demo order by its order id. Call it only when the visitor provides an order id.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["orderId"],
        properties: {
          orderId: {
            type: "string",
            minLength: 1,
            description: "The demo order id the visitor gave."
          }
        }
      },
      execute: args => page.getOrderStatus(args.orderId)
    };
  }

  static listOrdersAction() {
    return {
      name: "list_orders",
      description: "Read the demo orders created in this browser tab. Call it when the visitor asks for their recent demo orders.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => page.listOrders()
    };
  }

  static addToCartAction() {
    return {
      name: "add_to_cart",
      description: "Add a quantity of one live product to the cart. Call it only when the visitor asks, using an id from website_get_store_state. Returns the updated state or ok false with a reason.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["productId", "quantity"],
        properties: {
          productId: {
            type: "string",
            enum: page.catalogIds(),
            description: "A product id from website_get_store_state."
          },
          quantity: {
            type: "integer",
            minimum: 1,
            maximum: 100,
            description: "The quantity to add."
          }
        }
      },
      execute: args => page.addToCart(args.productId, args.quantity)
    };
  }

  static updateCartQuantityAction() {
    return {
      name: "update_cart_quantity",
      description: "Set the quantity of one cart item. Use zero to remove it. Call it only when the visitor asks, using a product id from the live cart.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["productId", "quantity"],
        properties: {
          productId: {
            type: "string",
            enum: page.catalogIds(),
            description: "A product id from the live cart."
          },
          quantity: {
            type: "integer",
            minimum: 0,
            maximum: 100,
            description: "The exact quantity; zero removes the item."
          }
        }
      },
      execute: args => page.updateCartQuantity(args.productId, args.quantity)
    };
  }

  static removeFromCartAction() {
    return {
      name: "remove_from_cart",
      description: "Remove one product from the live cart. Call it only when the visitor asks, using a product id from the live cart.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["productId"],
        properties: {
          productId: {
            type: "string",
            enum: page.catalogIds(),
            description: "A product id from the live cart."
          }
        }
      },
      execute: args => page.removeFromCart(args.productId)
    };
  }

  static placeOrderAction() {
    return {
      name: "place_order",
      description: "Place a demo order for the current cart. First ask for the visitor's name, email, delivery address and payment choice. In the same turn you call it, first call website_get_store_state and pass its current stateVersion as expectedVersion. The browser asks the visitor to confirm. No real payment or shipment is created.",
      effect: "irreversible",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["customerName", "email", "address", "paymentMethod", "expectedVersion"],
        properties: {
          customerName: {
            type: "string",
            minLength: 1,
            maxLength: 80,
            description: "The visitor's full name."
          },
          email: {
            type: "string",
            format: "email",
            minLength: 1,
            maxLength: 120,
            description: "The visitor's email address."
          },
          address: {
            type: "string",
            minLength: 1,
            maxLength: 240,
            description: "The visitor's delivery address."
          },
          paymentMethod: {
            type: "string",
            enum: ["Cash on delivery", "Demo online payment"],
            description: "The demo payment choice."
          },
          expectedVersion: {
            type: "integer",
            minimum: 0,
            description: "The current stateVersion from website_get_store_state in this turn."
          }
        }
      },
      execute: args => page.placeOrder(args)
    };
  }
}

export const registerActions = SiteActions.registerActions;
