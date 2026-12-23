
// ==========================================
// 1. IMPORTS
// ==========================================
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api, { clearAuthSession, getStoredUser } from "../../services/api";
import "./StudentNavbar.css";

// ==========================================
// 2. MAIN COMPONENT
// ==========================================
function StudentNavbar({ active = "dashboard" }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();
  const accountRef = useRef(null);
  const currentUser = getStoredUser();

  // Close the account menu when clicking outside it.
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
      document.removeEventListener(
        "pointerdown",
        handleOutsideClick
      );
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
      navigate("/login");
    }
  }

  const navItems = [
    {
      label: "Dashboard",
      to: "/student/dashboard",
      key: "dashboard",
    },
    {
      label: "Browse Projects",
      to: "/student/browse-projects",
      key: "browse",
    },
    {
      label: "My Requests",
      to: "/student/requests",
      key: "requests",
    },
    {
      label: "My Projects",
      to: "/student/projects",
      key: "projects",
    },
  ];

  return (
    <header className="student-navbar">

      <Link
        to="/student/dashboard"
        className="student-navbar-brand"
      >
        STUDENT PROJECTS
      </Link>

      <nav
        className="student-navbar-links"
        aria-label="Student navigation"
      >
        {navItems.map((item) => (
          <Link
            key={item.key}
            to={item.to}
            className={`student-navbar-link ${
              active === item.key ? "active" : ""
            }`}
            aria-current={
              active === item.key ? "page" : undefined
            }
          >
            {item.label}
          </Link>
        ))}
      </nav>

      <div
        className="student-navbar-account"
        ref={accountRef}
      >
        <span
          className="student-account-indicator"
          aria-hidden="true"
        />

        <button
          type="button"
          className="student-account-trigger"
          aria-expanded={isMenuOpen}
          onClick={() =>
            setIsMenuOpen((isOpen) => !isOpen)
          }
        >
          {currentUser?.studentId
            ? `Student #${currentUser.studentId}`
            : "Student"}

          <span
            className="student-dropdown-chevron"
            aria-hidden="true"
          />
        </button>

        {isMenuOpen && (
          <div className="student-account-dropdown">

  <span className="student-dropdown-label">
    {currentUser?.name || "Student account"}
    {currentUser?.studentId ? ` · ID ${currentUser.studentId}` : ""}
  </span>

  <Link
    to="/student/notifications"
    onClick={() => setIsMenuOpen(false)}
  >
    Notifications
  </Link>

  <Link
    to="/student/profile"
    onClick={() => setIsMenuOpen(false)}
  >
    Profile & Password
  </Link>

  <Link
    to="/student/download-history"
    onClick={() => setIsMenuOpen(false)}
  >
    Download History
  </Link>

  <button
    type="button"
    onClick={handleLogout}
  >
    Log Out
  </button>

</div>
        )}
      </div>

    </header>
  );
}

export default StudentNavbar;
