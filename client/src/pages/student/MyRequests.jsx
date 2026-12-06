
import { useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";

import StudentNavbar from "../../components/layout/StudentNavbar";
import {
  studentRequests,
  requestStatistics,
} from "../../data/StudentWorkspaceData";

import "./StudentWorkspace.css";

const STORAGE_KEY = "studentSubmittedRequests";

function getSubmittedRequests() {
  try {
    return JSON.parse(
      localStorage.getItem(STORAGE_KEY) || "[]"
    );
  } catch {
    return [];
  }
}

function MyRequests() {
  const location = useLocation();

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Statuses");
  const [dateFilter, setDateFilter] = useState("All Dates");

  // Read frontend-submitted requests.
  const [submittedRequests] = useState(getSubmittedRequests);

  // Preserve existing mock requests and add submitted ones.
  const allRequests = useMemo(() => {
    return [
      ...submittedRequests,
      ...studentRequests,
    ];
  }, [submittedRequests]);

  // Update displayed statistics without changing the original mock data.
  const updatedStatistics = useMemo(() => {
    return requestStatistics.map((statistic) => {
      const additionalCount = submittedRequests.filter(
        (request) => request.status ===
          (statistic.label === "Total Requests"
            ? request.status
            : statistic.label)
      ).length;

      if (statistic.label === "Total Requests") {
        return {
          ...statistic,
          value: String(
            Number(statistic.value) + submittedRequests.length
          ).padStart(2, "0"),
        };
      }

      return {
        ...statistic,
        value: String(
          Number(statistic.value) + additionalCount
        ).padStart(2, "0"),
      };
    });
  }, [submittedRequests]);

  // Search and filter requests.
  const filteredRequests = useMemo(() => {
    return allRequests.filter((request) => {

      const matchesSearch = request.projectName
        .toLowerCase()
        .includes(searchTerm.trim().toLowerCase());

      const matchesStatus =
        statusFilter === "All Statuses" ||
        request.status === statusFilter;

      const matchesDate =
        dateFilter === "All Dates" ||
        (dateFilter === "November 2026" &&
          request.requestDate.includes("Nov 2026")) ||
        (dateFilter === "December 2026" &&
          request.requestDate.includes("Dec 2026"));

      return (
        matchesSearch &&
        matchesStatus &&
        matchesDate
      );
    });
  }, [allRequests, searchTerm, statusFilter, dateFilter]);

  return (
    <div className="student-workspace-page">

      <StudentNavbar active="requests" />

      <main className="student-workspace-main">

        <header className="workspace-heading">

          <h1>My Requests</h1>

          <p>
            Track the status of your project access requests.
          </p>

          {location.state?.requestSubmitted && (
            <p className="request-submission-success" role="status">
              Your project access request has been submitted successfully.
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
              <option value="November 2026">November 2026</option>
              <option value="December 2026">December 2026</option>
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

                    <td>{request.projectName}</td>

                    <td>{request.category}</td>

                    <td>{request.requestDate}</td>

                    <td>{request.lastUpdated}</td>

                    <td>
                      <span
                        className={`workspace-status ${request.status.toLowerCase()}`}
                      >
                        {request.status}
                      </span>
                    </td>

                    <td>
                      {request.status === "Approved" ? (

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
