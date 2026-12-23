import { Link } from "react-router-dom";
import CustomerLayout from "../components/customer/CustomerLayout";
import { CoffeeIcon, ClockIcon } from "../components/shared/Icons";

export default function AboutPage() {
  return (
    <CustomerLayout>
      <header className="cn-page-header">
        <div className="cn-container">
          <span className="cn-eyebrow">Our Story</span>
          <h1 className="cn-page-title">About Café Noir</h1>
          <p className="cn-muted mb-0" style={{ maxWidth: 620 }}>
            Small-batch specialty coffee, warm hospitality, and an unhurried space built around
            every cup.
          </p>
        </div>
      </header>

      <section className="cn-section">
        <div className="cn-container">
          <div className="row align-items-center g-5 mb-5">
            <div className="col-lg-6">
              <span className="cn-eyebrow">Coffee · Craft · Culture</span>
              <h2 className="cn-section-title mt-2 mb-3">
                More Than Coffee. It’s a Culture.
              </h2>
              <p className="cn-muted mb-3" style={{ lineHeight: 1.8 }}>
                Café Noir was created around a simple belief: great coffee should feel
                approachable, intentional, and worth slowing down for. From dialing in the first
                morning shot to pouring the final iced latte of the evening, every detail matters.
              </p>
              <p className="cn-muted mb-0" style={{ lineHeight: 1.8 }}>
                Whether you stop by for a quick counter pickup or linger over a cappuccino, we
                prepare every drink fresh to order with straightforward cash payment at pickup.
              </p>
            </div>
            <div className="col-lg-6">
              <div
                className="cn-card cn-card-flat p-5 text-center"
                style={{
                  background: "linear-gradient(145deg, #211A17 0%, #4A3325 65%, #6F4E37 100%)",
                  color: "var(--cn-cream)",
                  border: "none",
                }}
              >
                <div
                  className="mx-auto mb-3 d-flex align-items-center justify-content-center"
                  style={{
                    width: 64,
                    height: 64,
                    borderRadius: "50%",
                    border: "1px solid rgba(245, 235, 221, 0.35)",
                    color: "var(--cn-caramel)",
                  }}
                >
                  <CoffeeIcon size={28} />
                </div>
                <p
                  className="mb-2"
                  style={{
                    fontFamily: "Georgia, serif",
                    fontSize: "2rem",
                    letterSpacing: "0.02em",
                  }}
                >
                  Café Noir<span style={{ color: "var(--cn-caramel)" }}>.</span>
                </p>
                <p
                  className="small mb-0"
                  style={{
                    letterSpacing: "0.24em",
                    opacity: 0.85,
                    textTransform: "uppercase",
                  }}
                >
                  Coffee · Craft · Culture
                </p>
              </div>
            </div>
          </div>

          <div className="row g-4">
            <div className="col-md-4">
              <div className="cn-card cn-card-flat p-4 h-100">
                <h3 className="h5 mb-2" style={{ color: "var(--cn-espresso)" }}>
                  Thoughtful Sourcing
                </h3>
                <p className="small cn-muted mb-0" style={{ lineHeight: 1.7 }}>
                  Balanced roasts chosen for natural sweetness, aroma, and clarity in both hot
                  espresso and iced signatures.
                </p>
              </div>
            </div>
            <div className="col-md-4">
              <div className="cn-card cn-card-flat p-4 h-100">
                <h3 className="h5 mb-2" style={{ color: "var(--cn-espresso)" }}>
                  Precision Craft
                </h3>
                <p className="small cn-muted mb-0" style={{ lineHeight: 1.7 }}>
                  Every drink is made to order by skilled baristas — never batched ahead or
                  left waiting on the counter.
                </p>
              </div>
            </div>
            <div className="col-md-4">
              <div className="cn-card cn-card-flat p-4 h-100">
                <div className="d-flex align-items-center gap-2 mb-2">
                  <ClockIcon size={18} />
                  <h3 className="h5 mb-0" style={{ color: "var(--cn-espresso)" }}>
                    Easy Pickup
                  </h3>
                </div>
                <p className="small cn-muted mb-0" style={{ lineHeight: 1.7 }}>
                  Order online, follow live preparation progress from Pending to Ready, and pay
                  cash when you collect.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="cn-section text-center" style={{ backgroundColor: "var(--cn-cream)" }}>
        <div className="cn-container" style={{ maxWidth: 640 }}>
          <span className="cn-eyebrow">Taste The Craft</span>
          <h2 className="cn-section-title mt-1 mb-3">
            Your Next Favorite Cup Is Waiting.
          </h2>
          <p className="cn-muted mb-4">
            Browse our full lineup of espresso classics, iced lattes, and house favorites.
          </p>
          <Link to="/menu" className="cn-btn cn-btn-primary cn-btn-lg">
            Explore the Menu
          </Link>
        </div>
      </section>
    </CustomerLayout>
  );
}