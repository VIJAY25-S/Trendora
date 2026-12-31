
import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import API from "../services/api";
import SiteHeader from "../components/SiteHeader";
import SiteFooter from "../components/SiteFooter";
import { useAuth } from "../context/useAuth";

function AdminDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    API.get("/admin/stats")
      .then(({ data }) => setStats(data))
      .catch((requestError) => setError(requestError.response?.data?.message || "Dashboard data could not be loaded."));
  }, []);

  const pendingOrders = stats?.statusCounts.find((item) => item.status === "Pending")?.count || 0;
  const cards = stats && [
    { title: "Total products", value: stats.products, icon: "▣", detail: "Products in your store" },
    { title: "Total orders", value: stats.orders, icon: "▤", detail: "Orders received" },
    { title: "Total users", value: stats.customers, icon: "♙", detail: "Registered customer accounts" },
    { title: "Sales overview", value: `₹${stats.revenue.toLocaleString("en-IN")}`, icon: "₹", detail: "Revenue excluding cancelled orders" }
  ];
  const totalStatuses = stats?.statusCounts.reduce((total, item) => total + item.count, 0) || 0;

  return (
    <div className="app">
      <SiteHeader />
      <div className="admin-dashboard-shell">
        <aside className="admin-sidebar" aria-label="Admin dashboard navigation">
          <p className="admin-sidebar-label">STORE ADMIN</p>
          <nav>
            <NavLink to="/admin" end>▦ <span>Dashboard</span></NavLink>
            <NavLink to="/admin/products">▣ <span>Products</span></NavLink>
            <NavLink to="/admin/categories">▤ <span>Categories</span></NavLink>
            <NavLink to="/admin/products/add">＋ <span>Add product</span></NavLink>
            <NavLink to="/admin/orders">▤ <span>Orders</span>{pendingOrders > 0 && <b>{pendingOrders}</b>}</NavLink>
            <NavLink to="/admin/customers">♙ <span>Customer details</span></NavLink>
            <NavLink to="/admin/notifications">🔔 <span>Notifications</span></NavLink>
          </nav>
          <Link className="admin-sidebar-store-link" to="/">← Back to store</Link>
        </aside>
        <main className="admin-page admin-dashboard-page">
          <div className="admin-dashboard-welcome">
            <div>
              <p className="hero-label">STORE MANAGEMENT</p>
              <h1>Hello, {user?.name?.split(" ")[0] || "Admin"}!</h1>
              <p>Here’s what’s happening with your store today.</p>
            </div>
            <Link className="primary-button button-link" to="/admin/products/add">＋ Add product</Link>
          </div>
          {stats && (
            <section
              className={`admin-notification-bar${pendingOrders > 0 ? " has-pending-orders" : ""}`}
              role="status"
              aria-live="polite"
            >
              <span className="admin-notification-icon" aria-hidden="true">
                {pendingOrders > 0 ? "!" : "✓"}
              </span>
              <div>
                <strong>
                  {pendingOrders > 0
                    ? `${pendingOrders} pending ${pendingOrders === 1 ? "order needs" : "orders need"} your attention.`
                    : "You're all caught up."}
                </strong>
                <p>
                  {pendingOrders > 0
                    ? "Review pending orders and update their status."
                    : "There are no pending orders right now."}
                </p>
              </div>
              <Link to="/admin/orders">Review orders →</Link>
            </section>
          )}
          {error && <div className="error-panel" role="alert"><p>{error}</p><button className="secondary-button" onClick={() => window.location.reload()}>Try again</button></div>}
          {!stats && !error && <p className="page-message">Loading dashboard...</p>}
          {cards && (
            <>
              <div className="admin-stats">
                {cards.map((item) => (
                  <article className="admin-stat" key={item.title}>
                    <span aria-hidden="true">{item.icon}</span>
                    <p>{item.title}</p>
                    <strong>{item.value}</strong>
                    <small>{item.detail}</small>
                  </article>
                ))}
              </div>
              <div className="dashboard-grid">
                <section className="dashboard-panel">
                  <div className="dashboard-panel-heading">
                    <div><p className="hero-label">ORDER OVERVIEW</p><h2>Order status</h2></div>
                    <Link to="/admin/orders">View orders →</Link>
                  </div>
                  <div className="status-list">
                    {stats.statusCounts.map((item) => {
                      const percentage = totalStatuses ? (item.count / totalStatuses) * 100 : 0;
                      return (
                        <div className="status-row" key={item.status}>
                          <div><span>{item.status}</span><strong>{item.count}</strong></div>
                          <div className="status-track">
                            <span style={{ width: `${percentage}%` }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
                <section className="dashboard-panel">
                  <div className="dashboard-panel-heading">
                    <div><p className="hero-label">INVENTORY</p><h2>Low stock</h2></div>
                    <Link to="/admin/products">Manage products →</Link>
                  </div>
                  {stats.lowStockProducts.length ? (
                    <ul className="dashboard-list">
                      {stats.lowStockProducts.map((product) => (
                        <li key={product._id}>
                          <span><strong>{product.name}</strong><small>{product.category}</small></span>
                          <span className="stock-warning">{product.stock} left</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="dashboard-empty">All products are well stocked.</p>
                  )}
                </section>
                <section className="dashboard-panel">
                  <div className="dashboard-panel-heading">
                    <div><p className="hero-label">PRODUCT GROUPS</p><h2>Manage categories</h2></div>
                    <Link to="/admin/categories">Manage →</Link>
                  </div>
                  {stats.categories.length ? (
                    <ul className="dashboard-list">
                      {stats.categories.map((category) => (
                        <li key={category.name}>
                          <span><strong>{category.name}</strong></span>
                          {category.productCount > 0 && (
                            <span>{category.productCount} {category.productCount === 1 ? "product" : "products"}</span>
                          )}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="dashboard-empty">Add a product to create your first category.</p>
                  )}
                </section>
                <section className="dashboard-panel dashboard-panel-wide">
                  <div className="dashboard-panel-heading">
                    <div><p className="hero-label">YOUR CATALOG</p><h2>Recently added products</h2></div>
                    <Link to="/admin/products">View all →</Link>
                  </div>
                  {stats.recentProducts.length ? (
                    <div className="dashboard-products">
                      {stats.recentProducts.map((product) => (
                        <article className="dashboard-product" key={product._id}>
                          <img src={product.image || "/favicon.svg"} alt="" />
                          <div><strong>{product.name}</strong><small>{product.category} · {product.stock == null ? "stock not set" : `${product.stock} in stock`}</small></div>
                          <strong>{product.price == null ? "Price not set" : `₹${Number(product.price).toLocaleString("en-IN")}`}</strong>
                        </article>
                      ))}
                    </div>
                  ) : (
                    <p className="dashboard-empty">Add your first product to see it here.</p>
                  )}
                </section>
                <section className="dashboard-panel dashboard-panel-wide">
                  <div className="dashboard-panel-heading">
                    <div><p className="hero-label">LATEST ACTIVITY</p><h2>Recent orders</h2></div>
                    <Link to="/admin/orders">View all →</Link>
                  </div>
                  {stats.recentOrders.length ? (
                    <div className="recent-order-list">
                      {stats.recentOrders.map((order) => (
                        <div className="recent-order-row" key={order._id}>
                          <span><strong>#{order._id.slice(-8).toUpperCase()}</strong><small>{order.user?.name || "Customer"}</small></span>
                          <span className={`status-badge status-${order.status.toLowerCase()}`}>{order.status}</span>
                          <span>{new Date(order.createdAt).toLocaleDateString("en-IN")}</span>
                          <strong>₹{order.total.toLocaleString("en-IN")}</strong>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="dashboard-empty">Orders will appear here when customers check out.</p>
                  )}
                </section>
              </div>
            </>
          )}
        </main>
      </div>
      <SiteFooter />
    </div>
  );
}

export default AdminDashboard;
