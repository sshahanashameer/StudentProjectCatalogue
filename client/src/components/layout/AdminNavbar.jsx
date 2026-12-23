import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api, { clearAuthSession, getStoredUser } from "../../services/api";
import "./AdminNavbar.css";

function AdminNavbar({ active = "dashboard" }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();
  const accountRef = useRef(null);

  const user = getStoredUser();
  const adminCode = user?.username || "Not available";

  useEffect(() => {
    if (!isMenuOpen) return undefined;

    function handleOutsideClick(event) {
      if (
        accountRef.current &&
        !accountRef.current.contains(event.target)
      ) {
        setIsMenuOpen(false);
      }
    }

    document.addEventListener("pointerdown", handleOutsideClick);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
    };
  }, [isMenuOpen]);

  async function handleLogout() {
    try {
      await api.post("/auth/logout");
    } catch {
      // Clear local session regardless of network error
    } finally {
      clearAuthSession();
      setIsMenuOpen(false);
      navigate("/admin", { replace: true });
    }
  }

  const navItems = [
    { label: "Dashboard", to: "/admin/dashboard", key: "dashboard" },
    { label: "Projects", to: "/admin/projects", key: "projects" },
    { label: "Requests", to: "/admin/requests", key: "requests" },
    { label: "Students", to: "/admin/students", key: "students" },
    { label: "Notifications", to: "/admin/notifications", key: "notifications" },
    { label: "Settings", to: "/admin/settings", key: "settings" },
  ];

  return (
    <header className="admin-navbar">
      <Link to="/admin/dashboard" className="admin-navbar-brand">
        STUDENT PROJECTS
      </Link>

      <nav className="admin-navbar-links" aria-label="Admin navigation">
        {navItems.map((item) => (
          <Link
            key={item.key}
            to={item.to}
            className={`admin-navbar-link ${
              active === item.key ? "active" : ""
            }`}
            aria-current={active === item.key ? "page" : undefined}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="admin-navbar-account" ref={accountRef}>
        <span className="admin-account-indicator" aria-hidden="true" />

        <button
          type="button"
          className="admin-account-trigger"
          aria-expanded={isMenuOpen}
          onClick={() => setIsMenuOpen((current) => !current)}
        >
          <span className="admin-account-code">{adminCode}</span>
          <span className="admin-dropdown-chevron" aria-hidden="true" />
        </button>

        {isMenuOpen && (
          <div className="admin-account-dropdown">
            <span className="admin-dropdown-label">Administrator account</span>

            <div className="admin-dropdown-code">
              <span>Admin login ID</span>
              <strong>{adminCode}</strong>
            </div>

            <Link
              to="/admin/settings"
              onClick={() => setIsMenuOpen(false)}
            >
              Settings
            </Link>

            <button type="button" onClick={handleLogout}>
              Log Out
            </button>
          </div>
        )}
      </div>
    </header>
  );
}

export default AdminNavbar;