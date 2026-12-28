import { Link } from "react-router-dom";

function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <section className="footer-brand">
          <Link className="logo" to="/">Trend<span>ora.</span></Link>
          <p>Your style, your choice, your Trendora.</p>
        </section>

        <section className="footer-column">
          <h2>Quick Links</h2>
          <Link to="/">Home</Link>
          <Link to="/shop">Shop</Link>
          <Link to="/about">About</Link>
          <Link to="/contact">Contact</Link>
        </section>

        <section className="footer-column">
          <h2>Customer Care</h2>
          <p>Free shopping on orders above ₹999</p>
          <p>Easy 7-day returns</p>
          <p>Secure cash-on-delivery checkout</p>
          <Link to="/contact">Visit our support page</Link>
        </section>

        <section className="footer-column footer-contact">
          <h2>Get in Touch</h2>
          <a href="mailto:support@trendora.com">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="5" width="18" height="14" rx="2" />
              <path d="m4 7 8 6 8-6" />
            </svg>
            support@trendora.com
          </a>
          <a href="tel:+919876543210">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6.6 3h3l1.5 4-2 1.6a15 15 0 0 0 6.3 6.3l1.6-2 4 1.5v3c0 1.1-.9 2-2 2C10.7 19.4 4.6 13.3 4.6 5c0-1.1.9-2 2-2Z" />
            </svg>
            +91 9876543210
          </a>
          <p className="footer-location">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
              <circle cx="12" cy="10" r="2.5" />
            </svg>
            India
          </p>
        </section>
      </div>

      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} Trendora. All rights reserved.</p>
        <p>Made with <span aria-label="love">♥</span> for fashion lovers</p>
      </div>
    </footer>
  );
}

export default SiteFooter;