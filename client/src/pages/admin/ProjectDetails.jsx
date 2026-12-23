import { useState } from "react";
import {
  Link,
  Navigate,
  useNavigate,
  useParams,
} from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

import {
  Pencil,
  Image as ImageIcon,
  Eye,
  EyeOff,
  Trash2,
} from "lucide-react";

import AdminNavbar from "../../components/layout/AdminNavbar";
import api, { extractErrorMessage, normalizeProject } from "../../services/api";
import "./ProjectDetails.css";

function DetailList({ title, items }) {
  return (
    <section className="admin-project-detail-card">
      <h2>{title}</h2>

      {Array.isArray(items) && items.length > 0 ? (
        <ul>
          {items.map((item, index) => (
            <li key={`${title}-${index}`}>{item}</li>
          ))}
        </ul>
      ) : (
        <p className="admin-project-detail-empty">
          No {title.toLowerCase()} have been added.
        </p>
      )}
    </section>
  );
}

function ProjectDetails() {
  const { projectId } = useParams();
  const navigate = useNavigate();

  const { data, isLoading: loading } = useQuery({
    queryKey: ["admin-project-details", projectId],
    queryFn: async () => {
      const [projRes, reqRes] = await Promise.all([
        api.get(`/projects/${projectId}`),
        api.get("/requests", { params: { limit: 50 } }),
      ]);
      return {
        project: normalizeProject(projRes.data?.data?.project),
        requests: reqRes.data?.data?.requests || [],
      };
    },
    enabled: Boolean(projectId),
  });

  const [projectOverride, setProjectOverride] = useState(null);
  const project = projectOverride || data?.project || null;
  const setProject = setProjectOverride;
  const requestData = data?.requests || [];

  if (loading) {
    return (
      <div className="admin-project-detail-page">
        <AdminNavbar active="projects" />
        <main className="admin-project-detail-main">
          <p>Loading project details...</p>
        </main>
      </div>
    );
  }

  if (!project) {
    return <Navigate to="/admin/projects" replace />;
  }

  const isPublished = project.published !== false;

  async function togglePublication() {
    try {
      const res = await api.patch(`/projects/${project._id || project.id}`, {
        published: !isPublished,
      });
      setProject(normalizeProject(res.data?.data?.project));
    } catch (error) {
      window.alert(extractErrorMessage(error, "Unable to update publication status."));
    }
  }

  async function deleteProject() {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${project.title}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      await api.delete(`/projects/${project._id || project.id}`);
      navigate("/admin/projects", {
        replace: true,
        state: {
          message: "Project deleted successfully.",
        },
      });
    } catch (error) {
      console.error("Could not delete project:", error);
      window.alert(extractErrorMessage(error, "Unable to delete the project."));
    }
  }

  const objectives = project.objectives || [];
  const keyFeatures = project.keyFeatures || [];
  const technologies = project.technologies || [];

  const projectRequests = requestData.filter(
    (request) =>
      String(
        request.projectId?._id ||
        request.projectId?.slug ||
        request.projectId ||
        request.project?.id ||
        request.project
      ) === String(project._id || project.id) ||
      String(
        request.projectId?.title ||
        request.projectTitle ||
        request.project?.title
      ) === String(project.title)
  );

  const approvedRequests = projectRequests.filter(
    (request) =>
      String(request.status || "").toLowerCase() === "approved"
  ).length;

  return (
    <div className="admin-project-details-page">
      <AdminNavbar active="projects" />

      <main className="admin-project-details-layout">

        {/* LEFT PROJECT SECTIONS SIDEBAR */}

        <aside className="admin-project-details-sidebar">
          <h3>Project Sections</h3>

          <nav>
            <a href="#project-basic-information">
              Basic Information
            </a>

            <a href="#project-description">
              Project Details
            </a>

            <a href="#project-media">
              Media & Uploads
            </a>
          </nav>
        </aside>

        {/* MAIN PROJECT DETAILS */}

        <div className="admin-project-details-content">

          <section
            className="admin-project-details-main-card"
            id="project-basic-information"
          >

            <div className="admin-project-details-title-row">
              <div>
                <h1>{project.title}</h1>

                <span
                  className={`admin-project-details-status ${
                    isPublished ? "published" : "unpublished"
                  }`}
                >
                  {isPublished ? "Published" : "Unpublished"}
                </span>
              </div>
            </div>

            <div className="admin-project-details-overview">

              <div className="admin-project-details-thumbnail">
                {project.thumbnailName ? (
                  <div>
                    <ImageIcon size={28} />
                    <span>{project.thumbnailName}</span>
                  </div>
                ) : (
                  <div>
                    <ImageIcon size={28} />
                    <strong>PROJECT THUMBNAIL</strong>
                  </div>
                )}
              </div>

              <div className="admin-project-details-overview-info">
                <h2>Project Overview</h2>

                <p>
                  Category: {project.category || "Not specified"}
                </p>

                <p>
                  Course: {project.course || "Not specified"}
                </p>

                <p>
                  Difficulty: {project.level || "Not specified"}
                </p>

                <p>
                  Technologies:{" "}
                  {technologies.length
                    ? technologies.join(", ")
                    : "Not specified"}
                </p>

                <p>
                  Owner: {project.owner || "Not specified"}
                </p>
              </div>

            </div>

            <section
              className="admin-project-details-description"
              id="project-description"
            >
              <h2>Project Description</h2>

              <p>
                {project.detailsDescription ||
                  project.description ||
                  "No project description provided."}
              </p>
            </section>

            <section className="admin-project-details-metrics">
              <h2>Project Metrics</h2>

              <div className="admin-project-details-metric-values">
                <span>
                  Access Requests: {projectRequests.length}
                </span>

                <span>
                  Approved: {approvedRequests}
                </span>

                <span>
                  Contributors: {project.contributors ?? 0}
                </span>
              </div>
            </section>

            {/* ADDITIONAL PROJECT INFORMATION */}

            <div className="admin-project-details-extra">

              <DetailList
                title="Objectives"
                items={objectives}
              />

              <DetailList
                title="Key Features"
                items={keyFeatures}
              />

              <section className="admin-project-detail-card">
                <h2>Technologies</h2>

                {technologies.length > 0 ? (
                  <div className="admin-project-details-tags">
                    {technologies.map((technology, index) => (
                      <span key={`${technology}-${index}`}>
                        {technology}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="admin-project-detail-empty">
                    No technologies have been added.
                  </p>
                )}
              </section>

              <section className="admin-project-detail-card">
                <h2>Keywords</h2>

                <p>
                  {Array.isArray(project.keywords)
                    ? project.keywords.join(", ")
                    : project.keywords || "No keywords provided."}
                </p>
              </section>

            </div>

            {/* MEDIA */}

            <section
              className="admin-project-details-media"
              id="project-media"
            >
              <h2>Media & Uploads</h2>

              <p>
                Thumbnail: {project.thumbnailName || "Not uploaded"}
              </p>

              <p>
                Downloadable resource:{" "}
                {project.resourceName || "Not uploaded"}
              </p>
            </section>

            {/* MANAGEMENT ACTIONS */}

            <div className="admin-project-details-actions">

              <Link
                to={`/admin/projects/edit/${project.id}`}
                className="admin-project-details-button primary"
              >
                <Pencil size={16} />
                Edit Project
              </Link>

              <button
                type="button"
                onClick={togglePublication}
                className="admin-project-details-button secondary"
              >
                {isPublished ? (
                  <EyeOff size={16} />
                ) : (
                  <Eye size={16} />
                )}

                {isPublished ? "Unpublish" : "Publish"}
              </button>

              <button
                type="button"
                onClick={deleteProject}
                className="admin-project-details-button danger"
              >
                <Trash2 size={16} />
                Delete
              </button>

            </div>

          </section>
        </div>
      </main>
    </div>
  );
}

export default ProjectDetails;