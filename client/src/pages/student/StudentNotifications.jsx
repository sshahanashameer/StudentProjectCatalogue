// ==========================================
// 1. IMPORTS
// ==========================================
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Bell,
  Check,
  CheckCheck,
  ClipboardList,
  ExternalLink,
  Inbox,
} from "lucide-react";

import StudentNavbar from "../../components/layout/StudentNavbar";
import api, { extractErrorMessage } from "../../services/api";

import "./StudentWorkspace.css";
import "../admin/AdminNotifications.css";

// ==========================================
// 2. MAIN COMPONENT
// ==========================================
function StudentNotifications() {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState("all");
  const [actionError, setActionError] = useState("");

  const { data, isLoading, error } = useQuery({
    queryKey: ["student-notifications"],
    queryFn: async () => {
      const res = await api.get("/notifications/mine", { params: { limit: 50 } });
      return res.data?.data || { notifications: [], unreadCount: 0 };
    },
  });

  const notifications = useMemo(
    () =>
      (data?.notifications || []).map((n) => ({
        ...n,
        id: n._id,
      })),
    [data]
  );

  const unreadCount = data?.unreadCount ?? notifications.filter((n) => !n.isRead).length;

  const filteredNotifications = useMemo(
    () =>
      notifications.filter((notification) => {
        if (filter === "unread") return !notification.isRead;
        if (filter === "read") return notification.isRead;
        return true;
      }),
    [notifications, filter]
  );

  const markReadMutation = useMutation({
    mutationFn: (notificationId) => api.patch(`/notifications/${notificationId}/read`),
    onSuccess: () => {
      setActionError("");
      queryClient.invalidateQueries({ queryKey: ["student-notifications"] });
    },
    onError: (err) => {
      setActionError(extractErrorMessage(err, "Could not update notification."));
    },
  });

  const markAllMutation = useMutation({
    mutationFn: () => api.patch("/notifications/read-all"),
    onSuccess: () => {
      setActionError("");
      queryClient.invalidateQueries({ queryKey: ["student-notifications"] });
    },
    onError: (err) => {
      setActionError(extractErrorMessage(err, "Could not mark all notifications as read."));
    },
  });

  function resolveTargetLink(notification) {
    if (notification.type === "request_approved" && notification.relatedProjectId) {
      return `/student/projects/${notification.relatedProjectId}`;
    }
    if (notification.relatedRequestId) {
      return `/student/requests/${notification.relatedRequestId}`;
    }
    return "/student/requests";
  }

  return (
    <div className="admin-notifications-page">
      <StudentNavbar active="dashboard" />

      <main className="admin-notifications-main">
        <header className="admin-notifications-heading">
          <div>
            <p className="admin-notifications-eyebrow">STUDENT PORTAL</p>
            <h1>Notifications</h1>
            <p>
              Track updates on your project access requests and approvals.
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
              <p>Updates are generated when your requests are reviewed.</p>
            </div>

            <button
              type="button"
              className="admin-mark-all-button"
              onClick={() => markAllMutation.mutate()}
              disabled={unreadCount === 0 || markAllMutation.isPending}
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

          {(error || actionError) && (
            <p className="admin-notifications-error" role="alert">
              {actionError || extractErrorMessage(error, "Could not load notifications.")}
            </p>
          )}

          {isLoading ? (
            <div className="admin-notifications-empty">
              <p>Loading notifications...</p>
            </div>
          ) : filteredNotifications.length === 0 ? (
            <div className="admin-notifications-empty">
              <div>
                {notifications.length === 0 ? <Inbox size={27} /> : <Check size={27} />}
              </div>
              <h3>
                {notifications.length === 0
                  ? "No notifications yet"
                  : "No notifications in this filter"}
              </h3>
              <p>
                {notifications.length === 0
                  ? "Status updates for your access requests will appear here."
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
                  <div className={`admin-notification-icon ${notification.type}`}>
                    <ClipboardList size={19} />
                  </div>

                  <div className="admin-notification-content">
                    <div className="admin-notification-title-row">
                      <h3>{notification.title}</h3>

                      {!notification.isRead && (
                        <span className="admin-unread-indicator">Unread</span>
                      )}
                    </div>

                    <p>{notification.message}</p>

                    <div className="admin-notification-meta">
                      <span>{notification.type?.replace(/_/g, " ") || "System"}</span>
                      <span>
                        {notification.createdAt
                          ? new Date(notification.createdAt).toLocaleDateString("en-GB", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            })
                          : "—"}
                      </span>
                    </div>

                    <div className="admin-notification-actions">
                      <Link
                        to={resolveTargetLink(notification)}
                        className="admin-notification-view-link"
                        onClick={() => {
                          if (!notification.isRead) {
                            markReadMutation.mutate(notification.id);
                          }
                        }}
                      >
                        Open details
                        <ExternalLink size={14} />
                      </Link>

                      {!notification.isRead && (
                        <button
                          type="button"
                          onClick={() => markReadMutation.mutate(notification.id)}
                          disabled={markReadMutation.isPending}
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
      </main>
    </div>
  );
}

// ==========================================
// 3. EXPORTS
// ==========================================
export default StudentNotifications;
