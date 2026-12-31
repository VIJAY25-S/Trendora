import { Link } from "react-router-dom";
import SiteHeader from "../components/SiteHeader";
import SiteFooter from "../components/SiteFooter";
import { useCart } from "../context/useCart";
import { getProductAvailability } from "../productAvailability";

function Cart() {
  const { cartItems, removeFromCart, total } = useCart();
  const canCheckout = cartItems.every((item) => getProductAvailability(item).canAddToCart);

  return (
    <div className="app">
      <SiteHeader />
      <main className="content-page">
        <p className="hero-label">YOUR SELECTION</p>
        <h1>Your shopping cart</h1>
        {cartItems.length === 0 ? (
          <section className="empty-state">
            <h2>Your cart is waiting for something good.</h2>
            <Link className="shop-button" to="/shop">Continue shopping</Link>
          </section>
        ) : (
          <div className="cart-layout">
            <div className="cart-items">
              {cartItems.map((item) => {
                const productId = item._id || item.id;
                return (
                  <article className="cart-item" key={productId}>
                    <img src={item.image || "/favicon.svg"} alt={item.name} />
                    <div className="cart-item-info">
                      <h2>{item.name}</h2>
                      <p>{item.category}</p>
                      <p>Qty: {item.quantity || 1}</p>
                      <strong>{item.price == null
                        ? "Price not set"
                        : `₹${(Number(item.price) * (item.quantity || 1)).toLocaleString("en-IN")}`}
                      </strong>
                    </div>
                    <button className="text-button" onClick={() => removeFromCart(productId)}>Remove</button>
                  </article>
                );
              })}
            </div>
            <aside className="order-summary">
              <h2>Order summary</h2>
              <p><span>Subtotal</span><strong>₹{total.toLocaleString("en-IN")}</strong></p>
              <p><span>Shipping</span><strong>{total >= 999 ? "Free" : "Calculated at checkout"}</strong></p>
              <p className="summary-total"><span>Total</span><strong>₹{total.toLocaleString("en-IN")}</strong></p>
              {canCheckout
                ? <Link className="primary-button button-link" to="/checkout">Continue to checkout</Link>
                : <p className="form-error" role="status">Checkout is unavailable until every item has a confirmed price and stock.</p>}
            </aside>
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}

export default Cart;
