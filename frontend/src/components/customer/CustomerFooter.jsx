import { Link } from "react-router-dom";
import BrandLogo from "../BrandLogo";
import {
  ClockIcon,
  FacebookIcon,
  GlobeIcon,
  InstagramIcon,
  MailIcon,
  MapPinIcon,
} from "../shared/Icons";

export default function CustomerFooter() {
  return (
    <footer className="cn-footer" id="contact">
      <div className="cn-container">
        <div className="cn-footer-grid">
          <div>
            <BrandLogo dark to="/" />
            <p className="cn-footer-text">
              Small-batch specialty coffee crafted with care. Order ahead online and pay easily
              with cash right at the counter.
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

          <div>
            <h3 className="cn-footer-heading">Explore</h3>
            <ul className="cn-footer-list">
              <li>
                <Link to="/menu" className="cn-footer-link">
                  Full Menu
                </Link>
              </li>
              <li>
                <Link to="/about" className="cn-footer-link">
                  Our Story
                </Link>
              </li>
              <li>
                <Link to="/contact" className="cn-footer-link">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link to="/cart" className="cn-footer-link">
                  Your Cart
                </Link>
              </li>
              <li>
                <Link to="/orders" className="cn-footer-link">
                  Order Tracking
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="cn-footer-heading">Account</h3>
            <ul className="cn-footer-list">
              <li>
                <Link to="/login" className="cn-footer-link">
                  Sign In
                </Link>
              </li>
              <li>
                <Link to="/register" className="cn-footer-link">
                  Create Account
                </Link>
              </li>
              <li>
                <Link to="/profile" className="cn-footer-link">
                  Profile Settings
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="cn-footer-heading">Visit & Contact</h3>
            <ul className="cn-footer-list">
              <li className="cn-footer-link">
                <MapPinIcon size={15} />
                <span>Flagship Espresso Bar</span>
              </li>
              <li className="cn-footer-link">
                <ClockIcon size={15} />
                <span>Daily · 7:00 AM – 8:00 PM</span>
              </li>
              <li>
                <a href="mailto:hello@cafenoir.com" className="cn-footer-link">
                  <MailIcon size={15} />
                  <span>hello@cafenoir.com</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="cn-footer-bottom">
          <span>© 2026 Café Noir. All rights reserved.</span>
          <span>Counter pickup · Cash payment only</span>
        </div>
      </div>
    </footer>
  );
}