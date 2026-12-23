
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../../components/layout/Navbar";
import api, {
  extractErrorMessage,
  setAuthSession,
} from "../../services/api";

function AdminLogin() {
  const [emailOrCode, setEmailOrCode] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  const navigate = useNavigate();

  async function handleLogin(event) {
    event.preventDefault();
    setMessage("");

    if (!emailOrCode.trim() || !password.trim()) {
      setMessage("Please enter your login credentials.");
      return;
    }

    try {
      const response = await api.post("/auth/login", {
        emailOrCode: emailOrCode.trim(),
        password,
      });

      const { token, user } = response.data.data;
      if (user?.role !== "Admin") {
        setMessage("Admin access is required for this portal.");
        return;
      }

      setAuthSession({ token, user });
      navigate("/admin/dashboard");
    } catch (error) {
      setMessage(extractErrorMessage(error, "Invalid admin credentials."));
    }
  }

  return (
    <div className="min-h-screen bg-[#F7F3ED]">

      {/* Website header */}
      <Navbar variant="admin" />

      {/* Main login section */}
      <main
        className="
          relative
          min-h-[calc(100vh-90px)]
          overflow-hidden
          flex flex-col items-center
          pt-[95px]
        "
      >

        {/* Upper-left coding decoration */}
        <div
          className="
            absolute top-[48px] left-[14.5%]
            w-[120px] h-[120px]
            rounded-[22px]
            bg-[#F7F3ED]
            shadow-[0_8px_22px_rgba(36,37,34,0.12)]
            rotate-[12deg]
            flex items-center justify-center
            text-[#244B3D]
            text-[37px] font-bold
          "
        >
          &lt;/&gt;
        </div>

        {/* Upper-right geometric decoration */}
        <div
          className="
            absolute top-[78px] right-[9%]
            w-[112px] h-[112px]
            rounded-[22px]
            bg-[#F7F3ED]
            shadow-[0_8px_22px_rgba(36,37,34,0.12)]
            rotate-[-10deg]
            flex items-center justify-center
          "
        >
          <div
            className="
              w-[54px] h-[54px]
              border-[10px] border-[#244B3D]
              rotate-[45deg]
            "
          />
        </div>

        {/* Bottom-left command decoration */}
        <div
          className="
            absolute bottom-[110px] left-[13%]
            w-[120px] h-[120px]
            rounded-[22px]
            bg-[#F7F3ED]
            shadow-[0_8px_22px_rgba(36,37,34,0.12)]
            rotate-[-8deg]
            flex items-center justify-center
            text-[#244B3D]
            text-[65px] font-semibold
          "
        >
          ⌘
        </div>

        {/* Bottom-right asterisk decoration */}
        <div
          className="
            absolute bottom-[75px] right-[14%]
            w-[112px] h-[112px]
            rounded-[22px]
            bg-[#F7F3ED]
            shadow-[0_8px_22px_rgba(36,37,34,0.12)]
            rotate-[8deg]
            flex items-center justify-center
            text-[#244B3D]
            text-[65px] font-bold
          "
        >
          *
        </div>

        {/* Central content */}
        <section
          className="
            relative z-[1]
            flex flex-col items-center
            text-center
          "
        >

          {/* Admin label */}
          <div className="flex items-center gap-[28px] mb-[26px]">
            <span className="w-[68px] h-[2px] bg-[#A3B2A9]" />

            <span className="text-[16px] font-semibold tracking-[1px] text-[#242522]">
              ADMIN
            </span>

            <span className="w-[68px] h-[2px] bg-[#A3B2A9]" />
          </div>

          {/* Main heading */}
          <h1
            className="
              bg-[#F7F3ED]
              rounded-[25px]
              px-[22px] py-[5px]
              shadow-[0_5px_14px_rgba(36,37,34,0.16)]
              text-[50px] font-bold
              tracking-[-1.5px]
              leading-tight
              text-[#242522]
            "
          >
            Project{" "}
            <span className="text-[#244B3D]">
              Catalog
            </span>
          </h1>

          {/* Admin login form */}
          <form
            onSubmit={handleLogin}
            className="
              mt-[14px]
              w-[380px]
              max-w-[85vw]
              flex flex-col
              items-center
            "
          >

            {/* Email or Admin Code */}
            <input
              type="text"
              placeholder="Email/Code"
              value={emailOrCode}
              onChange={(event) => {
                setEmailOrCode(event.target.value);
                setMessage("");
              }}
              required
              className="
                w-full h-[50px]
                rounded-[11px]
                border border-[#244B3D]
                bg-transparent
                px-[12px]
                text-[14px]
                text-[#242522]
                shadow-[0_4px_8px_rgba(36,37,34,0.16)]
                outline-none
                focus:shadow-[0_4px_12px_rgba(36,75,61,0.22)]
              "
            />

            {/* Password */}
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                setMessage("");
              }}
              required
              className="
                mt-[20px]
                w-full h-[50px]
                rounded-[11px]
                border border-[#244B3D]
                bg-transparent
                px-[12px]
                text-[14px]
                text-[#242522]
                shadow-[0_4px_8px_rgba(36,37,34,0.16)]
                outline-none
                focus:shadow-[0_4px_12px_rgba(36,75,61,0.22)]
              "
            />

            {/* Login button */}
            <button
              type="submit"
              className="
                mt-[24px]
                rounded-[11px]
                bg-[#244B3D]
                px-[26px] py-[12px]
                text-[13px] font-semibold
                text-white
                shadow-md
                transition-all duration-200
                hover:bg-[#193B30]
                hover:-translate-y-[2px]
              "
            >
              Log In
            </button>

            {/* Authentication message */}
            {message && (
              <p
                role="status"
                className="mt-3 text-[12px] text-[#244B3D]"
              >
                {message}
              </p>
            )}

          </form>
        </section>
      </main>
    </div>
  );
}

export default AdminLogin;
