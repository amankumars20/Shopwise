import { useEffect, useMemo, useState } from "react";
import { Search, ShoppingBag, Plus, Minus, Trash2, ArrowRight, Star, Truck, ShieldCheck, RotateCcw, X, CheckCircle2 } from "lucide-react";
import { products, categories } from "./data/products.js";
import { page } from "./pageApi.js";
import Assistant from "./components/Assistant.jsx";

const money = n => `₹${Number(n).toLocaleString("en-IN")}`;

export function App() {
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [cartVersion, setCartVersion] = useState(0);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [order, setOrder] = useState(null);
  const [form, setForm] = useState({ customerName: "", email: "", address: "", paymentMethod: "Cash on delivery" });
  const [notice, setNotice] = useState("");

  const visibleProducts = useMemo(() => products.filter(p =>
    (category === "All" || p.category === category) &&
    (!query || `${p.name} ${p.category} ${p.description}`.toLowerCase().includes(query.toLowerCase()))
  ), [category, query]);
  const summary = useMemo(() => page.getCartSummary(), [cartVersion]);

  useEffect(() => {
    const handleStateChange = () => setCartVersion(v => v + 1);
    window.addEventListener("shopwise:state-change", handleStateChange);
    return () => window.removeEventListener("shopwise:state-change", handleStateChange);
  }, []);

  function refresh(message = "") {
    setCartVersion(v => v + 1);
    if (message) { setNotice(message); setTimeout(() => setNotice(""), 2600); }
  }
  function add(id) {
    const result = page.addToCart(id, 1);
    if (result.ok) refresh("Added to your cart");
    else setNotice(result.reason);
  }
  function changeQty(id, qty) {
    const result = page.updateCartQuantity(id, qty);
    if (result.ok) refresh();
    else setNotice(result.reason);
  }
  function submitOrder(e) {
    e.preventDefault();
    const result = page.placeOrder({
      ...form,
      expectedVersion: page.getState().stateVersion
    });
    if (!result.ok) {
      setNotice(result.reason);
      return;
    }
    setOrder(result.order);
    setCheckoutOpen(false);
    setCartOpen(false);
    refresh("Your demo order has been placed");
  }

  return <div className="app-shell">
    <div className="announcement">Free delivery on orders above ₹1,500 <span>•</span> Easy 7-day returns</div>
    <header className="site-header">
      <a className="brand" href="#"><span className="brand-mark">S</span><span>shopwise<span className="brand-dot">.</span><small>EVERYDAY, MADE EASIER</small></span></a>
      <nav className="desktop-nav"><a href="#shop">Shop</a><a href="#benefits">Why ShopWise</a><a href="#footer">About</a></nav>
      <div className="header-actions">
        <label className="search-box"><Search size={17}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search products..."/></label>
        <button className="cart-button" onClick={() => setCartOpen(true)}><ShoppingBag size={19}/><span>Cart</span><b>{summary.itemCount}</b></button>
      </div>
    </header>

    <main>
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><span/> YOUR EVERYDAY MARKETPLACE</div>
          <h1>Good finds.<br/><em>Better</em> everyday.</h1>
          <p>Thoughtful picks for work, home and everywhere in between. Discover useful things you'll love.</p>
          <a className="primary-button" href="#shop">Explore products <ArrowRight size={17}/></a>
          <div className="hero-proof"><div className="avatar-stack"><i>😊</i><i>🙂</i><i>😎</i></div><span><strong>4.8/5</strong> average customer rating</span></div>
        </div>
        <div className="hero-art">
          <div className="hero-circle"></div><div className="hero-card card-one">🎧<small>Tech essentials</small></div>
          <div className="hero-card card-two">🎒<small>Everyday carry</small></div>
          <div className="hero-card card-three">☕<small>Home comforts</small></div>
          <div className="hero-sticker">GOOD<br/>CHOICES<br/><b>ONLY ✳</b></div>
        </div>
      </section>

      <section className="benefits" id="benefits">
        <div><Truck/><span><strong>Quick delivery</strong><small>Across India</small></span></div>
        <div><ShieldCheck/><span><strong>Secure checkout</strong><small>Demo payment flow</small></span></div>
        <div><RotateCcw/><span><strong>Easy returns</strong><small>7-day return window</small></span></div>
      </section>

      <section className="shop-section" id="shop">
        <div className="section-heading"><div><div className="eyebrow">THE GOOD STUFF</div><h2>Shop the collection<span>.</span></h2><p>Useful things, picked with care.</p></div><span className="product-count">{visibleProducts.length} products</span></div>
        <div className="category-tabs">{categories.map(c => <button key={c} className={category === c ? "active" : ""} onClick={() => setCategory(c)}>{c}</button>)}</div>
        <div className="product-grid">
          {visibleProducts.map(p => <article className="product-card" key={p.id}>
            <div className={`product-visual ${p.color}`}><span className="product-emoji">{p.emoji}</span>{p.badge && <span className="product-badge">{p.badge}</span>}<button className="quick-add" onClick={() => add(p.id)} aria-label={`Add ${p.name}`}><Plus size={18}/></button></div>
            <div className="product-info"><div className="product-category">{p.category}</div><h3>{p.name}</h3><div className="rating"><Star size={13} fill="currentColor"/><strong>{p.rating}</strong><span>({p.reviews})</span></div><div className="price-row"><strong>{money(p.price)}</strong><del>{money(p.oldPrice)}</del><button onClick={() => add(p.id)}>Add to cart</button></div></div>
          </article>)}
        </div>
        {visibleProducts.length === 0 && <div className="empty-state">No products match that search. Try another keyword.</div>}
      </section>
    </main>

    <footer id="footer"><div className="footer-brand">shopwise<span>.</span></div><p>A sample ecommerce storefront built for agentic-web experimentation.</p><small>© 2026 ShopWise Demo Store. No real payments or fulfilment.</small></footer>

    <Assistant />

    {notice && <div className="toast"><CheckCircle2 size={17}/>{notice}</div>}

    {cartOpen && <div className="overlay" onMouseDown={e => { if (e.target === e.currentTarget) setCartOpen(false); }}>
      <aside className="side-drawer">
        <div className="drawer-heading"><div><span className="eyebrow">YOUR SELECTION</span><h2>Your cart ({summary.itemCount})</h2></div><button className="icon-button" onClick={() => setCartOpen(false)}><X/></button></div>
        <div className="cart-items">
          {summary.items.length === 0 ? <div className="empty-cart"><ShoppingBag size={38}/><h3>Your cart is empty</h3><p>Find something useful and add it here.</p><button className="primary-button" onClick={() => setCartOpen(false)}>Continue shopping</button></div> :
            summary.items.map(item => <div className="cart-item" key={item.productId}><div className={`cart-thumb ${item.product.color}`}>{item.product.emoji}</div><div className="cart-item-info"><strong>{item.product.name}</strong><span>{money(item.product.price)}</span><div className="qty-control"><button onClick={() => changeQty(item.productId, item.quantity - 1)}><Minus size={13}/></button><b>{item.quantity}</b><button onClick={() => changeQty(item.productId, item.quantity + 1)}><Plus size={13}/></button></div></div><div className="cart-item-end"><strong>{money(item.lineTotal)}</strong><button onClick={() => { const result = page.removeFromCart(item.productId); if (result.ok) refresh(); else setNotice(result.reason); }}><Trash2 size={15}/></button></div></div>)
          }
        </div>
        {summary.itemCount > 0 && <div className="cart-summary"><div><span>Subtotal</span><b>{money(summary.subtotal)}</b></div><div><span>Delivery</span><b>{summary.shipping ? money(summary.shipping) : "FREE"}</b></div><div><span>Estimated tax (5%)</span><b>{money(summary.tax)}</b></div><div className="total-line"><strong>Total</strong><strong>{money(summary.total)}</strong></div><button className="primary-button full" onClick={() => { setCartOpen(false); setCheckoutOpen(true); }}>Continue to checkout <ArrowRight size={17}/></button><small>Demo checkout — no payment will be collected.</small></div>}
      </aside>
    </div>}

    {checkoutOpen && <div className="overlay"><form className="checkout-modal" onSubmit={submitOrder}>
      <div className="drawer-heading"><div><span className="eyebrow">ALMOST THERE</span><h2>Checkout</h2></div><button type="button" className="icon-button" onClick={() => setCheckoutOpen(false)}><X/></button></div>
      <p className="checkout-total">Order total <strong>{money(summary.total)}</strong></p>
      <label>Full name<input required value={form.customerName} onChange={e => setForm({...form, customerName:e.target.value})} placeholder="Your name"/></label>
      <label>Email address<input required type="email" value={form.email} onChange={e => setForm({...form, email:e.target.value})} placeholder="you@example.com"/></label>
      <label>Delivery address<textarea required value={form.address} onChange={e => setForm({...form, address:e.target.value})} placeholder="House / street, city, PIN code"/></label>
      <label>Payment method<select value={form.paymentMethod} onChange={e => setForm({...form, paymentMethod:e.target.value})}><option>Cash on delivery</option><option>Demo online payment</option></select></label>
      <button className="primary-button full">Place demo order <ArrowRight size={17}/></button>
      <small className="safe-note">This is a local demo. No real payment or shipment is created.</small>
    </form></div>}

    {order && <div className="overlay"><div className="order-modal"><div className="success-icon"><CheckCircle2 size={34}/></div><span className="eyebrow">ORDER CONFIRMED</span><h2>You're all set!</h2><p>Your demo order has been created successfully.</p><div className="order-id">Order ID <strong>{order.id}</strong></div><div className="order-detail"><span>Status</span><strong>{page.getOrderStatus(order.id)?.status}</strong></div><div className="order-detail"><span>Total</span><strong>{money(order.total)}</strong></div><button className="primary-button full" onClick={() => setOrder(null)}>Continue shopping</button></div></div>}
  </div>;
}

export default App;