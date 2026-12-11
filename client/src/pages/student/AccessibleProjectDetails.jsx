
import { useState } from "react";
import { Link, useParams } from "react-router-dom";

import StudentNavbar from "../../components/layout/StudentNavbar";
import projects from "../../data/Projects";
import { accessibleProjects } from "../../data/StudentWorkspaceData";

import "./StudentWorkspace.css";

function AccessibleProjectDetails() {
  const { projectId } = useParams();
  const [downloadMessage, setDownloadMessage] = useState("");
  const [review, setReview] = useState("");
  const [showReviewForm, setShowReviewForm] = useState(false);

  const project = projects.find(
    (item) => item.id === projectId
  );

  const access = accessibleProjects.find(
    (item) => item.projectId === projectId
  );

  if (!project || !access) {
    return (
      <div className="student-workspace-page">
        <StudentNavbar active="projects" />

        <main className="student-workspace-main">
          <h1 className="workspace-heading-title">
            Project Not Accessible
          </h1>

          <p>
            This project is not present in your accessible projects.
          </p>

          <Link
            to="/student/projects"
            className="workspace-text-link"
          >
            Back to My Projects
          </Link>
        </main>
      </div>
    );
  }

  function handleDownload(resource) {
    // Demonstration only: no real resource file is attached.
    const downloadRecord = {
      id: `demo-${resource.id}-${Date.now()}`,
      projectId: project.id,
      projectName: project.title,
      fileName: resource.fileName,
      fileType: resource.type,
      date: new Date().toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
      category: project.category,
    };

    const existingHistory = JSON.parse(
      localStorage.getItem("studentDownloadHistory") || "[]"
    );

    localStorage.setItem(
      "studentDownloadHistory",
      JSON.stringify([downloadRecord, ...existingHistory])
    );

    setDownloadMessage(
      `${resource.name}: demo download recorded. No actual file is attached yet.`
    );
  }

  function handleReviewSubmit(event) {
    event.preventDefault();

    if (!review.trim()) return;

    // Keep review local until a backend is implemented.
    const existingReviews = JSON.parse(
      localStorage.getItem("studentProjectReviews") || "[]"
    );

    localStorage.setItem(
      "studentProjectReviews",
      JSON.stringify([
        ...existingReviews,
        {
          projectId: project.id,
          review: review.trim(),
          submittedAt: new Date().toISOString(),
        },
      ])
    );

    setReview("");
    setShowReviewForm(false);
    setDownloadMessage("Your demo review has been saved locally.");
  }

  return (
    <div className="student-workspace-page">

      <StudentNavbar active="projects" />

      <main className="student-workspace-main">

        <header className="workspace-heading">
          <h1>{project.title}</h1>

          <p className="workspace-breadcrumb">
            <Link to="/student/projects">My Projects</Link>
            <span>/</span>
            <span>{project.title}</span>
          </p>
        </header>

        <section className="accessible-project-summary">

          <div className="accessible-summary-preview">
            PROJECT PREVIEW
          </div>

          <div className="accessible-summary-content">

            <h2>{project.title}</h2>

            <span className="workspace-status approved">
              Access Approved
            </span>

            <p>
              {project.category}
              {" · "}
              {project.technologies.join(" · ")}
            </p>

          </div>

        </section>

        <div className="accessible-details-grid">

          <section className="workspace-detail-card project-overview-card">

            <h2>Project Overview</h2>

            <div className="project-overview-section">

              <h3>Description</h3>

              <p>
                {project.detailsDescription || project.description}
              </p>

            </div>

            <div className="project-overview-section">

              <h3>Objectives</h3>

              <ul>
                {project.objectives.map((objective) => (
                  <li key={objective}>{objective}</li>
                ))}
              </ul>

            </div>

            <div className="project-overview-section">

              <h3>Key Features</h3>

              <p>{project.keyFeatures.join(" · ")}</p>

            </div>

          </section>

          <section className="workspace-detail-card project-resources-card">

            <h2>Project Resources</h2>

            <div className="project-resource-list">

              {access.resources.map((resource) => (
                <article
                  className="project-resource-item"
                  key={resource.id}
                >

                  <div className="project-resource-info">

                    <h3>{resource.name}</h3>

                    <p>
                      {resource.type} · {resource.size}
                    </p>

                  </div>

                  <button
                    type="button"
                    className="workspace-outline-button"
                    onClick={() => handleDownload(resource)}
                  >
                    Download
                  </button>

                </article>
              ))}

            </div>

            {downloadMessage && (
              <p className="workspace-feedback" role="status">
                {downloadMessage}
              </p>
            )}

            <button
              type="button"
              className="workspace-primary-button review-trigger"
              onClick={() => setShowReviewForm((open) => !open)}
            >
              Write a Review
            </button>

            {showReviewForm && (
              <form
                className="workspace-review-form"
                onSubmit={handleReviewSubmit}
              >
                <label htmlFor="project-review">
                  Your Review
                </label>

                <textarea
                  id="project-review"
                  value={review}
                  onChange={(event) => setReview(event.target.value)}
                  placeholder="Share your experience with this project..."
                  required
                />

                <button
                  type="submit"
                  className="workspace-primary-button"
                >
                  Submit Review
                </button>
              </form>
            )}

          </section>

        </div>

      </main>
    </div>
  );
}

export default AccessibleProjectDetails;
