
// ==========================================
// 1. IMPORTS
// ==========================================
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import StudentNavbar from "../../components/layout/StudentNavbar";
import api, { extractErrorMessage, normalizeProject } from "../../services/api";

import "./StudentWorkspace.css";

// ==========================================
// 2. MAIN COMPONENT
// ==========================================
function AccessibleProjectDetails() {
  const { projectId } = useParams();
  const queryClient = useQueryClient();
  const [downloadMessage, setDownloadMessage] = useState("");
  const [rating, setRating] = useState(5);
  const [review, setReview] = useState("");
  const [showReviewForm, setShowReviewForm] = useState(false);

  const { data, isLoading: loading } = useQuery({
    queryKey: ["accessible-project", projectId],
    queryFn: async () => {
      const [projRes, reqRes, revRes] = await Promise.all([
        api.get(`/projects/${projectId}`),
        api.get("/requests/mine", { params: { limit: 50 } }),
        api.get(`/projects/${projectId}/reviews`).catch(() => ({ data: { data: { reviews: [] } } })),
      ]);

      const proj = normalizeProject(projRes.data?.data?.project);
      const approvedReq = (reqRes.data?.data?.requests || []).find(
        (r) =>
          (r.status === "Approved" || r.status === "Delivered") &&
          (String(r.projectId?._id || r.projectId) === String(proj?._id) ||
            String(r.projectId?.slug) === String(projectId))
      );

      const accessInfo = approvedReq
        ? {
            projectId: proj?.slug || proj?._id,
            lastOpened: approvedReq.updatedAt
              ? new Date(approvedReq.updatedAt).toLocaleDateString("en-GB", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })
              : "—",
            resources:
              proj?.resources?.length > 0
                ? proj.resources.map((res) => ({
                    id: res._id,
                    name: res.fileName,
                    fileName: res.fileName,
                    type: res.fileType,
                    size: res.sizeBytes
                      ? `${(res.sizeBytes / (1024 * 1024)).toFixed(2)} MB`
                      : "File",
                  }))
                : [
                    {
                      id: "default-resource",
                      name: "Project Package",
                      fileName: proj?.title || "Project Package",
                      type: "ZIP",
                      size: "Available",
                    },
                  ],
          }
        : null;

      return {
        project: proj,
        access: accessInfo,
        reviews: revRes.data?.data?.reviews || [],
      };
    },
    enabled: Boolean(projectId),
  });

  const project = data?.project || null;
  const access = data?.access || null;
  const reviews = data?.reviews || [];

  if (loading) {
    return (
      <div className="student-workspace-page">
        <StudentNavbar active="projects" />
        <main className="student-workspace-main">
          <p>Loading project details...</p>
        </main>
      </div>
    );
  }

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

  async function handleDownload(resource) {
    try {
      const payload =
        resource.id && resource.id !== "default-resource"
          ? { assetId: resource.id }
          : {};
      const res = await api.post(
        `/projects/${project._id || project.id}/download`,
        payload
      );
      const url = res.data?.data?.downloadUrl;
      if (url) {
        window.open(url, "_blank", "noopener,noreferrer");
      }
      setDownloadMessage(`${resource.name}: download link generated.`);
    } catch (error) {
      setDownloadMessage(
        extractErrorMessage(error, "Unable to download project resource.")
      );
    }
  }

  async function handleReviewSubmit(event) {
    event.preventDefault();

    if (!review.trim()) return;

    try {
      await api.post(`/projects/${project._id || project.id}/reviews`, {
        rating: Number(rating),
        comment: review.trim(),
      });
      setReview("");
      setRating(5);
      setShowReviewForm(false);
      setDownloadMessage("Your review has been submitted.");
      queryClient.invalidateQueries({ queryKey: ["accessible-project", projectId] });
    } catch (error) {
      setDownloadMessage(
        extractErrorMessage(error, "Unable to submit review.")
      );
    }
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
                <label htmlFor="project-rating">
                  Rating (1 to 5)
                </label>

                <select
                  id="project-rating"
                  value={rating}
                  onChange={(event) => setRating(Number(event.target.value))}
                  style={{
                    padding: "8px 10px",
                    borderRadius: "8px",
                    border: "1px solid #d2ccc0",
                    marginBottom: "10px",
                    background: "#fff",
                  }}
                >
                  <option value={5}>5 - Excellent</option>
                  <option value={4}>4 - Very Good</option>
                  <option value={3}>3 - Good</option>
                  <option value={2}>2 - Fair</option>
                  <option value={1}>1 - Needs Improvement</option>
                </select>

                <label htmlFor="project-review">
                  Your Review
                </label>

                <textarea
                  id="project-review"
                  value={review}
                  onChange={(event) => setReview(event.target.value)}
                  placeholder="Share your experience with this project..."
                  minLength={3}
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

            <div className="project-overview-section" style={{ marginTop: "20px" }}>
              <h3>Student Reviews ({reviews.length})</h3>
              {reviews.length === 0 ? (
                <p>No reviews yet for this project.</p>
              ) : (
                <div style={{ display: "grid", gap: "10px", marginTop: "8px" }}>
                  {reviews.map((item) => (
                    <article
                      key={item._id}
                      style={{
                        padding: "10px 12px",
                        borderRadius: "8px",
                        background: "#f7f3ed",
                        border: "1px solid #e4ded2",
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", fontWeight: 600 }}>
                        <span>{item.userId?.name || "Student"}</span>
                        <span>{item.rating} / 5</span>
                      </div>
                      <p style={{ marginTop: "4px", fontSize: "13px" }}>{item.comment}</p>
                    </article>
                  ))}
                </div>
              )}
            </div>

          </section>

        </div>

      </main>
    </div>
  );
}

export default AccessibleProjectDetails;
