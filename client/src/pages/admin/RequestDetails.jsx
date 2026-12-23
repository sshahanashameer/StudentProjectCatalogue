import { useEffect, useState } from "react";
import {
  Link,
  useParams,
  useSearchParams,
  useNavigate,
} from "react-router-dom";

import AdminNavbar from "../../components/layout/AdminNavbar";
import api, { extractErrorMessage } from "../../services/api";

import "./RequestDetails.css";

function formatDate(value) {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function RequestDetails() {
  const { requestId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const id = requestId || searchParams.get("requestId");

  const [request, setRequest] = useState(null);
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [response, setResponse] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    api
      .get(`/requests/${id}`)
      .then((res) => {
        if (!active) return;
        const r = res.data?.data?.request;
        if (!r) {
          setRequest(null);
          return;
        }
        setRequest({
          ...r,
          id: r._id,
          student: r.userId?.name || "Not available",
          email: r.userId?.email || "",
          studentId: r.userId?.studentId || "",
          projectName: r.projectId?.title || "Unnamed project",
          requestDate: r.createdAt,
          lastUpdated: r.updatedAt,
          adminResponse: r.adminReason || "",
        });
        setProject(r.projectId || null);
        setResponse(r.adminReason || "");
      })
      .catch(() => {
        if (active) setRequest(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="admin-request-detail-page">
        <AdminNavbar active="requests" />
        <main className="admin-request-detail-main">
          <p>Loading request details...</p>
        </main>
      </div>
    );
  }

  if (!request) {
    return (
      <div className="admin-request-detail-page">
        <AdminNavbar active="requests" />

        <main className="admin-request-detail-main">
          <h1>Request not found</h1>
          <p>This access request could not be located.</p>

          <Link to="/admin/requests">
            Return to Review Requests
          </Link>
        </main>
      </div>
    );
  }

  async function reviewRequest(status) {
    setMessage("");
    try {
      await api.patch(`/requests/${id}/status`, {
        status,
        adminReason: response.trim(),
      });
      setMessage(`Request ${status.toLowerCase()} successfully.`);
      navigate("/admin/requests");
    } catch (error) {
      setMessage(extractErrorMessage(error, "Unable to update request status."));
    }
  }

  return (
    <div className="admin-request-detail-page">
      <AdminNavbar active="requests" />

      <main className="admin-request-detail-main">

        <header className="admin-request-detail-heading">
          <h1>Request Details</h1>

          <p>
            <Link to="/admin/requests">Requests</Link>
            {" / "}
            {request.projectName}
            {" / "}
            Request Details
          </p>
        </header>

        <div className="admin-request-detail-grid">

          {/* STUDENT INFORMATION */}

          <section className="admin-request-detail-card">
            <h2>Student Information</h2>

            <div className="admin-request-info-list">
              <div>
                <span>Student</span>
                <strong>{request.student || "Not available"}</strong>
              </div>

              <div>
                <span>Email</span>
                <strong>{request.email || "Not available"}</strong>
              </div>

              <div>
                <span>Request Date</span>
                <strong>{formatDate(request.requestDate)}</strong>
              </div>

              <div>
                <span>Project</span>
                <strong>{request.projectName || "Not available"}</strong>
              </div>
            </div>
          </section>

          {/* PROJECT INFORMATION */}

          <section className="admin-request-detail-card">
            <h2>Project Information</h2>

            <h3>{request.projectName}</h3>

            <span className="admin-request-category">
              {project?.category || request.category || "Uncategorised"}
            </span>

            <p>
              {project?.technologies?.join(" · ") ||
                request.technologies ||
                "Technologies not available"}
            </p>
          </section>

          {/* STUDENT REASON */}

          <section className="admin-request-detail-card admin-request-reason">
            <h2>Student's Reason</h2>

            <p>
              {request.reason || "No reason provided."}
            </p>

            {request.intendedUse && (
              <>
                <h3>Intended Use</h3>
                <p>{request.intendedUse}</p>
              </>
            )}

            {request.attachment && (
              <div className="admin-request-attachment">
                <strong>Supporting Evidence</strong>

                {request.attachment.url ? (
                  <a
                    href={request.attachment.url}
                    target="_blank"
                    rel="noreferrer"
                    style={{ textDecoration: "underline", color: "#244B3D" }}
                  >
                    {request.attachment.fileName ||
                      request.attachment.name ||
                      "View attached document"}
                  </a>
                ) : (
                  <span>
                    {request.attachment.fileName ||
                      request.attachment.name ||
                      "Attached document"}
                  </span>
                )}
              </div>
            )}
          </section>

          {/* REVIEW STATUS */}

          <section className="admin-request-detail-card admin-request-review">
            <h2>Review Status</h2>

            <span
              className={`admin-request-status ${
                (request.status || "Pending").toLowerCase()
              }`}
            >
              {request.status || "Pending"}
            </span>

            {request.status === "Pending" ? (
              <>
                <label htmlFor="admin-response">
                  Administrator Response
                </label>

                <textarea
                  id="admin-response"
                  value={response}
                  onChange={(event) =>
                    setResponse(event.target.value)
                  }
                />

                <div className="admin-request-review-actions">
                  <button
                    type="button"
                    className="admin-request-approve"
                    onClick={() => reviewRequest("Approved")}
                  >
                    Approve Request
                  </button>

                  <button
                    type="button"
                    className="admin-request-reject"
                    onClick={() => reviewRequest("Rejected")}
                  >
                    Reject Request
                  </button>
                </div>
              </>
            ) : (
              <>
                <h3>Administrator Response</h3>

                <p>
                  {request.adminResponse || "No response recorded."}
                </p>

                <p className="admin-request-review-date">
                  Reviewed: {formatDate(request.reviewedAt || request.reviewDate)}
                </p>
              </>
            )}

            {message && <p role="status">{message}</p>}
          </section>

        </div>
      </main>
    </div>
  );
}

export default RequestDetails;