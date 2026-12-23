
import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../../components/layout/Navbar";
import api, {
  extractErrorMessage,
  setAuthSession,
} from "../../services/api";

function Signup() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [message, setMessage] = useState("");
  const [showCriteria, setShowCriteria] = useState(false);

  const criteriaRef = useRef(null);

  // Close Password Criteria when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (
        criteriaRef.current &&
        !criteriaRef.current.contains(event.target)
      ) {
        setShowCriteria(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Password validation rules
  const passwordChecks = [
    {
      label: "At least 8 characters",
      valid: password.length >= 8,
    },
    {
      label: "At least one digit",
      valid: /[0-9]/.test(password),
    },
    {
      label: "At least one uppercase letter",
      valid: /[A-Z]/.test(password),
    },
    {
      label: "At least one special character",
      valid: /[^A-Za-z0-9]/.test(password),
    },
  ];

  const isPasswordValid = passwordChecks.every(
    (check) => check.valid
  );

  // Handle registration form submission
  async function handleSignup(event) {
    event.preventDefault();
    setMessage("");

    if (!isPasswordValid) {
      setMessage("Please meet all password criteria.");
      return;
    }

    if (password !== confirmPassword) {
      setMessage("Passwords do not match. Please try again.");
      return;
    }

    try {
      const response = await api.post("/auth/register", {
        name: name.trim(),
        email: email.trim(),
        username: username.trim(),
        password,
      });

      const { token, user } = response.data.data;
      setAuthSession({ token, user });
      navigate("/student/dashboard");
    } catch (error) {
      setMessage(extractErrorMessage(error, "Unable to complete registration."));
    }
  }

  // Clear validation messages when editing inputs
  function clearMessage() {
    setMessage("");
  }

  return (
    <div className="min-h-screen bg-[#F7F3ED]">

      {/* Website Header */}
      <Navbar variant="signup" />

      {/* Main Signup Section */}
      <main className="
        relative
        min-h-[calc(100vh-90px)]
        overflow-hidden
        flex flex-col items-center
        pt-[95px]
        pb-[50px]
      ">

        {/* Upper-left coding decoration */}
        <div className="
          absolute top-[48px] left-[14.5%]
          w-[120px] h-[120px]
          rounded-[22px]
          bg-[#F7F3ED]
          shadow-[0_8px_22px_rgba(36,37,34,0.12)]
          rotate-[12deg]
          flex items-center justify-center
          text-[#244B3D]
          text-[37px] font-bold
        ">
          &lt;/&gt;
        </div>

        {/* Upper-right geometric decoration */}
        <div className="
          absolute top-[78px] right-[9%]
          w-[112px] h-[112px]
          rounded-[22px]
          bg-[#F7F3ED]
          shadow-[0_8px_22px_rgba(36,37,34,0.12)]
          rotate-[-10deg]
          flex items-center justify-center
        ">
          <div className="
            w-[54px] h-[54px]
            border-[10px] border-[#244B3D]
            rotate-[45deg]
          " />
        </div>

        {/* Bottom-left command decoration */}
        <div className="
          absolute bottom-[110px] left-[13%]
          w-[120px] h-[120px]
          rounded-[22px]
          bg-[#F7F3ED]
          shadow-[0_8px_22px_rgba(36,37,34,0.12)]
          rotate-[-8deg]
          flex items-center justify-center
          text-[#244B3D]
          text-[65px] font-semibold
        ">
          ⌘
        </div>

        {/* Bottom-right asterisk decoration */}
        <div className="
          absolute bottom-[75px] right-[14%]
          w-[112px] h-[112px]
          rounded-[22px]
          bg-[#F7F3ED]
          shadow-[0_8px_22px_rgba(36,37,34,0.12)]
          rotate-[8deg]
          flex items-center justify-center
          text-[#244B3D]
          text-[65px] font-bold
        ">
          *
        </div>

        {/* Central Signup Content */}
        <section className="
          relative z-[1]
          flex flex-col items-center
          text-center
        ">

          {/* Student Label and Horizontal Lines */}
          <div className="
            flex items-center
            gap-[28px]
            mb-[26px]
          ">

            <span className="
              w-[68px] h-[2px]
              bg-[#A3B2A9]
            " />

            <span className="
              text-[16px] font-semibold
              tracking-[1px]
              text-[#242522]
            ">
              STUDENT
            </span>

            <span className="
              w-[68px] h-[2px]
              bg-[#A3B2A9]
            " />

          </div>

          {/* Main Heading */}
          <h1 className="
            bg-[#F7F3ED]
            rounded-[25px]
            px-[22px] py-[5px]
            shadow-[0_5px_14px_rgba(36,37,34,0.16)]
            text-[50px] font-bold
            tracking-[-1.5px]
            leading-tight
            text-[#242522]
          ">
            Project{" "}
            <span className="text-[#244B3D]">
              Catalog
            </span>
          </h1>

          {/* Registration Form */}
          <form
            onSubmit={handleSignup}
            className="
              mt-[14px]
              w-[380px]
              max-w-[85vw]
              flex flex-col
              items-center
            "
          >

            {/* Name */}
            <input
              type="text"
              placeholder="Name"
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                clearMessage();
              }}
              autoComplete="name"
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

            {/* Email */}
            <input
              type="email"
              placeholder="Enter your Email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                clearMessage();
              }}
              autoComplete="email"
              required
              className="
                mt-[14px]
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

            {/* Username */}
            <input
              type="text"
              placeholder="Create Username"
              value={username}
              onChange={(event) => {
                setUsername(event.target.value);
                clearMessage();
              }}
              autoComplete="username"
              required
              className="
                mt-[14px]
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

            {/* Create Password */}
            <input
              type="password"
              placeholder="Create Password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                clearMessage();
              }}
              autoComplete="new-password"
              required
              className="
                mt-[10px]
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

            {/* Password Criteria */}
            <div
              ref={criteriaRef}
              className="
                relative
                w-full
                flex justify-start
                mt-[7px]
                mb-[8px]
              "
            >

              <button
                type="button"
                onClick={() => setShowCriteria(!showCriteria)}
                aria-expanded={showCriteria}
                className="
                  text-[13px]
                  text-[#242522]
                  underline
                  underline-offset-[3px]
                  decoration-[#244B3D]
                  cursor-pointer
                "
              >
                *Password Criteria
              </button>

              {/* Floating Criteria Panel */}
              {showCriteria && (
                <div className="
                  absolute
                  left-[calc(100%+12px)]
                  top-[-8px]
                  z-30
                  w-[220px]
                  rounded-[12px]
                  border border-[#244B3D]
                  bg-[#F7F3ED]
                  p-[14px]
                  text-left
                  shadow-[0_6px_18px_rgba(36,37,34,0.16)]
                  max-[700px]:left-0
                  max-[700px]:top-[calc(100%+8px)]
                ">

                  <p className="
                    mb-[10px]
                    text-[13px] font-semibold
                    text-[#244B3D]
                  ">
                    Password must contain:
                  </p>

                  <div className="flex flex-col gap-[9px]">

                    {passwordChecks.map((check, index) => (
                      <div
                        key={index}
                        className="
                          flex items-start
                          gap-[8px]
                          text-[12px]
                          text-[#242522]
                        "
                      >
                        <span className={`
                          font-semibold
                          ${check.valid
                            ? "text-[#244B3D]"
                            : "text-[#A3B2A9]"}
                        `}>
                          {check.valid ? "✓" : "○"}
                        </span>

                        <span>
                          {check.label}
                        </span>
                      </div>
                    ))}

                  </div>

                </div>
              )}

            </div>

            {/* Confirm Password */}
            <input
              type="password"
              placeholder="Confirm Password"
              value={confirmPassword}
              onChange={(event) => {
                setConfirmPassword(event.target.value);
                clearMessage();
              }}
              autoComplete="new-password"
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

            {/* Validation Message */}
            {message && (
              <p
                role="alert"
                className="
                  mt-[10px]
                  text-[12px]
                  text-[#244B3D]
                "
              >
                {message}
              </p>
            )}

            {/* Sign Up Button */}
            <button
              type="submit"
              className="
                mt-[14px]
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
              Sign Up
            </button>

            {/* Existing Account Prompt */}
            <p className="
              mt-[20px]
              text-[14px]
              text-[#242522]
            ">
              Already have an Account?{" "}
              <Link
                to="/login"
                className="
                  text-[#242522]
                  underline
                  underline-offset-[7px]
                  decoration-[#244B3D]
                "
              >
                Log In!
              </Link>
            </p>

          </form>

        </section>

      </main>

    </div>
  );
}

export default Signup;
