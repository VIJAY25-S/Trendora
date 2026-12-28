import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";
import SiteHeader from "../components/SiteHeader";
import SiteFooter from "../components/SiteFooter";

const statuses = ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"];

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get("/admin/orders")
      .then(({ data }) => setOrders(data))
      .catch((requestError) => setError(requestError.response?.data?.message || "Orders could not be loaded."))
      .finally(() => setLoading(false));
  }, []);

  const updateStatus = async (id, status, paymentStatus) => {
    try {
      const { data } = await API.patch(`/admin/orders/${id}`, { status, paymentStatus });
      setOrders((previous) => previous.map((order) => order._id === id ? data.order : order));
      setError("");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Order status could not be updated.");
    }
  };

  return (
    <div className="app">
      <SiteHeader />
      <main className="admin-page">
        <p className="hero-label">STORE MANAGEMENT</p>
        <h1>Manage orders</h1>
        <p className="back-link"><Link to="/admin">← Back to dashboard</Link></p>
        {error && <p className="form-error" role="alert">{error}</p>}
        {loading && <p className="page-message">Loading orders...</p>}
        {!loading && !error && orders.length === 0 && <p className="empty-message">No orders have been placed yet.</p>}
        <div className="admin-list">
          {orders.map((order) => (
            <article className="admin-card" key={order._id}>
              <div className="order-card-heading">
                <div><h2>Order #{order._id.slice(-8).toUpperCase()}</h2><p>{order.user?.name || "Customer"} · {order.user?.email}</p><p>{new Date(order.createdAt).toLocaleString("en-IN")}</p></div>
                <strong>₹{order.total.toLocaleString("en-IN")}</strong>
              </div>
              <div className="admin-order-items">
                {order.items.map((item) => <p key={item.product}>{item.name} × {item.quantity}</p>)}
                <p>{order.shipping.name} · {order.shipping.phone}</p>
                <p>{order.shipping.address}, {order.shipping.city}</p>
              </div>
              <label className="status-control">Status
                <select value={order.status} onChange={(event) => updateStatus(order._id, event.target.value, order.paymentStatus)}>
                  {statuses.map((status) => <option key={status} value={status}>{status}</option>)}
                </select>
              </label>
              <label className="status-control">Payment
                <select value={order.paymentStatus || "Pending"} onChange={(event) => updateStatus(order._id, order.status, event.target.value)}>
                  {["Pending", "Paid", "Refunded"].map((status) => <option key={status} value={status}>{status}</option>)}
                </select>
              </label>
              {order.paymentMethod === "UPI" && (
                <p className="upi-order-reference">UPI reference: {order.paymentReference || "Not provided"}</p>
              )}
            </article>
          ))}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

export default AdminOrders;
