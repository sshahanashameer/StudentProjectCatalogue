import { useEffect, useState } from "react";
import { Check, Save } from "lucide-react";
import AdminNavbar from "../../components/layout/AdminNavbar";
import "./AdminSettings.css";

const DEFAULT_SETTINGS = {
  name: "Administrator",
  email: "admin@example.com",
  allowAccessRequests: true,
  showPublishedProjects: true,
  notifyNewRequests: true,
  notifyRequestUpdates: true,
};

function readSettings() {
  try {
    const saved = localStorage.getItem("adminSettings");
    return saved
      ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) }
      : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function AdminSettings() {
  const [settings, setSettings] = useState(readSettings);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");

  useEffect(() => {
    setSettings(readSettings());
  }, []);

  function updateSetting(field, value) {
    setSettings((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  function handleSave(event) {
    event.preventDefault();

    try {
      localStorage.setItem("adminSettings", JSON.stringify(settings));
      setMessage("Settings saved successfully.");
      setMessageType("success");
    } catch {
      setMessage("Unable to save settings in this browser.");
      setMessageType("error");
    }
  }

  function handlePasswordChange(event) {
    event.preventDefault();

    if (!currentPassword || !newPassword || !confirmPassword) {
      setMessage("Complete all password fields.");
      setMessageType("error");
      return;
    }

    if (newPassword.length < 8) {
      setMessage("The new password must contain at least 8 characters.");
      setMessageType("error");
      return;
    }

    if (newPassword !== confirmPassword) {
      setMessage("The new passwords do not match.");
      setMessageType("error");
      return;
    }

    setMessage(
      "Password changes will be available after backend authentication is connected."
    );
    setMessageType("error");
  }

  return (
    <div className="admin-settings-page">
      <AdminNavbar active="settings" />

      <main className="admin-settings-main">
        <div className="admin-settings-heading">
          <div>
            <h1>Settings</h1>
            <p>Manage your administrator account and catalogue preferences.</p>
          </div>
        </div>

        <form onSubmit={handleSave}>
          {/* ADMINISTRATOR PROFILE */}
          <section className="admin-settings-section">
            <div className="admin-settings-section-heading">
              <h2>Administrator Profile</h2>
              <p>Basic information associated with your administrator account.</p>
            </div>

            <div className="admin-settings-grid">
              <label className="admin-settings-field">
                <span>Name</span>
                <input
                  type="text"
                  value={settings.name}
                  onChange={(event) =>
                    updateSetting("name", event.target.value)
                  }
                  placeholder="Administrator name"
                />
              </label>

              <label className="admin-settings-field">
                <span>Email</span>
                <input
                  type="email"
                  value={settings.email}
                  onChange={(event) =>
                    updateSetting("email", event.target.value)
                  }
                  placeholder="admin@example.com"
                />
              </label>
            </div>
          </section>

          {/* CHANGE PASSWORD */}
          <section className="admin-settings-section">
            <div className="admin-settings-section-heading">
              <h2>Change Password</h2>
              <p>Update your administrator login password.</p>
            </div>

            <div className="admin-settings-grid">
              <label className="admin-settings-field">
                <span>Current Password</span>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(event) => setCurrentPassword(event.target.value)}
                  placeholder="Current password"
                  autoComplete="current-password"
                />
              </label>

              <label className="admin-settings-field">
                <span>New Password</span>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  placeholder="New password"
                  autoComplete="new-password"
                />
              </label>

              <label className="admin-settings-field admin-settings-confirm">
                <span>Confirm New Password</span>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  placeholder="Confirm new password"
                  autoComplete="new-password"
                />
              </label>
            </div>

            <button
              type="button"
              className="admin-settings-secondary-button"
              onClick={handlePasswordChange}
            >
              Update Password
            </button>
          </section>

          {/* CATALOGUE SETTINGS */}
          <section className="admin-settings-section">
            <div className="admin-settings-section-heading">
              <h2>Catalogue Settings</h2>
              <p>Control student access to the project catalogue.</p>
            </div>

            <div className="admin-settings-options">
              <label className="admin-settings-toggle">
                <input
                  type="checkbox"
                  checked={settings.allowAccessRequests}
                  onChange={(event) =>
                    updateSetting("allowAccessRequests", event.target.checked)
                  }
                />
                <span className="admin-settings-checkbox">
                  <Check size={13} />
                </span>
                <span>Allow students to submit access requests</span>
              </label>

              <label className="admin-settings-toggle">
                <input
                  type="checkbox"
                  checked={settings.showPublishedProjects}
                  onChange={(event) =>
                    updateSetting("showPublishedProjects", event.target.checked)
                  }
                />
                <span className="admin-settings-checkbox">
                  <Check size={13} />
                </span>
                <span>Show published projects in catalogue</span>
              </label>
            </div>
          </section>

          {/* NOTIFICATION PREFERENCES */}
          <section className="admin-settings-section">
            <div className="admin-settings-section-heading">
              <h2>Notification Preferences</h2>
              <p>Choose which request events should be included in notifications.</p>
            </div>

            <div className="admin-settings-options">
              <label className="admin-settings-toggle">
                <input
                  type="checkbox"
                  checked={settings.notifyNewRequests}
                  onChange={(event) =>
                    updateSetting("notifyNewRequests", event.target.checked)
                  }
                />
                <span className="admin-settings-checkbox">
                  <Check size={13} />
                </span>
                <span>Email notification for new access requests</span>
              </label>

              <label className="admin-settings-toggle">
                <input
                  type="checkbox"
                  checked={settings.notifyRequestUpdates}
                  onChange={(event) =>
                    updateSetting("notifyRequestUpdates", event.target.checked)
                  }
                />
                <span className="admin-settings-checkbox">
                  <Check size={13} />
                </span>
                <span>Email notification when a request is updated</span>
              </label>
            </div>

            <p className="admin-settings-note">
              Email delivery configuration is managed securely on the server.
              No email credentials are stored here.
            </p>
          </section>

          {/* SAVE */}
          <div className="admin-settings-footer">
            {message && (
              <p
                className={`admin-settings-message ${messageType}`}
                role="status"
              >
                {message}
              </p>
            )}

            <button type="submit" className="admin-settings-save-button">
              <Save size={16} />
              Save Changes
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}

export default AdminSettings;