
import { useMemo } from "react";
import { Link } from "react-router-dom";
import {
  FolderKanban,
  Users,
  ClipboardList,
  CheckCircle2,
  Clock3,
  ArrowUpRight,
  Plus,
  Bell,
  Settings,
} from "lucide-react";

import AdminNavbar from "../../components/layout/AdminNavbar";
import seedProjects from "../../data/Projects";
import "./AdminDashboard.css";

const readArray = (key) => {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
};

const getProjects = () => {
  const saved = readArray("adminManagedProjects");

  return saved.length
    ? saved
    : seedProjects.map((project) => ({
        ...project,
        published: project.published !== false,
      }));
};

function formatDate(value) {
  if (!value) return "Date unavailable";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function AdminDashboard() {
  const projects = useMemo(() => getProjects(), []);

  const requests = useMemo(
    () => readArray("studentSubmittedRequests"),
    []
  );

  const students = useMemo(
    () => readArray("registeredStudents"),
    []
  );

  const publishedCount = projects.filter(
    (project) => project.published !== false
  ).length;

  const pendingRequests = requests.filter(
    (request) =>
      String(request.status || "Pending").toLowerCase() === "pending"
  );

  const recentRequests = [...requests]
    .sort((a, b) => {
      const dateA = new Date(
        a.lastUpdated || a.createdAt || a.submittedAt || 0
      );
      const dateB = new Date(
        b.lastUpdated || b.createdAt || b.submittedAt || 0
      );
      return dateB - dateA;
    })
    .slice(0, 5);

  const stats = [
    {
      label: "Total Projects",
      value: projects.length,
      detail: "Projects in catalogue",
      icon: FolderKanban,
    },
    {
      label: "Published Projects",
      value: publishedCount,
      detail: "Visible in the catalogue",
      icon: CheckCircle2,
    },
    {
      label: "Pending Requests",
      value: pendingRequests.length,
      detail: "Awaiting review",
      icon: ClipboardList,
    },
    {
      label: "Registered Students",
      value: students.length,
      detail: "Available student records",
      icon: Users,
    },
  ];

  const quickLinks = [
    {
      title: "Manage Projects",
      description: "View and organise catalogue projects",
      path: "/admin/projects",
      icon: FolderKanban,
    },
    {
      title: "Review Requests",
      description: `${pendingRequests.length} pending requests`,
      path: "/admin/requests",
      icon: ClipboardList,
    },
    {
      title: "Manage Students",
      description: "View available student records",
      path: "/admin/students",
      icon: Users,
    },
    {
      title: "Notifications",
      description: "View administrative updates",
      path: "/admin/notifications",
      icon: Bell,
    },
    {
      title: "Settings",
      description: "Administration preferences",
      path: "/admin/settings",
      icon: Settings,
    },
  ];

  return (
    <div className="admin-dashboard">
      <AdminNavbar active="dashboard" />

      <main className="admin-dashboard-layout">

        {/* LEFT GREEN SIDEBAR */}

        <aside className="admin-dashboard-sidebar">

          <div className="admin-dashboard-sidebar-top">
            <span className="admin-dashboard-sidebar-label">
              ADMIN WORKSPACE
            </span>

            <h2>Manage your catalogue.</h2>

            <p>
              Monitor projects, review student access requests and keep
              the catalogue organised.
            </p>
          </div>

          <div className="admin-dashboard-sidebar-divider" />

          {/* QUICK ACCESS MOVED INTO THE SIDEBAR */}

          <section className="admin-dashboard-sidebar-quick">
            <span className="admin-dashboard-sidebar-label">
              QUICK ACCESS
            </span>

            <nav className="admin-dashboard-sidebar-links">
              {quickLinks.map((item) => {
                const Icon = item.icon;

                return (
                  <Link
                    key={item.title}
                    to={item.path}
                    className="admin-dashboard-sidebar-link"
                  >
                    <span className="admin-dashboard-sidebar-link-icon">
                      <Icon size={17} />
                    </span>

                    <span className="admin-dashboard-sidebar-link-text">
                      <strong>{item.title}</strong>
                      <small>{item.description}</small>
                    </span>

                    <ArrowUpRight
                      size={15}
                      className="admin-dashboard-sidebar-link-arrow"
                    />
                  </Link>
                );
              })}
            </nav>
          </section>

          

        </aside>

        {/* MAIN DASHBOARD CONTENT */}

        <div className="admin-dashboard-content">

          <header className="admin-dashboard-heading">
            <div>
              <p className="admin-dashboard-eyebrow">OVERVIEW</p>

              <h1>Dashboard</h1>

              <p>
                Welcome to the administration workspace. Here is the
                current catalogue overview.
              </p>
            </div>

            <Link
              to="/admin/projects/add"
              className="admin-dashboard-primary-button"
            >
              <Plus size={17} />
              Add Project
            </Link>
          </header>

          {/* FOUR STATISTIC CARDS REMAIN */}

          <section className="admin-dashboard-stats">
            {stats.map((item) => {
              const Icon = item.icon;

              return (
                <article
                  className="admin-dashboard-stat-card"
                  key={item.label}
                >
                  <div className="admin-dashboard-stat-top">
                    <span>{item.label}</span>
                    <Icon size={19} />
                  </div>

                  <strong>{item.value}</strong>

                  <p>{item.detail}</p>
                </article>
              );
            })}
          </section>

          {/* RECENT REQUESTS NOW USES THE FULL CONTENT WIDTH */}

          <section className="admin-dashboard-main-grid">
            <article className="admin-dashboard-panel admin-dashboard-activity">

              <div className="admin-dashboard-panel-heading">
                <div>
                  <h2>Recent Requests</h2>
                  <p>Latest student project-access submissions</p>
                </div>

                <Link
                  to="/admin/requests"
                  className="admin-dashboard-view-link"
                >
                  View all <ArrowUpRight size={15} />
                </Link>
              </div>

              {recentRequests.length ? (
                <div className="admin-dashboard-request-list">
                  {recentRequests.map((request, index) => {
                    const status = String(
                      request.status || "Pending"
                    ).toLowerCase();

                    return (
                      <div
                        className="admin-dashboard-request-row"
                        key={request.id || request.requestId || index}
                      >
                        <div className="admin-dashboard-request-icon">
                          <ClipboardList size={17} />
                        </div>

                        <div className="admin-dashboard-request-info">
                          <strong>
                            {request.studentName ||
                              request.name ||
                              request.studentEmail ||
                              "Student request"}
                          </strong>

                          <span>
                            {request.projectTitle ||
                              request.projectName ||
                              request.project?.title ||
                              "Project access request"}
                          </span>
                        </div>

                        <div className="admin-dashboard-request-meta">
                          <span
                            className={`admin-dashboard-status ${status}`}
                          >
                            {request.status || "Pending"}
                          </span>

                          <small>
                            {formatDate(
                              request.lastUpdated ||
                                request.createdAt ||
                                request.submittedAt
                            )}
                          </small>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="admin-dashboard-empty">
                  <ClipboardList size={25} />
                  <strong>No requests available</strong>
                  <p>Student access requests will appear here.</p>
                </div>
              )}

            </article>
          </section>

          <div className="admin-dashboard-storage-note">
            <Clock3 size={15} />

            <span>
              Dashboard information is read from the records currently
              stored in this browser. Backend integration is not yet
              connected.
            </span>
          </div>

        </div>
      </main>
    </div>
  );
}

export default AdminDashboard;
