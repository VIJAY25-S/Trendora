import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";
import SiteHeader from "../components/SiteHeader";
import SiteFooter from "../components/SiteFooter";

function AdminCustomers() {
  const [customers, setCustomers] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get("/admin/customers")
      .then(({ data }) => setCustomers(data))
      .catch((requestError) => setError(requestError.response?.data?.message || "Customers could not be loaded."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="app">
      <SiteHeader />
      <main className="admin-page">
        <p className="hero-label">STORE MANAGEMENT</p>
        <h1>Customers</h1>
        <p className="back-link"><Link to="/admin">← Back to dashboard</Link></p>
        {error && <p className="form-error" role="alert">{error}</p>}
        {loading && <p className="page-message">Loading customers...</p>}
        {!loading && !error && customers.length === 0 && <p className="empty-message">No customer accounts yet.</p>}
        <div className="admin-list">
          {customers.map((customer) => (
            <article className="admin-card customer-card" key={customer._id}>
              <div><h2>{customer.name}</h2><p>{customer.email}</p></div>
              <p>{customer.orderCount} {customer.orderCount === 1 ? "order" : "orders"}</p>
              <small>Joined {new Date(customer.createdAt).toLocaleDateString("en-IN")}</small>
            </article>
          ))}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

export default AdminCustomers;
