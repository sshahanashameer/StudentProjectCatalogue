
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import StudentNavbar from "../../components/layout/StudentNavbar";
import projects from "../../data/Projects";

import "./RequestAccess.css";

const STORAGE_KEY = "studentSubmittedRequests";

function RequestAccess() {
  const { projectId } = useParams();
  const navigate = useNavigate();

  const [reason, setReason] = useState("");
  const [intendedUse, setIntendedUse] = useState("");
  const [error, setError] = useState("");

  const project = projects.find(
    (item) => item.id === projectId
  );

  if (!project) {
    return (
      <div className="student-workspace-page">
        <StudentNavbar active="browse" />

        <main className="student-workspace-main">
          <h1 className="workspace-heading-title">
            Project Not Found
          </h1>

          <Link
            to="/student/browse-projects"
            className="workspace-text-link"
          >
            Back to Browse Projects
          </Link>
        </main>
      </div>
    );
  }

  function handleSubmit(event) {
    event.preventDefault();
    setError("");

    let existingRequests = [];

    try {
      existingRequests = JSON.parse(
        localStorage.getItem(STORAGE_KEY) || "[]"
      );
    } catch {
      existingRequests = [];
    }

    const alreadyRequested = existingRequests.some(
      (request) =>
        request.projectId === projectId &&
        request.status === "Pending"
    );

    if (alreadyRequested) {
      setError(
        "You already have a pending access request for this project."
      );
      return;
    }

    const today = new Date().toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

    const newRequest = {
      id: `request-${Date.now()}`,
      projectId: project.id,
      projectName: project.title,
      category: project.category,
      requestDate: today,
      lastUpdated: today,
      status: "Pending",
      student: "Arjun Nair",
      email: "arjun@example.com",
      reason: reason.trim(),
      intendedUse: intendedUse.trim(),
    };

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([newRequest, ...existingRequests])
    );

    navigate("/student/requests", {
      state: { requestSubmitted: true },
    });
  }

  return (
    <div className="student-workspace-page">

      <StudentNavbar active="browse" />

      <main className="student-workspace-main request-access-main">

        <header className="workspace-heading">

          <h1>Request Project Access</h1>

          <p className="workspace-breadcrumb">
            <Link to="/student/browse-projects">
              Browse Projects
            </Link>

            <span>/</span>

            <Link
              to={`/projects/${project.id}`}
              state={{ source: "student" }}
            >
              {project.title}
            </Link>

            <span>/</span>

            <span>Request Access</span>
          </p>

        </header>

        <section className="request-access-card">

          <div className="request-access-project">

            <h2>{project.title}</h2>

            <span className="workspace-category">
              {project.category}
            </span>

          </div>

          <form
            className="request-access-form"
            onSubmit={handleSubmit}
          >

            <div className="request-access-field">

              <label htmlFor="request-reason">
                Reason for Requesting Access
              </label>

              <textarea
                id="request-reason"
                placeholder="Explain why you would like access to this project..."
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                required
                minLength={10}
                maxLength={1000}
              />

            </div>

            <div className="request-access-field">

              <label htmlFor="request-intended-use">
                Intended Use
              </label>

              <textarea
                id="request-intended-use"
                placeholder="Describe how you intend to use or learn from this project..."
                value={intendedUse}
                onChange={(event) =>
                  setIntendedUse(event.target.value)
                }
                required
                minLength={10}
                maxLength={1000}
              />

            </div>

            {error && (
              <p className="request-access-error" role="alert">
                {error}
              </p>
            )}

            <p className="request-access-note">
              Your request will be reviewed by an administrator.
            </p>

            <div className="request-access-actions">

              <button
                type="submit"
                className="workspace-primary-button"
              >
                Submit Request
              </button>

              <button
                type="button"
                className="workspace-outline-button"
                onClick={() =>
                  navigate(`/projects/${project.id}`, {
                    state: { source: "student" },
                  })
                }
              >
                Cancel
              </button>

            </div>

          </form>

        </section>

      </main>

    </div>
  );
}

export default RequestAccess;
