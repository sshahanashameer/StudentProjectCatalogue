
import { useEffect, useMemo, useState } from "react";
import { Search, Eye } from "lucide-react";
import { Link } from "react-router-dom";
import AdminNavbar from "../../components/layout/AdminNavbar";
import api from "../../services/api";
import "./ReviewAccessRequests.css";

function ReviewAccessRequests() {
  const [requests, setRequests] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  useEffect(() => {
    let active = true;
    api
      .get("/requests", { params: { limit: 50 } })
      .then((res) => {
        if (active) {
          const list = (res.data?.data?.requests || []).map((r) => ({
            ...r,
            id: r._id,
            student: r.userId?.name || "Unknown student",
            email: r.userId?.email || "",
            projectName: r.projectId?.title || "Unnamed project",
            requestDate: r.createdAt
              ? new Date(r.createdAt).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })
              : "—",
          }));
          setRequests(list);
        }
      })
      .catch(() => {
        if (active) setRequests([]);
      });
    return () => {
      active = false;
    };
  }, []);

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
