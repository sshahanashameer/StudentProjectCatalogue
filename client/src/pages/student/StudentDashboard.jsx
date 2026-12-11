
import { Link } from "react-router-dom";
import StudentNavbar from "../../components/layout/StudentNavbar";
import "./StudentDashboard.css";

const statistics = [
  { label: "Accessible Projects", value: "06" },
  { label: "Pending Requests", value: "02" },
  { label: "Approved Requests", value: "04" },
  { label: "Rejected Requests", value: "01" },
];

const recentActivity = [
  {
    project: "Campus Connect",
    date: "28 Nov 2026",
    status: "Pending",
  },
  {
    project: "Smart Vision",
    date: "25 Nov 2026",
    status: "Approved",
  },
];

const recentProjects = [
  {
    title: "Campus Connect",
    slug: "campus-connect",
    category: "Web Development",
    description: "A campus collaboration platform.",
  },
  {
    title: "Smart Vision",
    slug: "smart-vision",
    category: "Artificial Intelligence",
    description: "Computer vision for smart monitoring.",
  },
  {
    title: "Autonomous Rover",
    slug: "autonomous-rover",
    category: "Robotics",
    description: "An autonomous mobile robotics project.",
  },
];

function StudentDashboard() {
  return (
    <div className="student-dashboard">

      <StudentNavbar active="dashboard" />

      <main className="dashboard-main">

        {/* Welcome section and notifications */}
        <section className="dashboard-welcome">

          <div className="dashboard-welcome-content">

            <h1>Welcome back, Shahana</h1>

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

                  {recentActivity.map((activity) => (

                    <tr key={activity.project}>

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
