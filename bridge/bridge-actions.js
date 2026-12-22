import { getPublicStoreState } from "../src/services/storeApi.js";

class BridgeActions {
  static registerActions(actions) {
    actions.register(BridgeActions.readStateAction());
  }

  static readStateAction() {
    return {
      name: "get_store_state",
      description: "Read the public ShopWise catalog, categories and store policies. Changes nothing. Call it before answering about products, prices or policies.",
      effect: "read",
      availability: "bridge",
      callerOrigins: ["*"],
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false
      },
      execute: BridgeActions.readState
    };
  }

  static readState() {
    return getPublicStoreState();
  }
}

export const registerActions = BridgeActions.registerActions;
