
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  Mail,
  ClipboardList,
  Clock3,
  CheckCircle2,
  XCircle,
} from "lucide-react";

import AdminNavbar from "../../components/layout/AdminNavbar";
import api from "../../services/api";
import "./StudentDetails.css";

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

function getStatusClass(status) {
  switch ((status || "Pending").toLowerCase()) {
    case "approved":
      return "approved";
    case "rejected":
      return "rejected";
    default:
      return "pending";
  }
}

function StudentDetails() {
  const { studentId } = useParams();
  const queryClient = useQueryClient();
  const [statusMessage, setStatusMessage] = useState("");
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const { data: student = null, isLoading: loading } = useQuery({
    queryKey: ["admin-student", studentId],
    queryFn: async () => {
      const res = await api.get(`/admin/users/${encodeURIComponent(studentId)}`);
      const { user, requests = [] } = res.data?.data || {};
      if (!user) return null;
      return {
        ...user,
        id: user._id,
        source: "Registered",
        requests: requests.map((r) => ({
          ...r,
          id: r._id,
          projectName: r.projectId?.title || "Unnamed project",
          requestDate: r.createdAt,
          lastUpdated: r.updatedAt,
        })),
      };
    },
    enabled: Boolean(studentId),
  });

  async function handleToggleActive() {
    if (!student) return;
    setUpdatingStatus(true);
    setStatusMessage("");
    try {
      const res = await api.patch(`/admin/users/${student.id}/status`, {
        isActive: !student.isActive,
      });
      setStatusMessage(res.data?.message || "Account status updated.");
      queryClient.invalidateQueries({ queryKey: ["admin-student", studentId] });
      queryClient.invalidateQueries({ queryKey: ["admin-students"] });
    } catch (error) {
      setStatusMessage(
        error?.response?.data?.message || "Unable to update account status."
      );
    } finally {
      setUpdatingStatus(false);
    }
  }

  if (loading) {
    return (
      <div className="admin-student-details-page">
        <AdminNavbar active="students" />
        <main className="admin-student-details-main">
          <p>Loading student details...</p>
        </main>
      </div>
    );
  }

  if (!student) {
    return (
      <div className="admin-student-details-page">
        <AdminNavbar active="students" />

        <main className="admin-student-details-main">
          <Link
            to="/admin/students"
            className="admin-student-details-back"
          >
            <ArrowLeft size={17} />
            Back to Manage Students
          </Link>

          <div className="admin-student-details-not-found">
            <h1>Student not found</h1>
            <p>
              This student record may have been removed or is unavailable.
            </p>
            <Link to="/admin/students">Return to Student Directory</Link>
          </div>
        </main>
      </div>
    );
  }

  const requests = [...student.requests].sort((a, b) => {
    const dateA = new Date(a.requestDate || 0).getTime() || 0;
    const dateB = new Date(b.requestDate || 0).getTime() || 0;
    return dateB - dateA;
  });

  const pendingCount = requests.filter(
    (request) => (request.status || "Pending") === "Pending"
  ).length;

  const approvedCount = requests.filter(
    (request) => request.status === "Approved"
  ).length;

  const rejectedCount = requests.filter(
    (request) => request.status === "Rejected"
  ).length;

  return (
    <div className="admin-student-details-page">
      <AdminNavbar active="students" />

      <main className="admin-student-details-main">
        <Link
          to="/admin/students"
          className="admin-student-details-back"
        >
          <ArrowLeft size={17} />
          Back to Manage Students
        </Link>

        <section className="admin-student-details-heading">
          <div>
            <p>STUDENT DIRECTORY</p>
            <h1>Student <span>Details</span></h1>
            <p>
              Review student information and project access activity.
            </p>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
            <span
              className={`admin-student-detail-source ${
                student.isActive === false ? "request-only" : "registered"
              }`}
            >
              {student.isActive === false ? "Deactivated" : "Active"}
            </span>
            <button
              type="button"
              onClick={handleToggleActive}
              disabled={updatingStatus}
              style={{
                padding: "8px 14px",
                borderRadius: "8px",
                border: "1px solid #244B3D",
                background: student.isActive === false ? "#244B3D" : "#fff",
                color: student.isActive === false ? "#fff" : "#244B3D",
                fontSize: "13px",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              {updatingStatus
                ? "Updating..."
                : student.isActive === false
                ? "Activate Account"
                : "Deactivate Account"}
            </button>
          </div>
        </section>

        {statusMessage && (
          <p role="status" style={{ marginBottom: "14px", color: "#244B3D", fontSize: "13px" }}>
            {statusMessage}
          </p>
        )}

        <section className="admin-student-profile-card">
          <div className="admin-student-avatar">
            {(student.name || "S").charAt(0).toUpperCase()}
          </div>

          <div className="admin-student-profile-info">
            <h2>{student.name}</h2>

            <p>
              <Mail size={15} />
              {student.email || "Email address not available"}
            </p>

            <span>
              {student.source === "Registered"
                ? "Registered student account"
                : "Identified through project access requests"}
            </span>
          </div>
        </section>

        <section className="admin-student-detail-stats">
          <article>
            <div className="admin-student-detail-stat-icon">
              <ClipboardList size={19} />
            </div>
            <span>Total Requests</span>
            <strong>{requests.length}</strong>
          </article>

          <article>
            <div className="admin-student-detail-stat-icon pending">
              <Clock3 size={19} />
            </div>
            <span>Pending</span>
            <strong>{pendingCount}</strong>
          </article>

          <article>
            <div className="admin-student-detail-stat-icon approved">
              <CheckCircle2 size={19} />
            </div>
            <span>Approved</span>
            <strong>{approvedCount}</strong>
          </article>

          <article>
            <div className="admin-student-detail-stat-icon rejected">
              <XCircle size={19} />
            </div>
            <span>Rejected</span>
            <strong>{rejectedCount}</strong>
          </article>
        </section>

        <section className="admin-student-request-history">
          <div className="admin-student-history-heading">
            <div>
              <h2>Project Request History</h2>
              <p>
                All access requests associated with this student.
              </p>
            </div>

            <span>{requests.length} requests</span>
          </div>

          {requests.length > 0 ? (
            <div className="admin-student-history-table-wrap">
              <table className="admin-student-history-table">
                <thead>
                  <tr>
                    <th>PROJECT</th>
                    <th>REQUEST DATE</th>
                    <th>LAST UPDATED</th>
                    <th>STATUS</th>
                    <th>REQUEST</th>
                  </tr>
                </thead>

                <tbody>
                  {requests.map((request) => (
                    <tr key={request.id}>
                      <td>
                        <strong>
                          {request.projectName || "Unnamed project"}
                        </strong>
                      </td>

                      <td>{formatDate(request.requestDate)}</td>

                      <td>{formatDate(request.lastUpdated)}</td>

                      <td>
                        <span
                          className={`admin-student-request-status ${getStatusClass(
                            request.status
                          )}`}
                        >
                          {request.status || "Pending"}
                        </span>
                      </td>

                      <td>
                        <Link to={`/admin/requests/${encodeURIComponent(request.id)}`}>
                          View request
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="admin-student-history-empty">
              <ClipboardList size={30} />
              <h3>No project requests</h3>
              <p>
                This student does not have any recorded project access
                requests.
              </p>
            </div>
          )}
        </section>

        <div className="admin-student-details-footer">
          <Link to="/admin/students">
            <ArrowLeft size={16} />
            Back to Student Directory
          </Link>
        </div>
      </main>
    </div>
  );
}

export default StudentDetails;
