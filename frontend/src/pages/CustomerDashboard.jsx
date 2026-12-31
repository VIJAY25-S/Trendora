import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import API from "../services/api";
import SiteHeader from "../components/SiteHeader";
import SiteFooter from "../components/SiteFooter";
import { useAuth } from "../context/useAuth";

function CustomerDashboard() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    API.get("/orders/mine")
      .then(({ data }) => setOrders(data))
      .catch((requestError) => setError(requestError.response?.data?.message || "Your dashboard could not be loaded."))
      .finally(() => setLoading(false));
  }, []);

  const countStatus = (status) => orders.filter((order) => order.status === status).length;
  const cards = [
    { title: "Total orders", value: orders.length, icon: "▤" },
    { title: "Pending", value: countStatus("Pending"), icon: "◷" },
    { title: "Processing", value: countStatus("Processing"), icon: "↻" },
    { title: "Delivered", value: countStatus("Delivered"), icon: "✓" },
  ];

  return (
    <div className="app">
      <SiteHeader />
      <div className="admin-dashboard-shell">
        <aside className="admin-sidebar" aria-label="Account dashboard navigation">
          <p className="admin-sidebar-label">MY ACCOUNT</p>
          <nav>
            <NavLink to="/dashboard" end>▦ <span>Dashboard</span></NavLink>
            <NavLink to="/my-orders">▤ <span>My orders</span></NavLink>
            <NavLink to="/notifications">🔔 <span>Notifications</span></NavLink>
            <NavLink to="/wishlist">♡ <span>Wishlist</span></NavLink>
            <NavLink to="/shop">⌕ <span>Shop</span></NavLink>
          </nav>
          <Link className="admin-sidebar-store-link" to="/">← Back to store</Link>
        </aside>
        <main className="admin-page admin-dashboard-page">
          <div className="admin-dashboard-welcome">
            <div>
              <p className="hero-label">YOUR TRENDORA ACCOUNT</p>
              <h1>Hello, {user?.name?.split(" ")[0] || "there"}!</h1>
              <p>Track your orders and see what’s happening with your account.</p>
            </div>
            <Link className="primary-button button-link" to="/shop">Explore the shop</Link>
          </div>

          {error && <p className="form-error" role="alert">{error}</p>}
          {loading && <p className="page-message" role="status">Loading your dashboard...</p>}
          {!loading && !error && (
            <>
              <div className="admin-stats">
                {cards.map((item) => (
                  <article className="admin-stat" key={item.title}>
                    <span aria-hidden="true">{item.icon}</span>
                    <p>{item.title}</p>
                    <strong>{item.value}</strong>
                  </article>
                ))}
              </div>
              <section className="dashboard-panel customer-dashboard-orders">
                <div className="dashboard-panel-heading">
                  <div><p className="hero-label">LATEST ACTIVITY</p><h2>Recent orders</h2></div>
                  <Link to="/my-orders">View all →</Link>
                </div>
                {orders.length ? (
                  <div className="recent-order-list">
                    {orders.slice(0, 5).map((order) => (
                      <div className="recent-order-row" key={order._id}>
                        <span><strong>#{order._id.slice(-8).toUpperCase()}</strong><small>{new Date(order.createdAt).toLocaleDateString("en-IN")}</small></span>
                        <span className={`status-badge status-${order.status.toLowerCase()}`}>{order.status}</span>
                        <strong>₹{order.total.toLocaleString("en-IN")}</strong>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="dashboard-empty">
                    <p>You haven’t placed an order yet.</p>
                    <Link to="/shop">Find something you love →</Link>
                  </div>
                )}
              </section>
            </>
          )}
        </main>
      </div>
      <SiteFooter />
    </div>
  );
}

export default CustomerDashboard;
