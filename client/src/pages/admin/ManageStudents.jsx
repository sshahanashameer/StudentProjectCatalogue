
import { useEffect, useMemo, useState } from "react";
import { Search, Users, Eye, X, ClipboardList } from "lucide-react";

import AdminNavbar from "../../components/layout/AdminNavbar";
import "./ManageStudents.css";
import { Link } from "react-router-dom";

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

  // Registered student profiles take priority when available.
  registeredStudents.forEach((student) => {
    const email = (student.email || "").trim().toLowerCase();
    const id = student.id || email || student.username;

    if (!id) return;

    studentMap.set(email || String(id), {
      ...student,
      id,
      name: student.name || student.fullName || "Unnamed student",
      email: student.email || "",
      source: "Registered",
      requests: [],
    });
  });

  // Request records provide student information until registration
  // is connected to the application.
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

    student.requests.push(request);
  });

  return Array.from(studentMap.values()).map((student) => ({
    ...student,
    requestCount: student.requests.length,
    pendingCount: student.requests.filter(
      (request) => (request.status || "Pending") === "Pending"
    ).length,
    approvedCount: student.requests.filter(
      (request) => request.status === "Approved"
    ).length,
    rejectedCount: student.requests.filter(
      (request) => request.status === "Rejected"
    ).length,
    lastActivity: student.requests.reduce(
      (latest, request) => {
        const date = request.lastUpdated || request.requestDate || "";
        return date > latest ? date : latest;
      },
      ""
    ),
  }));
}

function ManageStudents() {
  const [students, setStudents] = useState(buildStudents);
  const [searchTerm, setSearchTerm] = useState("");
  const [sourceFilter, setSourceFilter] = useState("All Students");
  const [selectedStudent, setSelectedStudent] = useState(null);

  useEffect(() => {
    function refreshStudents() {
      const updatedStudents = buildStudents();
      setStudents(updatedStudents);

      setSelectedStudent((current) => {
        if (!current) return null;

        return (
          updatedStudents.find(
            (student) => student.id === current.id
          ) || null
        );
      });
    }

    window.addEventListener("storage", refreshStudents);

    return () => {
      window.removeEventListener("storage", refreshStudents);
    };
  }, []);

  const filteredStudents = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    return students.filter((student) => {
      const matchesSearch = [
        student.name,
        student.email,
        student.username,
      ]
        .join(" ")
        .toLowerCase()
        .includes(query);

      const matchesSource =
        sourceFilter === "All Students" ||
        (sourceFilter === "Registered" &&
          student.source === "Registered") ||
        (sourceFilter === "Request Records" &&
          student.source === "Request records");

      return matchesSearch && matchesSource;
    });
  }, [students, searchTerm, sourceFilter]);

  const registeredCount = students.filter(
    (student) => student.source === "Registered"
  ).length;

  const requestOnlyCount = students.filter(
    (student) => student.source === "Request records"
  ).length;

  const studentsWithPendingRequests = students.filter(
    (student) => student.pendingCount > 0
  ).length;

  return (
    <div className="admin-students-page">
      <AdminNavbar active="students" />

      <main className="admin-students-main">
        <section className="admin-students-heading">
          <div>
            <p>USER MANAGEMENT</p>
            <h1>
              Manage <span>Students</span>
            </h1>
            <p>
              View student information and their project access activity.
            </p>
          </div>
        </section>

        <section className="admin-students-stats">
          <article>
            <div className="admin-students-stat-icon">
              <Users size={20} />
            </div>
            <span>Total Student Records</span>
            <strong>{students.length}</strong>
          </article>

          <article>
            <div className="admin-students-stat-icon">
              <Users size={20} />
            </div>
            <span>Registered Accounts</span>
            <strong>{registeredCount}</strong>
          </article>

          <article>
            <div className="admin-students-stat-icon">
              <ClipboardList size={20} />
            </div>
            <span>With Pending Requests</span>
            <strong>{studentsWithPendingRequests}</strong>
          </article>
        </section>

        <section className="admin-students-panel">
          <div className="admin-students-toolbar">
            <div>
              <h2>Student Directory</h2>
              <p>
                {filteredStudents.length} of {students.length} student records
              </p>
            </div>

            <div className="admin-students-filters">
              <label className="admin-students-search">
                <Search size={17} />
                <input
                  type="search"
                  placeholder="Search name or email..."
                  value={searchTerm}
                  onChange={(event) =>
                    setSearchTerm(event.target.value)
                  }
                />
              </label>

              <select
                value={sourceFilter}
                onChange={(event) =>
                  setSourceFilter(event.target.value)
                }
                aria-label="Filter student records"
              >
                <option>All Students</option>
                <option>Registered</option>
                <option>Request Records</option>
              </select>
            </div>
          </div>

          {filteredStudents.length > 0 ? (
            <div className="admin-students-table-wrap">
              <table className="admin-students-table">
                <thead>
                  <tr>
                    <th>STUDENT</th>
                    <th>EMAIL</th>
                    <th>RECORD SOURCE</th>
                    <th>PROJECT REQUESTS</th>
                    <th>PENDING</th>
                    <th>ACTION</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredStudents.map((student) => (
                    <tr key={student.id}>
                      <td>
                        <strong>{student.name}</strong>
                      </td>

                      <td>{student.email || "—"}</td>

                      <td>
                        <span
                          className={`admin-student-source ${
                            student.source === "Registered"
                              ? "registered"
                              : "request-only"
                          }`}
                        >
                          {student.source === "Registered"
                            ? "Registered"
                            : "Request records"}
                        </span>
                      </td>

                      <td>{student.requestCount}</td>

                      <td>{student.pendingCount}</td>

                      <td>
                        <button
                          type="button"
                          className="admin-student-view-button"
                          onClick={() => setSelectedStudent(student)}
                        >
                          <Eye size={15} />
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="admin-students-empty">
              <Users size={32} />
              <h3>No student records found</h3>
              <p>
                {students.length === 0
                  ? "Student records will appear when registration is connected or students submit project access requests."
                  : "Try changing your search term or filter."}
              </p>
            </div>
          )}
        </section>

        <p className="admin-students-note">
          Request Records are students identified through submitted project
          access requests. They are not verified registered accounts.
        </p>

        {selectedStudent && (
          <div
            className="admin-student-modal-backdrop"
            onClick={() => setSelectedStudent(null)}
          >
            <section
              className="admin-student-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="admin-student-modal-title"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="admin-student-modal-heading">
                <div>
                  <p>STUDENT INFORMATION</p>
                  <h2 id="admin-student-modal-title">
                    {selectedStudent.name}
                  </h2>
                </div>

                <button
                  type="button"
                  aria-label="Close student details"
                  onClick={() => setSelectedStudent(null)}
                >
                  <X size={20} />
                </button>
              </div>

              <div className="admin-student-modal-content">
                <div>
                  <span>Email Address</span>
                  <strong>{selectedStudent.email || "Not available"}</strong>
                </div>

                <div>
                  <span>Record Source</span>
                  <strong>{selectedStudent.source}</strong>
                </div>

                <div>
                  <span>Total Project Requests</span>
                  <strong>{selectedStudent.requestCount}</strong>
                </div>

                <div>
                  <span>Pending Requests</span>
                  <strong>{selectedStudent.pendingCount}</strong>
                </div>

                <div>
                  <span>Approved Requests</span>
                  <strong>{selectedStudent.approvedCount}</strong>
                </div>

                <div>
                  <span>Rejected Requests</span>
                  <strong>{selectedStudent.rejectedCount}</strong>
                </div>

                <div>
                  <span>Project Request History</span>

                  {selectedStudent.requests.length > 0 ? (
                    <ul>
                      {selectedStudent.requests.map((request) => (
                        <li key={request.id}>
                          <strong>
                            {request.projectName || "Unnamed project"}
                          </strong>
                          <span>
                            {request.status || "Pending"}
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p>No project requests recorded.</p>
                  )}
                </div>
              </div>

              <div className="admin-student-modal-footer">
                <button
                  type="button"
                  onClick={() => setSelectedStudent(null)}
                >
                  Close
                </button>
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}

export default ManageStudents;
