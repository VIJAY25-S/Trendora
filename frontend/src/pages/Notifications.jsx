import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";
import SiteHeader from "../components/SiteHeader";
import SiteFooter from "../components/SiteFooter";
import { useAuth } from "../context/useAuth";

const typeLabels = {
  order_confirmed: "Order",
  order_shipped: "Shipping",
  order_delivered: "Delivery",
  special_offer: "Offer",
  new_order: "New order",
  new_customer: "Customer",
  low_stock: "Inventory",
  order_cancelled: "Cancelled",
  payment_update: "Payment",
  order_update: "Order",
};

function Notifications() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [error, setError] = useState("");
  const [offerTitle, setOfferTitle] = useState("");
  const [offerMessage, setOfferMessage] = useState("");
  const [offerResult, setOfferResult] = useState("");

  const loadNotifications = () => {
    API.get("/notifications")
      .then(({ data }) => {
        setNotifications(data.notifications);
        setUnreadCount(data.unreadCount);
      })
      .catch((requestError) => setError(requestError.response?.data?.message || "Notifications could not be loaded."));
  };

  useEffect(loadNotifications, []);

  const markRead = async (id) => {
    await API.patch(`/notifications/${id}/read`);
    loadNotifications();
  };

  const markAllRead = async () => {
    await API.patch("/notifications/read-all");
    setUnreadCount(0);
    setNotifications((current) => current.map((item) => ({ ...item, read: true })));
  };

  const sendOffer = async (event) => {
    event.preventDefault();
    setError("");
    setOfferResult("");
    try {
      const { data } = await API.post("/notifications/offers", {
        title: offerTitle,
        message: offerMessage,
      });
      setOfferResult(`Offer sent to ${data.sentCount} customer${data.sentCount === 1 ? "" : "s"}.`);
      setOfferTitle("");
      setOfferMessage("");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Offer could not be sent.");
    }
  };

  return (
    <div className="app">
      <SiteHeader />
      <main className="notification-page">
        <div className="notification-page-heading">
          <div>
            <p className="hero-label">{isAdmin ? "ADMIN NOTIFICATION CENTER" : "YOUR NOTIFICATION CENTER"}</p>
            <h1>{isAdmin ? "Admin notifications" : "Notifications"}</h1>
          </div>
          {notifications.length > 0 && (
            <button className="secondary-button" onClick={markAllRead} disabled={unreadCount === 0}>
              Mark all as read
            </button>
          )}
        </div>

        {isAdmin && (
          <section className="offer-sender">
            <div>
              <p className="hero-label">CUSTOMER OFFERS</p>
              <h2>Send a special offer</h2>
            </div>
            <form onSubmit={sendOffer}>
              <input
                value={offerTitle}
                onChange={(event) => setOfferTitle(event.target.value)}
                placeholder="Offer title"
                required
              />
              <textarea
                value={offerMessage}
                onChange={(event) => setOfferMessage(event.target.value)}
                placeholder="New offers and discounts are available."
                required
              />
              <button className="primary-button" type="submit">Send to customers</button>
            </form>
            {offerResult && <p className="success-message" role="status">{offerResult}</p>}
          </section>
        )}

        {error && <p className="form-error" role="alert">{error}</p>}
        {notifications.length === 0 && !error ? (
          <div className="notification-empty">
            <span aria-hidden="true">✓</span>
            <h2>You’re all caught up</h2>
            <p>{isAdmin ? "No new store activity yet." : "You have no new notifications."}</p>
          </div>
        ) : (
          <div className="notification-list">
            {notifications.map((notification) => (
              <article
                className={`notification-row${notification.read ? "" : " is-unread"}`}
                key={notification._id}
              >
                <span className="notification-type">{typeLabels[notification.type] || "Update"}</span>
                <div className="notification-copy">
                  <div>
                    <h2>{notification.title}</h2>
                    {!notification.read && <span className="notification-new">New</span>}
                  </div>
                  <p>{notification.message}</p>
                  <time dateTime={notification.createdAt}>
                    {new Date(notification.createdAt).toLocaleString("en-IN")}
                  </time>
                </div>
                {!notification.read && (
                  <button
                    className="notification-mark-read"
                    onClick={() => markRead(notification._id)}
                    aria-label={`Mark ${notification.title} as read`}
                  >
                    Mark read
                  </button>
                )}
              </article>
            ))}
          </div>
        )}
        <Link className="back-link" to={isAdmin ? "/admin" : "/dashboard"}>
          ← Back to {isAdmin ? "dashboard" : "account"}
        </Link>
      </main>
      <SiteFooter />
    </div>
  );
}

export default Notifications;
