import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import QRCode from "qrcode";
import SiteHeader from "../components/SiteHeader";
import SiteFooter from "../components/SiteFooter";
import { useAuth } from "../context/useAuth";
import { useCart } from "../context/useCart";
import { getProductAvailability } from "../productAvailability";
import API from "../services/api";

function Checkout() {
  const { cartItems, total, clearCart } = useCart();
  const cartPurchasable = cartItems.every((item) => getProductAvailability(item).canAddToCart);
  const { user } = useAuth();
  const [name, setName] = useState(user?.name || "");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [paymentReference, setPaymentReference] = useState("");
  const [qrImage, setQrImage] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    if (paymentMethod !== "UPI") return;
    const upiId = import.meta.env.VITE_UPI_ID?.trim();
    const configuredQr = import.meta.env.VITE_UPI_QR_IMAGE_URL?.trim();
    if (configuredQr) {
      setQrImage(configuredQr);
      return;
    }
    if (!upiId) {
      setQrImage("");
      return;
    }
    const upiUrl = `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent("Trendora")}&am=${encodeURIComponent(total)}&cu=INR`;
    QRCode.toDataURL(upiUrl, { width: 220, margin: 1 })
      .then(setQrImage)
      .catch(() => setQrImage(""));
  }, [paymentMethod, total]);

  const handleOrder = async (event) => {
    event.preventDefault();
    if (!cartItems.length) {
      setError("Your cart is empty.");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      const { data } = await API.post("/orders", {
        items: cartItems.map((item) => ({
          product: item._id || item.id,
          quantity: item.quantity || 1,
        })),
        shipping: { name, phone, address, city },
        paymentMethod,
        paymentReference,
      });
      clearCart();
      navigate("/my-orders", { replace: true, state: { orderPlaced: data.order._id } });
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Your order could not be placed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="app">
      <SiteHeader />
      <main className="content-page checkout-page">
        <p className="hero-label">ALMOST YOURS</p>
        <h1>Checkout</h1>
        {cartItems.length === 0 ? (
          <section className="empty-state">
            <p>Your cart is empty.</p>
            <Link className="shop-button" to="/shop">Browse the shop</Link>
          </section>
        ) : !cartPurchasable ? (
          <section className="empty-state">
            <p>Checkout is unavailable until every cart item has a confirmed price and stock.</p>
            <Link className="shop-button" to="/cart">Review your cart</Link>
          </section>
        ) : (
          <div className="checkout-layout">
            <form className="form-panel" onSubmit={handleOrder}>
              <h2>Delivery details</h2>
              {error && <p className="form-error" role="alert">{error}</p>}
              <div className="form-stack">
                <label>Full name<input autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} required /></label>
                <label>Phone number<input type="tel" autoComplete="tel" value={phone} onChange={(event) => setPhone(event.target.value)} pattern="[0-9]{10}" maxLength="10" placeholder="10-digit phone number" required /></label>
                <label>Delivery address<textarea autoComplete="street-address" value={address} onChange={(event) => setAddress(event.target.value)} rows="3" required /></label>
                <label>City<input autoComplete="address-level2" value={city} onChange={(event) => setCity(event.target.value)} required /></label>
              </div>
              <h3 className="payment-label">Payment</h3>
              <div className="payment-options">
                <label className={paymentMethod === "COD" ? "payment-option selected" : "payment-option"}>
                  <input type="radio" name="paymentMethod" value="COD" checked={paymentMethod === "COD"} onChange={() => setPaymentMethod("COD")} />
                  <span><strong>Cash on delivery</strong><small>Pay when your order arrives</small></span>
                </label>
                <label className={paymentMethod === "UPI" ? "payment-option selected" : "payment-option"}>
                  <input type="radio" name="paymentMethod" value="UPI" checked={paymentMethod === "UPI"} onChange={() => setPaymentMethod("UPI")} />
                  <span><strong>UPI / QR payment</strong><small>Pay securely using any UPI app</small></span>
                </label>
              </div>
              {paymentMethod === "UPI" && (
                <div className="upi-payment-panel">
                  {qrImage ? (
                    <img src={qrImage} alt="Scan to pay Trendora with UPI" />
                  ) : (
                    <p className="upi-setup-message">UPI QR is not configured yet. Add VITE_UPI_ID or VITE_UPI_QR_IMAGE_URL to the frontend environment.</p>
                  )}
                  {import.meta.env.VITE_UPI_ID && <p className="upi-id">UPI ID: <strong>{import.meta.env.VITE_UPI_ID}</strong></p>}
                  <label>
                    UPI transaction reference
                    <input
                      value={paymentReference}
                      onChange={(event) => setPaymentReference(event.target.value)}
                      placeholder="Example: 123456789012"
                      required
                    />
                  </label>
                </div>
              )}
              <button className="primary-button" type="submit" disabled={submitting}>
                {submitting ? "Placing order..." : "Place order"}
              </button>
              <Link className="back-link" to="/cart">← Back to cart</Link>
            </form>
            <aside className="order-summary">
              <h2>Order summary</h2>
              {cartItems.map((item) => (
                <p className="summary-item" key={item._id || item.id}>
                  <span>{item.name} × {item.quantity || 1}</span>
                  <strong>₹{(Number(item.price) * (item.quantity || 1)).toLocaleString("en-IN")}</strong>
                </p>
              ))}
              <p className="summary-total"><span>Total</span><strong>₹{total.toLocaleString("en-IN")}</strong></p>
            </aside>
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}

export default Checkout;
