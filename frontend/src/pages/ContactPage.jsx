import { Link } from "react-router-dom";
import CustomerLayout from "../components/customer/CustomerLayout";
import {
  ClockIcon,
  FacebookIcon,
  GlobeIcon,
  InstagramIcon,
  MailIcon,
  MapPinIcon,
} from "../components/shared/Icons";

export default function ContactPage() {
  return (
    <CustomerLayout>
      <header className="cn-page-header">
        <div className="cn-container">
          <span className="cn-eyebrow">Get In Touch</span>
          <h1 className="cn-page-title">Visit & Contact</h1>
          <p className="cn-muted mb-0" style={{ maxWidth: 600 }}>
            Stop by our flagship espresso bar for counter pickup or reach out to our team by email.
          </p>
        </div>
      </header>

      <section className="cn-section">
        <div className="cn-container">
          <div className="row g-4">
            <div className="col-md-4">
              <div className="cn-card cn-card-flat p-4 h-100">
                <div className="mb-3" style={{ color: "var(--cn-coffee)" }}>
                  <MapPinIcon size={22} />
                </div>
                <h2 className="h6 mb-2">Location</h2>
                <p className="small cn-muted mb-0">
                  Flagship Espresso Bar
                  <br />
                  Counter pickup · Cash payment only
                </p>
              </div>
            </div>

            <div className="col-md-4">
              <div className="cn-card cn-card-flat p-4 h-100">
                <div className="mb-3" style={{ color: "var(--cn-coffee)" }}>
                  <ClockIcon size={22} />
                </div>
                <h2 className="h6 mb-2">Opening Hours</h2>
                <p className="small cn-muted mb-0">
                  Monday – Sunday
                  <br />
                  7:00 AM – 8:00 PM
                </p>
              </div>
            </div>

            <div className="col-md-4">
              <div className="cn-card cn-card-flat p-4 h-100">
                <div className="mb-3" style={{ color: "var(--cn-coffee)" }}>
                  <MailIcon size={22} />
                </div>
                <h2 className="h6 mb-2">Email</h2>
                <p className="small cn-muted mb-2">
                  <a
                    href="mailto:hello@cafenoir.com"
                    style={{ color: "var(--cn-coffee)", fontWeight: 500 }}
                  >
                    hello@cafenoir.com
                  </a>
                </p>
                <div className="cn-social-row">
                  <a
                    href="#contact"
                    className="cn-social-btn"
                    aria-label="Café Noir on Instagram"
                  >
                    <InstagramIcon size={15} />
                  </a>
                  <a
                    href="#contact"
                    className="cn-social-btn"
                    aria-label="Café Noir on Facebook"
                  >
                    <FacebookIcon size={15} />
                  </a>
                  <a
                    href="#contact"
                    className="cn-social-btn"
                    aria-label="Café Noir Website"
                  >
                    <GlobeIcon size={15} />
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div
            className="cn-card cn-card-flat p-4 mt-4 d-flex flex-wrap justify-content-between align-items-center gap-3"
            style={{ backgroundColor: "var(--cn-cream)" }}
          >
            <div>
              <h2 className="h5 mb-1">Looking to place an order?</h2>
              <p className="small cn-muted mb-0">
                Browse the menu online, track your order live, and pay cash at pickup.
              </p>
            </div>
            <div className="d-flex flex-wrap gap-2">
              <Link to="/menu" className="cn-btn cn-btn-primary btn-sm">
                Explore Menu
              </Link>
              <Link to="/orders" className="cn-btn cn-btn-outline btn-sm">
                Track My Orders
              </Link>
            </div>
          </div>
        </div>
      </section>
    </CustomerLayout>
  );
}