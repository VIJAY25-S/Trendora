import { Link } from "react-router-dom";
import SiteHeader from "../components/SiteHeader";
import SiteFooter from "../components/SiteFooter";

function About() {
  return (
    <div className="app">
      <SiteHeader />
      <main>
        <section className="page-banner">
          <p className="hero-label">THE STORY OF TRENDORA</p>
          <h1>Style that feels like you</h1>
          <p>Thoughtful fashion, everyday essentials and a shopping experience made simple.</p>
        </section>

        <section className="about-page">
          <div className="about-story">
            <p className="hero-label">ABOUT TRENDORA</p>
            <h2>Good style begins with confidence</h2>
            <p>
              Trendora brings together considered clothing and everyday accessories that
              are easy to wear, easy to love and selected for real life.
            </p>
            <p>
              Our collections balance modern trends with timeless comfort, helping you
              build a wardrobe that feels personal and effortless.
            </p>
            <Link className="shop-button" to="/shop">Explore our collection →</Link>
          </div>

          <div className="about-values" aria-label="What Trendora stands for">
            <article>
              <span>01</span>
              <h3>Curated with care</h3>
              <p>Fresh finds chosen for quality, versatility and everyday appeal.</p>
            </article>
            <article>
              <span>02</span>
              <h3>Made for real life</h3>
              <p>Comfortable, wearable styles that fit naturally into your routine.</p>
            </article>
            <article>
              <span>03</span>
              <h3>Customer focused</h3>
              <p>Clear pricing, secure checkout and support that puts you first.</p>
            </article>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

export default About;
