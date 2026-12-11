
import { useMemo, useState } from "react";
import { Search, Eye, FileText } from "lucide-react";
import { Link } from "react-router-dom";
import AdminNavbar from "../../components/layout/AdminNavbar";
import "./ReviewAccessRequests.css";

const STORAGE_KEY = "studentSubmittedRequests";

function getSubmittedRequests() {
  try {
    const requests = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(requests) ? requests : [];
  } catch {
    return [];
  }
}

function ReviewAccessRequests() {
  const [requests] = useState(getSubmittedRequests);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const counts = useMemo(() => ({
    total: requests.length,
    pending: requests.filter((r) => (r.status || "Pending") === "Pending").length,
    approved: requests.filter((r) => r.status === "Approved").length,
    rejected: requests.filter((r) => r.status === "Rejected").length,
  }), [requests]);

  const filteredRequests = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    return requests.filter((request) => {
      const matchesSearch =
        (request.student || "").toLowerCase().includes(query) ||
        (request.email || "").toLowerCase().includes(query) ||
        (request.projectName || "").toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "All" ||
        (request.status || "Pending") === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [requests, searchTerm, statusFilter]);

  return (
    <div className="admin-requests-page">
      <AdminNavbar active="requests" />

      <main className="admin-requests-main">
        <header className="admin-requests-heading">
          <h1>Review Requests</h1>
        </header>

        <section className="admin-requests-panel">
          <div className="admin-requests-toolbar">
            <label className="admin-request-search">
              <Search size={17} />
              <input
                type="search"
                placeholder="Search student or project..."
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
              />
            </label>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              aria-label="Filter requests by status"
            >
              <option value="All">All statuses ({counts.total})</option>
              <option value="Pending">Pending ({counts.pending})</option>
              <option value="Approved">Approved ({counts.approved})</option>
              <option value="Rejected">Rejected ({counts.rejected})</option>
            </select>
          </div>

          <div className="admin-requests-table-wrap">
            <table className="admin-requests-table">
              <thead>
                <tr>
                  <th>STUDENT NAME</th>
                  <th>EMAIL</th>
                  <th>PROJECT NAME</th>
                  <th>REQUEST DATE</th>
                  <th>STATUS</th>
                  <th>ACTION</th>
                </tr>
              </thead>

              <tbody>
                {filteredRequests.map((request) => (
                  <tr key={request.id}>
                    <td>{request.student || "Unknown student"}</td>
                    <td>{request.email || "—"}</td>
                    <td>{request.projectName || "Unnamed project"}</td>
                    <td>{request.requestDate || "—"}</td>
                    <td>
                      <span className={`admin-request-status ${(request.status || "Pending").toLowerCase()}`}>
                        {request.status || "Pending"}
                      </span>
                    </td>
                    <td>
                      <Link
                        className="admin-request-view"
                        to={`/admin/requests/${encodeURIComponent(request.id)}`}
                      >
                        <Eye size={15} />
                        View
                      </Link>
                    </td>
                  </tr>
                ))}

                {filteredRequests.length === 0 && (
                  <tr>
                    <td colSpan="6" className="admin-requests-empty">
                      {requests.length === 0
                        ? "No student access requests have been submitted yet."
                        : "No requests match your search or filter."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}

export default ReviewAccessRequests;
