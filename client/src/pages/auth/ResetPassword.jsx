// ==========================================
// 1. IMPORTS
// ==========================================
import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import Navbar from "../../components/layout/Navbar";
import api, { extractErrorMessage } from "../../services/api";

// ==========================================
// 2. MAIN COMPONENT
// ==========================================
function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [token, setToken] = useState(() => searchParams.get("token") || "");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setError("");

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post("/auth/reset-password", {
        token: token.trim(),
        newPassword,
      });
      setMessage(
        res.data?.message || "Password reset successful. Redirecting to login..."
      );
      setTimeout(() => navigate("/login"), 1500);
    } catch (err) {
      setError(extractErrorMessage(err, "Unable to reset password."));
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
            Reset Password
          </h1>
          <p className="mt-2 text-[14px] text-[#5B5D56]">
            Enter your reset token and choose a new strong password.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
            <input
              type="text"
              placeholder="One-time reset token"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              required
              className="w-full rounded-[12px] bg-white px-4 py-3 text-[14px] text-[#242522] border border-[#D4CFC4] outline-none focus:border-[#244B3D]"
            />

            <input
              type="password"
              placeholder="New password (8+ chars, uppercase, digit, symbol)"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              autoComplete="new-password"
              className="w-full rounded-[12px] bg-white px-4 py-3 text-[14px] text-[#242522] border border-[#D4CFC4] outline-none focus:border-[#244B3D]"
            />

            <input
              type="password"
              placeholder="Confirm new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              autoComplete="new-password"
              className="w-full rounded-[12px] bg-white px-4 py-3 text-[14px] text-[#242522] border border-[#D4CFC4] outline-none focus:border-[#244B3D]"
            />

            <button
              type="submit"
              disabled={submitting}
              className="rounded-[11px] bg-[#244B3D] px-6 py-3 text-[13px] font-semibold text-white shadow-md hover:bg-[#193B30] disabled:opacity-60"
            >
              {submitting ? "Resetting..." : "Reset Password"}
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

          <div className="mt-6 text-right text-[13px]">
            <Link to="/login" className="text-[#244B3D] underline">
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
export default ResetPassword;
