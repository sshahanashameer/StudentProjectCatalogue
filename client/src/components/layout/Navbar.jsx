import { Link } from "react-router-dom";
import "./Navbar.css";

function Navbar({ variant = "default", activePage = "" }) {
  return (
    <header
      className="
        w-full h-[90px]
        flex items-center justify-between
        px-[6.5%]
        bg-[#F7F3ED]
        shadow-[0_3px_12px_rgba(36,37,34,0.08)]
        relative z-10
      "
    >
      <Link
        to="/"
        className="
          border-l-2 border-[#244B3D]
          pl-2
          text-[15px] font-semibold
          tracking-[0.3px]
          text-[#242522]
          no-underline
          whitespace-nowrap
        "
      >
        STUDENT PROJECTS
      </Link>

      <nav
        className="
          absolute
          left-1/2 top-1/2
          -translate-x-1/2
          -translate-y-1/2
          flex items-center
          gap-[80px]
          text-[14px] font-medium
          text-[#242522]
        "
      >
        <Link
          to="/projects"
          className={`nav-link ${
            activePage === "projects" ? "active" : ""
          }`}
          aria-current={
            activePage === "projects" ? "page" : undefined
          }
        >
          Projects
        </Link>

        <Link
          to="/about"
          className={`nav-link ${
            activePage === "about" ? "active" : ""
          }`}
          aria-current={
            activePage === "about" ? "page" : undefined
          }
        >
          About
        </Link>

        <Link
          to="/contact"
          className={`nav-link ${
            activePage === "contact" ? "active" : ""
          }`}
          aria-current={
            activePage === "contact" ? "page" : undefined
          }
        >
          Contact
        </Link>
      </nav>

      <div
        className="
          flex items-center
          gap-[22px]
          text-[13px] font-medium
        "
      >
        {variant !== "login" && (
          <Link
            to="/login"
            className="
              border border-[#244B3D]
              rounded-[11px]
              px-[18px] py-[9px]
              text-[#244B3D]
              no-underline
              transition-colors duration-200
              hover:bg-[#244B3D]
              hover:text-white
            "
          >
            Log In
          </Link>
        )}

        {variant !== "signup" && (
          <Link
            to="/signup"
            className="
              rounded-[11px]
              bg-[#244B3D]
              px-[20px] py-[10px]
              text-white
              no-underline
              shadow-md
              transition-all duration-200
              hover:bg-[#193B30]
            "
          >
            Sign Up
          </Link>
        )}

        {variant !== "admin" && variant !== "public" && (
          <Link
            to="/admin"
            className="
              text-[#242522]
              no-underline
              relative
              after:absolute
              after:left-1/2
              after:-translate-x-1/2
              after:-bottom-[7px]
              after:w-[28px]
              after:h-[1px]
              after:bg-[#244B3D]
            "
          >
            Admin
          </Link>
        )}
      </div>
    </header>
  );
}

export default Navbar;