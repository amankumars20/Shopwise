import { useEffect } from "react";

export default function Assistant() {
  useEffect(() => {
    import("../../site.js");
  }, []);

  return <section id="assistant" className="assistant" aria-labelledby="assistant-heading">
    <h2 id="assistant-heading">Ask ShopWise</h2>
    <p>Find products, compare options, manage your cart and place a demo order.</p>
    <p className="assistant-note">Your messages and this page's data go to the AI provider you choose in the settings below. You confirm a demo order before it happens.</p>
    <p id="assistant-status" role="status">Connecting the assistant… If this message stays, the assistant could not load. You can still use the page directly.</p>
    <div id="agent-app">
      <div data-ns-slot="header"></div>
      <div className="assistant-panels">
        <div data-ns-slot="chat"></div>
        <div data-ns-slot="agents"></div>
      </div>
      <div data-ns-slot="settings"></div>
    </div>
  </section>;
}
