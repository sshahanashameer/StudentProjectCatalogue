
// ==========================================
// 1. IMPORTS
// ==========================================
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

import StudentNavbar from "../../components/layout/StudentNavbar";
import api, { extractErrorMessage } from "../../services/api";

import "./StudentWorkspace.css";

// ==========================================
// 2. MAIN COMPONENT
// ==========================================
function DownloadHistory() {
  const [searchTerm, setSearchTerm] = useState("");
  const [category, setCategory] = useState("All Categories");
  const [dateFilter, setDateFilter] = useState("All Dates");

  const {
    data: downloadRecords = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ["student-downloads"],
    queryFn: async () => {
      const res = await api.get("/downloads/mine", { params: { limit: 50 } });
      return (res.data?.data?.downloads || []).map((d) => ({
        id: d._id,
        projectId: d.projectId?.slug || d.projectId?._id,
        projectName: d.projectId?.title || "Unnamed project",
        fileName: d.fileName,
        fileType: d.fileType,
        date: d.downloadedAt
          ? new Date(d.downloadedAt).toLocaleDateString("en-GB", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })
          : "—",
        category: d.projectId?.category || "",
      }));
    },
  });

  // Generate categories and dates dynamically from records.
  const categories = [
    ...new Set(
      downloadRecords.map((item) => item.category).filter(Boolean)
    ),
  ];

  const dateOptions = [
    ...new Set(
      downloadRecords
        .map((item) => item.date)
        .filter((d) => d && d !== "—")
    ),
  ];

  // Apply search and filters.
  const filteredDownloads = useMemo(() => {
    return downloadRecords.filter((item) => {
      const query = searchTerm.trim().toLowerCase();

      const matchesSearch =
        item.projectName.toLowerCase().includes(query) ||
        item.fileName.toLowerCase().includes(query);

      const matchesCategory =
        category === "All Categories" ||
        item.category === category;

      const matchesDate =
        dateFilter === "All Dates" ||
        item.date.includes(dateFilter);

      return (
        matchesSearch &&
        matchesCategory &&
        matchesDate
      );
    });
  }, [searchTerm, category, dateFilter, downloadRecords]);

  return (
    <div className="student-workspace-page">

      <StudentNavbar active="projects" />

      <main className="student-workspace-main">

        <header className="workspace-heading">
          <h1>Download History</h1>
        </header>

        <section className="workspace-table-panel download-history-panel">

          <div className="workspace-filter-row download-filter-row">

            <input
              type="search"
              placeholder="Search project or file name..."
              value={searchTerm}
              onChange={(event) =>
                setSearchTerm(event.target.value)
              }
              aria-label="Search project or file name"
            />

            <select
              value={category}
              onChange={(event) =>
                setCategory(event.target.value)
              }
              aria-label="Filter by category"
            >
              <option value="All Categories">
                All Categories
              </option>

              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            <select
              value={dateFilter}
              onChange={(event) =>
                setDateFilter(event.target.value)
              }
              aria-label="Filter by download date"
            >
              <option value="All Dates">Download Date</option>
              {dateOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>

          </div>

          {error && (
            <p className="workspace-feedback" role="alert" style={{ marginBottom: "12px", color: "#9b2c2c" }}>
              {extractErrorMessage(error, "Unable to load download history.")}
            </p>
          )}
          {isLoading && (
            <p style={{ marginBottom: "12px" }}>Loading download history...</p>
          )}

          <div className="workspace-table-scroll">

            <table className="workspace-table download-table">

              <thead>
                <tr>
                  <th>PROJECT NAME</th>
                  <th>FILE NAME</th>
                  <th>FILE TYPE</th>
                  <th>DOWNLOAD DATE</th>
                  <th>ACTION</th>
                </tr>
              </thead>

              <tbody>

                {filteredDownloads.map((item) => (
                  <tr key={item.id}>

                    <td>{item.projectName}</td>

                    <td>{item.fileName}</td>

                    <td>{item.fileType}</td>

                    <td>{item.date}</td>

                    <td>
                      <Link
                        to={`/student/projects/${item.projectId}`}
                        className="workspace-text-link"
                      >
                        Open Project
                      </Link>
                    </td>

                  </tr>
                ))}

                {filteredDownloads.length === 0 && (
                  <tr>
                    <td colSpan="5" className="workspace-empty">
                      No download records found.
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

export default DownloadHistory;
