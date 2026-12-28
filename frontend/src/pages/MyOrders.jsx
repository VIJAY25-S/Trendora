import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import SiteHeader from "../components/SiteHeader";
import SiteFooter from "../components/SiteFooter";
import API from "../services/api";

function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const location = useLocation();

  useEffect(() => {
    API.get("/orders/mine")
      .then(({ data }) => setOrders(data))
      .catch((requestError) => {
        setError(requestError.response?.data?.message || "Your orders could not be loaded.");
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="app">
      <SiteHeader />
      <main className="content-page">
        <p className="hero-label">YOUR TRENDORA ACCOUNT</p>
        <h1>My orders</h1>
        {location.state?.orderPlaced && <p className="success-message">Your order was placed successfully. Thank you!</p>}
        {loading && <p className="page-message">Loading your orders...</p>}
        {error && <p className="form-error" role="alert">{error}</p>}
        {!loading && !error && orders.length === 0 && (
          <section className="empty-state">
            <p>You have not placed an order yet.</p>
            <Link className="shop-button" to="/shop">Explore the shop</Link>
          </section>
        )}
        <div className="orders-list">
          {orders.map((order) => (
            <article className="order-card" key={order._id}>
              <div className="order-card-heading">
                <div><h2>Order #{order._id.slice(-8).toUpperCase()}</h2><p>{new Date(order.createdAt).toLocaleDateString("en-IN")}</p></div>
                <span className={`status-badge status-${order.status.toLowerCase()}`}>{order.status}</span>
              </div>
              {order.items.map((item) => <p key={item.product}>{item.name} × {item.quantity} <strong>₹{(item.price * item.quantity).toLocaleString("en-IN")}</strong></p>)}
              <p className="summary-total"><span>Total · Cash on delivery</span><strong>₹{order.total.toLocaleString("en-IN")}</strong></p>
            </article>
          ))}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

export default MyOrders;
