
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";

import StudentNavbar from "../../components/layout/StudentNavbar";
import {
  studentRequests,
  requestStatistics,
} from "../../data/StudentWorkspaceData";

import "./StudentWorkspace.css";

function MyRequests() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Statuses");
  const [dateFilter, setDateFilter] = useState("All Dates");

  const filteredRequests = useMemo(() => {
    return studentRequests.filter((request) => {
      const matchesSearch = request.projectName
        .toLowerCase()
        .includes(searchTerm.trim().toLowerCase());

      const matchesStatus =
        statusFilter === "All Statuses" ||
        request.status === statusFilter;

      const matchesDate =
        dateFilter === "All Dates" ||
        (dateFilter === "November 2026" &&
          request.requestDate.includes("Nov 2026"));

      return matchesSearch && matchesStatus && matchesDate;
    });
  }, [searchTerm, statusFilter, dateFilter]);

  return (
    <div className="student-workspace-page">
      <StudentNavbar active="requests" />

      <main className="student-workspace-main">

        <header className="workspace-heading">
          <h1>My Requests</h1>
          <p>
            Track the status of your project access requests.
          </p>
        </header>

        <section className="request-statistics">
          {requestStatistics.map((statistic) => (
            <article
              className="request-statistic-card"
              key={statistic.label}
            >
              <p>{statistic.label}</p>
              <strong>{statistic.value}</strong>
            </article>
          ))}
        </section>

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
              <option>All Statuses</option>
              <option>Pending</option>
              <option>Approved</option>
              <option>Rejected</option>
            </select>

            <select
              value={dateFilter}
              onChange={(event) =>
                setDateFilter(event.target.value)
              }
              aria-label="Filter by request date"
            >
              <option>All Dates</option>
              <option>November 2026</option>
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
