
// ==========================================
// 1. IMPORTS
// ==========================================
import { useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import StudentNavbar from "../../components/layout/StudentNavbar";
import api, { extractErrorMessage } from "../../services/api";

import "./StudentWorkspace.css";

// ==========================================
// 2. HELPERS
// ==========================================
function getRequestDate(request) {
  const raw =
    request.requestDate ||
    request.lastUpdated ||
    request.updatedAt ||
    request.createdAt ||
    request.savedAt;

  if (!raw) return "—";
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return String(raw);
  return parsed.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getMonthYearLabel(request) {
  const raw = request.updatedAt || request.createdAt || request.savedAt;
  if (!raw) return null;
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toLocaleDateString("en-GB", {
    month: "long",
    year: "numeric",
  });
}

function matchesDateFilter(request, dateFilter) {
  if (dateFilter === "All Dates") return true;
  return getMonthYearLabel(request) === dateFilter;
}

// ==========================================
// 3. MAIN COMPONENT
// ==========================================
function MyRequests() {
  const location = useLocation();
  const queryClient = useQueryClient();

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Statuses");
  const [dateFilter, setDateFilter] = useState("All Dates");
  const [actionMessage, setActionMessage] = useState("");

  const { data, isLoading, error } = useQuery({
    queryKey: ["student-requests-and-drafts"],
    queryFn: async () => {
      const [reqRes, draftRes] = await Promise.all([
        api.get("/requests/mine", { params: { limit: 50 } }),
        api.get("/requests/drafts"),
      ]);
      const submittedRequests = (reqRes.data?.data?.requests || []).map((r) => ({
        ...r,
        id: r._id,
        projectId: r.projectId?.slug || r.projectId?._id,
        projectName: r.projectId?.title || "Unnamed project",
        category: r.projectId?.category || "",
        requestDate: getRequestDate(r),
        lastUpdated: getRequestDate({ requestDate: r.updatedAt || r.createdAt }),
      }));
      const drafts = (draftRes.data?.data?.drafts || []).map((d) => ({
        ...d,
        id: d._id,
        projectId: d.projectId?.slug || d.projectId?._id,
        projectName: d.projectId?.title || "Unnamed project",
        category: d.projectId?.category || "",
        status: "Draft",
        requestDate: getRequestDate(d),
        lastUpdated: getRequestDate({ requestDate: d.updatedAt || d.createdAt }),
      }));
      return { submittedRequests, drafts };
    },
  });

  const submittedRequests = useMemo(
    () => data?.submittedRequests || [],
    [data]
  );
  const drafts = useMemo(() => data?.drafts || [], [data]);

  async function handleDeleteDraft(draftId) {
    try {
      await api.delete(`/requests/drafts/${draftId}`);
      setActionMessage("Draft deleted successfully.");
      queryClient.invalidateQueries({ queryKey: ["student-requests-and-drafts"] });
    } catch (err) {
      setActionMessage(extractErrorMessage(err, "Unable to delete draft."));
    }
  }

  const allRequests = useMemo(() => {
    return [...submittedRequests, ...drafts];
  }, [submittedRequests, drafts]);

  const dateOptions = useMemo(() => {
    return [
      ...new Set(
        allRequests.map((item) => getMonthYearLabel(item)).filter(Boolean)
      ),
    ];
  }, [allRequests]);

  const updatedStatistics = useMemo(() => {
    const countByStatus = (status) =>
      submittedRequests.filter((r) => r.status === status).length;

    return [
      {
        label: "Total Requests",
        value: String(submittedRequests.length).padStart(2, "0"),
      },
      {
        label: "Pending",
        value: String(countByStatus("Pending")).padStart(2, "0"),
      },
      {
        label: "Approved",
        value: String(
          countByStatus("Approved") + countByStatus("Delivered")
        ).padStart(2, "0"),
      },
      {
        label: "Rejected",
        value: String(countByStatus("Rejected")).padStart(2, "0"),
      },
      {
        label: "Drafts",
        value: String(drafts.length).padStart(2, "0"),
      },
    ];
  }, [submittedRequests, drafts]);

  // Search and filter requests.
  const filteredRequests = useMemo(() => {
    return allRequests.filter((request) => {
      const projectName = request.projectName || "";

      const matchesSearch = projectName
        .toLowerCase()
        .includes(searchTerm.trim().toLowerCase());

      const matchesStatus =
        statusFilter === "All Statuses" ||
        request.status === statusFilter;

      const matchesDate = matchesDateFilter(
        request,
        dateFilter
      );

      return matchesSearch && matchesStatus && matchesDate;
    });
  }, [allRequests, searchTerm, statusFilter, dateFilter]);

  return (
    <div className="student-workspace-page">
      <StudentNavbar active="requests" />

      <main className="student-workspace-main">
        <header className="workspace-heading">
          <h1>My Requests</h1>

          <p>
            Track the status of your project access requests
            and manage your saved drafts.
          </p>

          {location.state?.requestSubmitted && (
            <p
              className="request-submission-success"
              role="status"
            >
              Your project access request has been submitted
              successfully.
            </p>
          )}

          {location.state?.draftSaved && (
            <p
              className="request-submission-success"
              role="status"
            >
              Your request has been saved as a draft.
            </p>
          )}
        </header>

        {/* REQUEST STATISTICS */}

        <section className="request-statistics">
          {updatedStatistics.map((statistic) => (
            <article
              className="request-statistic-card"
              key={statistic.label}
            >
              <p>{statistic.label}</p>
              <strong>{statistic.value}</strong>
            </article>
          ))}
        </section>

        {/* REQUEST TABLE */}

        <section className="workspace-table-panel">
          <div className="workspace-filter-row">
            <input
              type="search"
              placeholder="Search by project name..."
              value={searchTerm}
              onChange={(event) =>
                setSearchTerm(event.target.value)
              }
              aria-label="Search by project name"
            />

            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value)
              }
              aria-label="Filter by request status"
            >
              <option value="All Statuses">All Statuses</option>
              <option value="Draft">Draft</option>
              <option value="Pending">Pending</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
            </select>

            <select
              value={dateFilter}
              onChange={(event) =>
                setDateFilter(event.target.value)
              }
              aria-label="Filter by request date"
            >
              <option value="All Dates">All Dates</option>
              {dateOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          {actionMessage && (
            <p className="workspace-feedback" role="status" style={{ marginBottom: "12px" }}>
              {actionMessage}
            </p>
          )}

          {error && (
            <p className="workspace-feedback" role="alert" style={{ marginBottom: "12px", color: "#9b2c2c" }}>
              {extractErrorMessage(error, "Unable to load requests.")}
            </p>
          )}

          <div className="workspace-table-scroll">
            <table className="workspace-table requests-table">
              <thead>
                <tr>
                  <th>PROJECT NAME</th>
                  <th>CATEGORY</th>
                  <th>REQUEST DATE</th>
                  <th>LAST UPDATED</th>
                  <th>STATUS</th>
                  <th>ACTION</th>
                </tr>
              </thead>

              <tbody>
                {filteredRequests.map((request) => (
                  <tr key={request.id}>
                    <td>{request.projectName || "Untitled Project"}</td>

                    <td>{request.category || "—"}</td>

                    <td>{getRequestDate(request)}</td>

                    <td>
                      {request.lastUpdated ||
                        request.updatedAt ||
                        request.savedAt ||
                        "—"}
                    </td>

                    <td>
                      <span
                        className={`workspace-status ${
                          (request.status || "").toLowerCase()
                        }`}
                      >
                        {request.status}
                      </span>
                    </td>

                    <td>
                      {request.status === "Draft" ? (
                        <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
                          {request.projectId ? (
                            <Link
                              to={`/student/request-access/${request.projectId}`}
                              state={{
                                draftId: request.id,
                              }}
                              className="workspace-text-link"
                            >
                              Edit Draft
                            </Link>
                          ) : (
                            <span>Unavailable</span>
                          )}
                          <button
                            type="button"
                            className="workspace-text-link"
                            style={{ background: "none", border: "none", padding: 0, cursor: "pointer", color: "#9b2c2c" }}
                            onClick={() => handleDeleteDraft(request.id)}
                          >
                            Delete
                          </button>
                        </div>
                      ) : request.status === "Approved" || request.status === "Delivered" ? (
                        <Link
                          to={`/student/projects/${request.projectId}`}
                          className="workspace-text-link"
                        >
                          Open Project
                        </Link>
                      ) : (
                        <Link
                          to={`/student/requests/${request.id}`}
                          className="workspace-text-link"
                        >
                          View Details
                        </Link>
                      )}
                    </td>
                  </tr>
                ))}

                {isLoading && (
                  <tr>
                    <td colSpan="6" className="workspace-empty">
                      Loading requests...
                    </td>
                  </tr>
                )}

                {!isLoading && filteredRequests.length === 0 && (
                  <tr>
                    <td colSpan="6" className="workspace-empty">
                      No requests match your filters.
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

export default MyRequests;
