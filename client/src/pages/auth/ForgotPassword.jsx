// ==========================================
// 1. IMPORTS
// ==========================================
import { useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../../components/layout/Navbar";
import api, { extractErrorMessage } from "../../services/api";

// ==========================================
// 2. MAIN COMPONENT
// ==========================================
function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setMessage("");
    setError("");

    try {
      const res = await api.post("/auth/forgot-password", {
        email: email.trim(),
      });
      setMessage(
        res.data?.message ||
          "If an account exists for this email, a password reset link has been sent."
      );
    } catch (err) {
      setError(extractErrorMessage(err, "Unable to process password reset request."));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#EBE6DB]">
      <Navbar />

      <main className="relative flex-1 flex items-center justify-center px-6 py-16">
        <section className="w-full max-w-[440px] rounded-[20px] bg-[#F7F3ED] p-8 shadow-md border border-[#DCD5C7]">
          <p className="text-[12px] font-semibold tracking-[1px] text-[#244B3D] uppercase">
            Account Recovery
          </p>
          <h1 className="mt-2 text-[28px] font-bold text-[#242522]">
            Forgot Password
          </h1>
          <p className="mt-2 text-[14px] text-[#5B5D56]">
            Enter your registered email address to receive a one-time reset token.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
            <input
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              className="w-full rounded-[12px] bg-white px-4 py-3 text-[14px] text-[#242522] border border-[#D4CFC4] outline-none focus:border-[#244B3D]"
            />

            <button
              type="submit"
              disabled={submitting}
              className="rounded-[11px] bg-[#244B3D] px-6 py-3 text-[13px] font-semibold text-white shadow-md hover:bg-[#193B30] disabled:opacity-60"
            >
              {submitting ? "Sending..." : "Send Reset Link"}
            </button>

            {error && (
              <p role="alert" className="text-[13px] text-[#9b2c2c]">
                {error}
              </p>
            )}
            {message && (
              <p role="status" className="text-[13px] text-[#244B3D]">
                {message}
              </p>
            )}
          </form>

          <div className="mt-6 flex justify-between text-[13px]">
            <Link to="/reset-password" className="text-[#244B3D] underline">
              Already have a reset token?
            </Link>
            <Link to="/login" className="text-[#242522] underline">
              Back to Login
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}

// ==========================================
// 3. EXPORTS
// ==========================================
export default ForgotPassword;
