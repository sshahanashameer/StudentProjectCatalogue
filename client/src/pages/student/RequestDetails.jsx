
// ==========================================
// 1. IMPORTS
// ==========================================
import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

import StudentNavbar from "../../components/layout/StudentNavbar";
import api, { getStoredUser, normalizeProject } from "../../services/api";

import "./StudentWorkspace.css";

// ==========================================
// 2. MAIN COMPONENT
// ==========================================
function RequestDetails() {
  const { requestId } = useParams();
  const currentUser = getStoredUser();

  const { data, isLoading: loading } = useQuery({
    queryKey: ["student-request", requestId],
    queryFn: async () => {
      const res = await api.get(`/requests/${requestId}`);
      const r = res.data?.data?.request;
      if (!r) return null;
      const proj = normalizeProject(r.projectId);
      return {
        project: proj,
        request: {
          ...r,
          id: r._id,
          student: r.userId?.name || currentUser?.name || "Student",
          email: r.userId?.email || currentUser?.email || "—",
          projectId: proj?.slug || proj?._id,
          projectName: proj?.title || "Unnamed project",
          category: proj?.category || "",
          requestDate: r.createdAt
            ? new Date(r.createdAt).toLocaleDateString("en-GB", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })
            : "—",
          lastUpdated: r.updatedAt
            ? new Date(r.updatedAt).toLocaleDateString("en-GB", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })
            : "—",
        },
      };
    },
    enabled: Boolean(requestId),
  });

  const request = data?.request || null;
  const project = data?.project || null;

  if (loading) {
    return (
      <div className="student-workspace-page">
        <StudentNavbar active="requests" />
        <main className="student-workspace-main">
          <p>Loading request details...</p>
        </main>
      </div>
    );
  }

  if (!request || !project) {
    return (
      <div className="student-workspace-page">
        <StudentNavbar active="requests" />

        <main className="student-workspace-main">
          <h1 className="workspace-heading-title">
            Request Not Found
          </h1>

          <Link
            to="/student/requests"
            className="workspace-text-link"
          >
            Back to My Requests
          </Link>
        </main>
      </div>
    );
  }

  const status = request.status;

  return (
    <div className="student-workspace-page">
      <StudentNavbar active="requests" />

      <main className="student-workspace-main">

        <header className="workspace-heading">
          <h1>Request Details</h1>

          <p className="workspace-breadcrumb">
            <Link to="/student/requests">Requests</Link>
            <span>/</span>
            <span>{request.projectName}</span>
            <span>/</span>
            <span>Request Details</span>
          </p>
        </header>

        <div className="request-details-grid">

          <section className="workspace-detail-card">

            <h2>Request Information</h2>

            <dl className="request-information-list">

              <div>
                <dt>Student</dt>
                <dd>{request.student}</dd>
              </div>

              <div>
                <dt>Email</dt>
                <dd>{request.email}</dd>
              </div>

              <div>
                <dt>Request Date</dt>
                <dd>{request.requestDate}</dd>
              </div>

              <div>
                <dt>Project</dt>
                <dd>{request.projectName}</dd>
              </div>

            </dl>

          </section>

          <section className="workspace-detail-card">

            <h2>Project Information</h2>

            <h3 className="request-project-title">
              {project.title}
            </h3>

            <span className="workspace-category">
              {project.category}
            </span>

            <p className="request-project-technologies">
              {project.technologies.join(" · ")}
            </p>

          </section>

          <section className="workspace-detail-card request-reason-card">

            <h2>Student's Reason</h2>

            <p>{request.reason}</p>

          </section>

          <section className="workspace-detail-card review-status-card">

            <h2>Review Status</h2>

            <span className={`workspace-status ${status.toLowerCase()}`}>
              {status}
            </span>

            <h3>Timeline</h3>

            <ol className="request-timeline">

              <li className="completed">
                <span className="timeline-dot" />
                <span>Request Submitted</span>
              </li>

              <li className={
                status === "Pending" ? "current" : "completed"
              }>
                <span className="timeline-dot" />
                <span>Under Administrator Review</span>
              </li>

              <li className={
                status === "Approved" || status === "Rejected"
                  ? "completed"
                  : ""
              }>
                <span className="timeline-dot" />
                <span>Accepted / Rejected</span>
              </li>

            </ol>

          </section>

        </div>

      </main>
    </div>
  );
}

export default RequestDetails;
