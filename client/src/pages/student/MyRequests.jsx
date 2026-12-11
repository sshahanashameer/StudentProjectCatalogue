
import { useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";

import StudentNavbar from "../../components/layout/StudentNavbar";
import {
  studentRequests,
  requestStatistics,
} from "../../data/StudentWorkspaceData";

import "./StudentWorkspace.css";

const SUBMITTED_STORAGE_KEY = "studentSubmittedRequests";
const DRAFT_STORAGE_KEY = "studentRequestDrafts";

function readStorage(key) {
  try {
    const data = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function getRequestDate(request) {
  return (
    request.requestDate ||
    request.lastUpdated ||
    request.updatedAt ||
    request.createdAt ||
    request.savedAt ||
    "—"
  );
}

function matchesDateFilter(request, dateFilter) {
  if (dateFilter === "All Dates") return true;

  const date = getRequestDate(request);

  if (date === "—") return false;

  if (dateFilter === "November 2026") {
    return date.includes("Nov 2026");
  }

  if (dateFilter === "December 2026") {
    return date.includes("Dec 2026");
  }

  return true;
}

function MyRequests() {
  const location = useLocation();

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Statuses");
  const [dateFilter, setDateFilter] = useState("All Dates");

  // Read saved requests and drafts from localStorage.
  const [submittedRequests] = useState(() =>
    readStorage(SUBMITTED_STORAGE_KEY)
  );

  const [drafts] = useState(() =>
    readStorage(DRAFT_STORAGE_KEY)
  );

  // Keep existing mock requests and add submitted requests.
  const allRequests = useMemo(() => {
    return [
      ...submittedRequests,
      ...studentRequests,
      ...drafts.map((draft) => ({
        ...draft,
        status: "Draft",
        requestDate: getRequestDate(draft),
        lastUpdated:
          draft.lastUpdated ||
          draft.updatedAt ||
          draft.savedAt ||
          getRequestDate(draft),
      })),
    ];
  }, [submittedRequests, drafts]);

  // Update existing statistics and include a separate Draft count.
  const updatedStatistics = useMemo(() => {
    const statistics = requestStatistics.map((statistic) => {
      if (statistic.label === "Total Requests") {
        return {
          ...statistic,
          value: String(
            Number(statistic.value) + submittedRequests.length
          ).padStart(2, "0"),
        };
      }

      const additionalCount = submittedRequests.filter(
        (request) => request.status === statistic.label
      ).length;

      return {
        ...statistic,
        value: String(
          Number(statistic.value) + additionalCount
        ).padStart(2, "0"),
      };
    });

    statistics.push({
      label: "Drafts",
      value: String(drafts.length).padStart(2, "0"),
    });

    return statistics;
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
              <option value="November 2026">
                November 2026
              </option>
              <option value="December 2026">
                December 2026
              </option>
            </select>
          </div>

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
                        request.projectId ? (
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
                        )
                      ) : request.status === "Approved" ? (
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

                {filteredRequests.length === 0 && (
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
