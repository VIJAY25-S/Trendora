import { useState } from "react";
import SiteHeader from "../components/SiteHeader";
import SiteFooter from "../components/SiteFooter";

function Contact() {
  const [sent, setSent] = useState(false);

  return (
    <div className="app">
      <SiteHeader />
      <main>
        <section className="page-banner">
          <p className="hero-label">WE ARE HERE TO HELP</p>
          <h1>Contact Trendora</h1>
          <p>Questions, feedback or order help - send us a message.</p>
        </section>

        <section className="contact-page">
          <div className="contact-details">
            <h2>Get in touch</h2>
            <p><strong>Email</strong><span>support@trendora.com</span></p>
            <p><strong>Phone</strong><span>+91 9876543210</span></p>
            <p><strong>Location</strong><span>India</span></p>
          </div>

          {sent ? (
            <div className="contact-success" role="status">
              <h2>Thank you!</h2>
              <p>Your message is ready for the Trendora team.</p>
              <button type="button" onClick={() => setSent(false)}>Send another message</button>
            </div>
          ) : (
            <form
              className="contact-form"
              onSubmit={(event) => {
                event.preventDefault();
                event.currentTarget.reset();
                setSent(true);
              }}
            >
              <label>
                Name
                <input name="name" type="text" required placeholder="Your name" />
              </label>
              <label>
                Email
                <input name="email" type="email" required placeholder="you@example.com" />
              </label>
              <label>
                Message
                <textarea name="message" required rows="5" placeholder="How can we help?" />
              </label>
              <button type="submit">Send message</button>
            </form>
          )}
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

export default Contact;
