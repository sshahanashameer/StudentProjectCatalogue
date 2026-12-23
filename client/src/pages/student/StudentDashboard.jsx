
// ==========================================
// 1. IMPORTS
// ==========================================
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import StudentNavbar from "../../components/layout/StudentNavbar";
import api, {
  extractErrorMessage,
  getStoredUser,
  normalizeProject,
} from "../../services/api";
import "./StudentDashboard.css";

// ==========================================
// 2. MAIN COMPONENT
// ==========================================
function StudentDashboard() {
  const user = getStoredUser();
  const firstName = (user?.name || "Student").split(" ")[0];

  const {
    data: dashboardData,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["student-dashboard"],
    queryFn: async () => {
      const res = await api.get("/users/me/dashboard");
      return res.data?.data || {};
    },
  });

  const stats = dashboardData?.statistics || {};
  const statistics = [
    {
      label: "Accessible Projects",
      value: String(stats.accessibleProjects || 0).padStart(2, "0"),
    },
    {
      label: "Pending Requests",
      value: String(stats.pendingRequests || 0).padStart(2, "0"),
    },
    {
      label: "Approved Requests",
      value: String(stats.approvedRequests || 0).padStart(2, "0"),
    },
    {
      label: "Rejected Requests",
      value: String(stats.rejectedRequests || 0).padStart(2, "0"),
    },
  ];

  const recentActivity = (dashboardData?.recentActivity || []).map((item) => ({
    id: item._id,
    project: item.projectId?.title || "Unnamed project",
    date: item.createdAt
      ? new Date(item.createdAt).toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
      : "—",
    status: item.status || "Pending",
  }));

  const recentProjects = (dashboardData?.recentProjects || [])
    .slice(0, 3)
    .map((p) => {
      const norm = normalizeProject(p);
      return {
        title: norm.title,
        slug: norm.slug || norm._id,
        category: norm.category,
        description: norm.publicDescription || norm.description,
      };
    });
  return (
    <div className="student-dashboard">

      <StudentNavbar active="dashboard" />

      <main className="dashboard-main">

        {/* Welcome section and notifications */}
        <section className="dashboard-welcome">

          <div className="dashboard-welcome-content">

            <h1>Welcome back, {firstName}</h1>

            <p>
              Explore projects, track your requests and
              access your approved resources.
            </p>

          </div>

          <Link
            to="/student/notifications"
            className="dashboard-notifications-link"
          >
            <span
              className="notification-indicator"
              aria-hidden="true"
            />

            View Notifications
          </Link>

        </section>


        {/* Statistics */}
        <section
          className="dashboard-statistics"
          aria-label="Project request statistics"
        >

          {statistics.map((statistic) => (

            <article
              className="statistic-card"
              key={statistic.label}
            >

              <p>{statistic.label}</p>

              <strong>{statistic.value}</strong>

            </article>

          ))}

        </section>


        {/* Full-width Recent Activity */}
        <section className="dashboard-activity-section">

          <article className="dashboard-panel activity-panel">

            <div className="panel-heading">

              <h2>Recent Activity</h2>

              <p>
                Your latest project access requests
              </p>

            </div>

            <div className="activity-table-wrap">

              <table className="activity-table">

                <thead>
                  <tr>
                    <th scope="col">Project</th>
                    <th scope="col">Request Date</th>
                    <th scope="col">Status</th>
                  </tr>
                </thead>

                <tbody>
                  {isLoading && (
                    <tr>
                      <td colSpan={3}>Loading recent activity...</td>
                    </tr>
                  )}
                  {!isLoading && error && (
                    <tr>
                      <td colSpan={3}>
                        {extractErrorMessage(error, "Unable to load recent activity.")}
                      </td>
                    </tr>
                  )}
                  {!isLoading && !error && recentActivity.length === 0 && (
                    <tr>
                      <td colSpan={3}>No recent activity yet.</td>
                    </tr>
                  )}
                  {recentActivity.map((activity) => (

                    <tr key={activity.id || `${activity.project}-${activity.date}`}>

                      <td>{activity.project}</td>

                      <td>{activity.date}</td>

                      <td>
                        <span
                          className={`status-badge ${activity.status.toLowerCase()}`}
                        >
                          {activity.status}
                        </span>
                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

            <Link
              to="/student/requests"
              className="activity-view-all"
            >
              View all requests →
            </Link>

          </article>

        </section>


        {/* Recently Added Projects */}
        <section className="recent-projects-section">

          <div className="section-heading-row">

            <div>
              <h2>Recently Added Projects</h2>

              <p>
                Discover the latest projects added to the catalogue.
              </p>
            </div>

            <Link
              to="/student/browse-projects"
              className="section-view-all"
            >
              Browse all projects →
            </Link>

          </div>

          <div className="recent-projects-grid">

            {recentProjects.map((project) => (

              <Link
                to={`/projects/${project.slug}`}
                state={{ source: "student" }}
                className="recent-project-card"
                key={project.slug}
                aria-label={`View details for ${project.title}`}
              >

                <div className="project-preview">
                  PROJECT PREVIEW
                </div>

                <h3>{project.title}</h3>

                <span className="project-category">
                  {project.category}
                </span>

                <p>{project.description}</p>

                <span className="project-card-link">
                  View Details →
                </span>

              </Link>

            ))}

          </div>

        </section>


      

      </main>

    </div>
  );
}

export default StudentDashboard;
