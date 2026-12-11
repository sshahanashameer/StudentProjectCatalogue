
import { useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Mail,
  ClipboardList,
  Clock3,
  CheckCircle2,
  XCircle,
} from "lucide-react";

import AdminNavbar from "../../components/layout/AdminNavbar";
import "./StudentDetails.css";

const REQUESTS_KEY = "studentSubmittedRequests";
const STUDENTS_KEY = "registeredStudents";

function readStorage(key) {
  try {
    const data = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function buildStudents() {
  const registeredStudents = readStorage(STUDENTS_KEY);
  const requests = readStorage(REQUESTS_KEY);
  const studentMap = new Map();

  registeredStudents.forEach((student) => {
    const email = (student.email || "").trim().toLowerCase();
    const id = student.id || email || student.username;

    if (!id) return;

    studentMap.set(String(id), {
      ...student,
      id: String(id),
      name: student.name || student.fullName || "Unnamed student",
      email: student.email || "",
      source: "Registered",
      requests: [],
    });

    if (email) {
      studentMap.set(email, studentMap.get(String(id)));
    }
  });

  requests.forEach((request) => {
    const email = (request.email || "").trim().toLowerCase();
    const name = (request.student || "").trim();

    if (!email && !name) return;

    const key = email || name.toLowerCase();

    if (!studentMap.has(key)) {
      studentMap.set(key, {
        id: email || key,
        name: name || "Unknown student",
        email: request.email || "",
        source: "Request records",
        requests: [],
      });
    }

    const student = studentMap.get(key);

    if (!student.requests.some((item) => item.id === request.id)) {
      student.requests.push(request);
    }
  });

  return Array.from(new Set(studentMap.values()));
}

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

  const student = useMemo(() => {
    const decodedId = decodeURIComponent(studentId || "");

    return buildStudents().find(
      (item) =>
        item.id === decodedId ||
        item.email?.trim().toLowerCase() === decodedId.toLowerCase()
    );
  }, [studentId]);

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
              This student record may have been removed or is no longer
              available in browser storage.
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

          <span
            className={`admin-student-detail-source ${
              student.source === "Registered"
                ? "registered"
                : "request-only"
            }`}
          >
            {student.source}
          </span>
        </section>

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
                        <Link
                          to={`/admin/requests?requestId=${encodeURIComponent(
                            request.id
                          )}`}
                        >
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
