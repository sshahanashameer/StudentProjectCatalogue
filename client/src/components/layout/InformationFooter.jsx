
import { Link, useLocation } from "react-router-dom";
import "./InformationFooter.css";

function InformationFooter() {
  const { pathname } = useLocation();

  const excludedPaths = [
    "/",
    "/login",
    "/signup",
    "/admin",
  ];

  if (excludedPaths.includes(pathname)) {
    return null;
  }

  return (
    <footer className="information-footer">

      <div className="information-footer-inner">

        <div className="information-footer-content">

          <h2>Information & Support</h2>

          <p>
            Learn more about the Student Project Catalogue
            or get in touch if you need assistance.
          </p>

        </div>

        <nav
          className="information-footer-links"
          aria-label="Information and support"
        >

          <Link to="/about">
            About Us <span>→</span>
          </Link>

          <Link to="/contact">
            Contact Us <span>→</span>
          </Link>

        </nav>

      </div>

      <div className="information-footer-credit">
        Made by Shahana Shameer Syeda
      </div>

    </footer>
  );
}

export default InformationFooter;
