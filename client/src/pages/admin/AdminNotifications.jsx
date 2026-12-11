import { useMemo, useState } from "react";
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

import "./AdminNotifications.css";

const REQUESTS_KEY = "studentSubmittedRequests";
const READ_KEY = "adminReadNotifications";

function getRequests() {
  try {
    const stored = JSON.parse(
      localStorage.getItem(REQUESTS_KEY) || "[]"
    );

    return Array.isArray(stored) ? stored : [];
  } catch {
    return [];
  }
}

function getReadNotifications() {
  try {
    const stored = JSON.parse(
      localStorage.getItem(READ_KEY) || "[]"
    );

    return Array.isArray(stored) ? stored : [];
  } catch {
    return [];
  }
}

function getNotificationId(request, index) {
  return request.id
    ? String(request.id)
    : `${request.email || request.student || "request"}-${index}`;
}

function getNotificationMessage(request) {
  const student = request.student || "A student";
  const project = request.projectName || "a project";

  switch (request.status || "Pending") {
    case "Approved":
      return {
        title: "Access request approved",
        message: `${student}'s request for ${project} has been approved.`,
        type: "approved",
      };

    case "Rejected":
      return {
        title: "Access request rejected",
        message: `${student}'s request for ${project} has been rejected.`,
        type: "rejected",
      };

    default:
      return {
        title: "New access request",
        message: `${student} submitted a request for ${project}.`,
        type: "pending",
      };
  }
}

function AdminNotifications() {
  const [requests] = useState(getRequests);
  const [readIds, setReadIds] = useState(getReadNotifications);
  const [filter, setFilter] = useState("all");
  const [storageError, setStorageError] = useState("");

  const notifications = useMemo(() => {
    return requests
      .map((request, index) => {
        const id = getNotificationId(request, index);
        const details = getNotificationMessage(request);

        return {
          id,
          requestId: request.id,
          student: request.student || "Unknown student",
          email: request.email || "",
          project: request.projectName || "Unnamed project",
          date: request.lastUpdated || request.requestDate || "Date unavailable",
          status: request.status || "Pending",
          ...details,
          isRead: readIds.includes(id),
        };
      })
      .sort((a, b) => {
        const dateA = Date.parse(a.date);
        const dateB = Date.parse(b.date);

        if (Number.isNaN(dateA) || Number.isNaN(dateB)) {
          return 0;
        }

        return dateB - dateA;
      });
  }, [requests, readIds]);

  const unreadCount = notifications.filter(
    (notification) => !notification.isRead
  ).length;

  const filteredNotifications = notifications.filter(
    (notification) => {
      if (filter === "unread") return !notification.isRead;
      if (filter === "read") return notification.isRead;
      return true;
    }
  );

  function saveReadIds(updatedIds) {
    try {
      localStorage.setItem(READ_KEY, JSON.stringify(updatedIds));
      setReadIds(updatedIds);
      setStorageError("");
    } catch {
      setStorageError(
        "Could not save notification read status. Check browser storage."
      );
    }
  }

  function markAsRead(notificationId) {
    if (readIds.includes(notificationId)) return;

    saveReadIds([...readIds, notificationId]);
  }

  function markAllAsRead() {
    const allIds = notifications.map(
      (notification) => notification.id
    );

    saveReadIds([...new Set([...readIds, ...allIds])]);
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
                      <span>{notification.email || notification.student}</span>
                      <span>{notification.date}</span>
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
          Read status is saved in this browser only. Notifications are
          derived from the locally stored access requests.
        </p>
      </main>
    </div>
  );
}

export default AdminNotifications;