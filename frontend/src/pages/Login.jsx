
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import SiteHeader from "../components/SiteHeader";
import SiteFooter from "../components/SiteFooter";

function Login({ adminOnly = false }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { login, logout } = useAuth();

  const handleLogin = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const authenticatedUser = await login({
        email: email.trim(),
        password,
      });
      if (adminOnly && authenticatedUser.role !== "admin") {
        logout();
        setError("This sign-in page is for administrators only.");
        return;
      }
      if (!adminOnly && authenticatedUser.role === "admin") {
        logout();
        setError("Administrators must sign in at /admin/login.");
        return;
      }
      navigate(adminOnly ? "/admin" : location.state?.from || "/", { replace: true });
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Could not connect to the backend. Start the API and try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SiteHeader />
      <main className="auth-page">
        <section className="auth-card">
          <p className="hero-label">{adminOnly ? "STORE MANAGEMENT" : "WELCOME BACK"}</p>
          <h1>{adminOnly ? "Administrator sign in" : "Sign in to Trendora"}</h1>
          <p className="auth-subtitle">
            {adminOnly
              ? "Sign in with your administrator account to manage the store."
              : "Log in to explore your collection and orders."}
          </p>
          {error && <p className="form-error" role="alert">{error}</p>}
          <form onSubmit={handleLogin} className="form-stack">
            <label>
              Email address
              <input
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </label>
            <label>
              Password
              <span className="password-field">
                <input
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </span>
            </label>
            <button className="primary-button" type="submit" disabled={submitting}>
              {submitting ? "Signing in..." : "Sign in"}
            </button>
          </form>
          {adminOnly ? (
            <p className="auth-switch">Customer? <Link to="/login">Customer sign in</Link></p>
          ) : (
            <>
              <p className="auth-switch">New to Trendora? <Link to="/register">Create an account</Link></p>
              <p className="auth-switch"><Link to="/admin/login">Administrator sign in</Link></p>
            </>
          )}
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

export default Login;
