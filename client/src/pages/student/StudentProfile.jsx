// ==========================================
// 1. IMPORTS
// ==========================================
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import StudentNavbar from "../../components/layout/StudentNavbar";
import api, {
  extractErrorMessage,
  getStoredUser,
  setAuthSession,
} from "../../services/api";
import "./StudentWorkspace.css";

// ==========================================
// 2. MAIN COMPONENT
// ==========================================
function StudentProfile() {
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [course, setCourse] = useState("");
  const [department, setDepartment] = useState("");
  const [yearOfStudy, setYearOfStudy] = useState("");
  const [profileInitialized, setProfileInitialized] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [profileMsg, setProfileMsg] = useState("");
  const [profileErr, setProfileErr] = useState("");
  const [passwordMsg, setPasswordMsg] = useState("");
  const [passwordErr, setPasswordErr] = useState("");

  const { data: user, isLoading } = useQuery({
    queryKey: ["student-profile"],
    queryFn: async () => {
      const res = await api.get("/users/me");
      const fetched = res.data?.data?.user;
      if (fetched && !profileInitialized) {
        setName(fetched.name || "");
        setCourse(fetched.course || "");
        setDepartment(fetched.department || "");
        setYearOfStudy(fetched.yearOfStudy || "");
        setProfileInitialized(true);
      }
      return fetched;
    },
  });

  const displayUser = user || getStoredUser();

  async function handleProfileSave(event) {
    event.preventDefault();
    setProfileMsg("");
    setProfileErr("");
    try {
      const res = await api.patch("/users/me", {
        name: name.trim(),
        course: course.trim(),
        department: department.trim(),
        yearOfStudy: yearOfStudy.trim(),
      });
      const updated = res.data?.data?.user;
      if (updated) {
        setAuthSession({ user: updated });
      }
      setProfileMsg(res.data?.message || "Profile updated successfully.");
      queryClient.invalidateQueries({ queryKey: ["student-profile"] });
    } catch (error) {
      setProfileErr(extractErrorMessage(error, "Unable to update profile."));
    }
  }

  async function handlePasswordUpdate(event) {
    event.preventDefault();
    setPasswordMsg("");
    setPasswordErr("");

    if (newPassword !== confirmPassword) {
      setPasswordErr("New password and confirmation do not match.");
      return;
    }

    try {
      const res = await api.patch("/users/me/password", {
        currentPassword,
        newPassword,
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordMsg(res.data?.message || "Password updated successfully.");
    } catch (error) {
      setPasswordErr(extractErrorMessage(error, "Unable to update password."));
    }
  }

  return (
    <div className="student-workspace-page">
      <StudentNavbar active="dashboard" />

      <main className="student-workspace-main">
        <header className="workspace-heading">
          <h1>Profile & Password</h1>
          <p>
            Manage your academic profile and keep your account secure.
          </p>
        </header>

        {isLoading ? (
          <p>Loading profile...</p>
        ) : (
          <div className="request-details-grid">
            <section className="workspace-detail-card">
              <h2>Account Details</h2>
              <dl className="request-information-list" style={{ marginBottom: "18px" }}>
                <div>
                  <dt>Student ID</dt>
                  <dd>{displayUser?.studentId || "—"}</dd>
                </div>
                <div>
                  <dt>Username</dt>
                  <dd>{displayUser?.username || "—"}</dd>
                </div>
                <div>
                  <dt>Email</dt>
                  <dd>{displayUser?.email || "—"}</dd>
                </div>
              </dl>

              <form onSubmit={handleProfileSave} style={{ display: "grid", gap: "12px" }}>
                <label style={{ display: "grid", gap: "6px", fontSize: "13px", fontWeight: 600 }}>
                  Full Name
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    style={{ padding: "10px 12px", borderRadius: "8px", border: "1px solid #d4cfc4" }}
                  />
                </label>

                <label style={{ display: "grid", gap: "6px", fontSize: "13px", fontWeight: 600 }}>
                  Course
                  <input
                    type="text"
                    value={course}
                    onChange={(e) => setCourse(e.target.value)}
                    placeholder="e.g., BSc Computer Science"
                    style={{ padding: "10px 12px", borderRadius: "8px", border: "1px solid #d4cfc4" }}
                  />
                </label>

                <label style={{ display: "grid", gap: "6px", fontSize: "13px", fontWeight: 600 }}>
                  Department
                  <input
                    type="text"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    placeholder="e.g., Computing"
                    style={{ padding: "10px 12px", borderRadius: "8px", border: "1px solid #d4cfc4" }}
                  />
                </label>

                <label style={{ display: "grid", gap: "6px", fontSize: "13px", fontWeight: 600 }}>
                  Year of Study
                  <input
                    type="text"
                    value={yearOfStudy}
                    onChange={(e) => setYearOfStudy(e.target.value)}
                    placeholder="e.g., Year 3"
                    style={{ padding: "10px 12px", borderRadius: "8px", border: "1px solid #d4cfc4" }}
                  />
                </label>

                {profileErr && (
                  <p role="alert" style={{ color: "#9b2c2c", fontSize: "13px" }}>
                    {profileErr}
                  </p>
                )}
                {profileMsg && (
                  <p role="status" style={{ color: "#244B3D", fontSize: "13px" }}>
                    {profileMsg}
                  </p>
                )}

                <button type="submit" className="workspace-primary-button">
                  Save Profile
                </button>
              </form>
            </section>

            <section className="workspace-detail-card">
              <h2>Change Password</h2>
              <form onSubmit={handlePasswordUpdate} style={{ display: "grid", gap: "12px", marginTop: "12px" }}>
                <label style={{ display: "grid", gap: "6px", fontSize: "13px", fontWeight: 600 }}>
                  Current Password
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    required
                    autoComplete="current-password"
                    style={{ padding: "10px 12px", borderRadius: "8px", border: "1px solid #d4cfc4" }}
                  />
                </label>

                <label style={{ display: "grid", gap: "6px", fontSize: "13px", fontWeight: 600 }}>
                  New Password
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    autoComplete="new-password"
                    placeholder="Min 8 chars, uppercase, digit, symbol"
                    style={{ padding: "10px 12px", borderRadius: "8px", border: "1px solid #d4cfc4" }}
                  />
                </label>

                <label style={{ display: "grid", gap: "6px", fontSize: "13px", fontWeight: 600 }}>
                  Confirm New Password
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    autoComplete="new-password"
                    style={{ padding: "10px 12px", borderRadius: "8px", border: "1px solid #d4cfc4" }}
                  />
                </label>

                {passwordErr && (
                  <p role="alert" style={{ color: "#9b2c2c", fontSize: "13px" }}>
                    {passwordErr}
                  </p>
                )}
                {passwordMsg && (
                  <p role="status" style={{ color: "#244B3D", fontSize: "13px" }}>
                    {passwordMsg}
                  </p>
                )}

                <button type="submit" className="workspace-primary-button">
                  Update Password
                </button>
              </form>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}

// ==========================================
// 3. EXPORTS
// ==========================================
export default StudentProfile;
