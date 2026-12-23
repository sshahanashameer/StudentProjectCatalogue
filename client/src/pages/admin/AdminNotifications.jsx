import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Bell,
  Check,
  CheckCheck,
  ClipboardList,
  ExternalLink,
  Inbox,
} from "lucide-react";

import AdminNavbar from "../../components/layout/AdminNavbar";
import api, { extractErrorMessage } from "../../services/api";

import "./AdminNotifications.css";

function AdminNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [filter, setFilter] = useState("all");
  const [storageError, setStorageError] = useState("");

  useEffect(() => {
    let active = true;
    api
      .get("/notifications/mine", { params: { limit: 50 } })
      .then((res) => {
        if (active) {
          const list = (res.data?.data?.notifications || []).map((n) => ({
            ...n,
            id: n._id,
            requestId: n.relatedRequestId,
            date: n.createdAt,
            status:
              n.type === "request_approved"
                ? "Approved"
                : n.type === "request_rejected"
                ? "Rejected"
                : "Pending",
          }));
          setNotifications(list);
        }
      })
      .catch((error) => {
        if (active) {
          setStorageError(extractErrorMessage(error, "Could not load notifications."));
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const unreadCount = notifications.filter(
    (notification) => !notification.isRead
  ).length;

  const filteredNotifications = useMemo(
    () =>
      notifications.filter((notification) => {
        if (filter === "unread") return !notification.isRead;
        if (filter === "read") return notification.isRead;
        return true;
      }),
    [notifications, filter]
  );

  async function markAsRead(notificationId) {
    try {
      await api.patch(`/notifications/${notificationId}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n.id === notificationId ? { ...n, isRead: true } : n))
      );
      setStorageError("");
    } catch (error) {
      setStorageError(extractErrorMessage(error, "Could not update notification."));
    }
  }

  async function markAllAsRead() {
    try {
      await api.patch("/notifications/read-all");
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setStorageError("");
    } catch (error) {
      setStorageError(extractErrorMessage(error, "Could not update notifications."));
    }
  }

  return (
    <div className="admin-notifications-page">
      <AdminNavbar active="notifications" />

      <main className="admin-notifications-main">
        <header className="admin-notifications-heading">
          <div>
            <p className="admin-notifications-eyebrow">
              ADMINISTRATION
            </p>

            <h1>
              Notifications
            </h1>

            <p>
              View student access requests and their current status.
            </p>
          </div>

          <div className="admin-notifications-heading-icon">
            <Bell size={23} />
          </div>
        </header>

        <section className="admin-notification-stats">
          <article>
            <span>Total Notifications</span>
            <strong>{notifications.length}</strong>
          </article>

          <article>
            <span>Unread</span>
            <strong>{unreadCount}</strong>
          </article>

          <article>
            <span>Read</span>
            <strong>{notifications.length - unreadCount}</strong>
          </article>
        </section>

        <section className="admin-notifications-panel">
          <div className="admin-notifications-toolbar">
            <div>
              <h2>Activity</h2>
              <p>
                Notifications are generated from submitted access requests.
              </p>
            </div>

            <button
              type="button"
              className="admin-mark-all-button"
              onClick={markAllAsRead}
              disabled={unreadCount === 0}
            >
              <CheckCheck size={16} />
              Mark all as read
            </button>
          </div>

          <div className="admin-notifications-filters">
            <button
              type="button"
              className={filter === "all" ? "active" : ""}
              onClick={() => setFilter("all")}
            >
              All
              <span>{notifications.length}</span>
            </button>

            <button
              type="button"
              className={filter === "unread" ? "active" : ""}
              onClick={() => setFilter("unread")}
            >
              Unread
              <span>{unreadCount}</span>
            </button>

            <button
              type="button"
              className={filter === "read" ? "active" : ""}
              onClick={() => setFilter("read")}
            >
              Read
            </button>
          </div>

          {storageError && (
            <p className="admin-notifications-error" role="alert">
              {storageError}
            </p>
          )}

          {filteredNotifications.length === 0 ? (
            <div className="admin-notifications-empty">
              <div>
                {notifications.length === 0 ? (
                  <Inbox size={27} />
                ) : (
                  <Check size={27} />
                )}
              </div>

              <h3>
                {notifications.length === 0
                  ? "No notifications yet"
                  : "No notifications in this filter"}
              </h3>

              <p>
                {notifications.length === 0
                  ? "New student access requests will appear here."
                  : "There are no notifications matching this selection."}
              </p>
            </div>
          ) : (
            <div className="admin-notification-list">
              {filteredNotifications.map((notification) => (
                <article
                  key={notification.id}
                  className={`admin-notification-item ${
                    notification.isRead ? "is-read" : "is-unread"
                  }`}
                >
                  <div
                    className={`admin-notification-icon ${notification.type}`}
                  >
                    <ClipboardList size={19} />
                  </div>

                  <div className="admin-notification-content">
                    <div className="admin-notification-title-row">
                      <h3>{notification.title}</h3>

                      {!notification.isRead && (
                        <span className="admin-unread-indicator">
                          Unread
                        </span>
                      )}
                    </div>

                    <p>{notification.message}</p>

                    <div className="admin-notification-meta">
                      <span>{notification.type?.replace(/_/g, " ") || "System"}</span>
                      <span>
                        {notification.date
                          ? new Date(notification.date).toLocaleDateString("en-GB", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            })
                          : "—"}
                      </span>
                    </div>

                    <div className="admin-notification-actions">
                      <Link
                        to="/admin/requests"
                        className="admin-notification-view-link"
                        onClick={() => markAsRead(notification.id)}
                      >
                        View access requests
                        <ExternalLink size={14} />
                      </Link>

                      {!notification.isRead && (
                        <button
                          type="button"
                          onClick={() => markAsRead(notification.id)}
                        >
                          <Check size={14} />
                          Mark as read
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <p className="admin-notifications-storage-note">
          Notifications and read status are synchronized with the SafeDrive360 backend.
        </p>
      </main>
    </div>
  );
}

export default AdminNotifications;