
// ==========================================
// 1. IMPORTS
// ==========================================
import {
  Link,
  useLocation,
  useNavigate,
  useParams,
} from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

import Navbar from "../components/layout/Navbar";
import StudentNavbar from "../components/layout/StudentNavbar";

import api, { normalizeProject } from "../services/api";

import "./ProjectDetails.css";

function ProjectDetails() {
  const { projectId } = useParams();

  const location = useLocation();
  const navigate = useNavigate();

  // Preserve the public/student browsing distinction.
  const source =
    location.state?.source === "student"
      ? "student"
      : "public";

  const isStudentView = source === "student";

  const { data: project = null, isLoading: loading } = useQuery({
    queryKey: ["project", projectId],
    queryFn: async () => {
      const res = await api.get(`/projects/${projectId}`);
      return normalizeProject(res.data?.data?.project);
    },
    enabled: Boolean(projectId),
  });

  if (loading) {
    return (
      <div className="project-details-page">
        {isStudentView ? (
          <StudentNavbar active="browse" />
        ) : (
          <Navbar variant="public" activePage="projects" />
        )}
        <main className="project-details-main project-not-found">
          <p>Loading project...</p>
        </main>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="project-details-page">

        {isStudentView ? (
          <StudentNavbar active="browse" />
        ) : (
          <Navbar
            variant="public"
            activePage="projects"
          />
        )}

        <main className="project-details-main project-not-found">

          <h1>Project Not Found</h1>

          <p>
            The project may have been removed or the link may be incorrect.
          </p>

          <button
            type="button"
            className="project-back-button"
            onClick={() =>
              navigate(
                isStudentView
                  ? "/student/browse-projects"
                  : "/projects"
              )
            }
          >
            Back to Browse Projects
          </button>

        </main>

      </div>
    );
  }

  const technologies = project.technologies || [];
  const objectives = project.objectives || [];
  const keyFeatures = project.keyFeatures || [];

  return (
    <div className="project-details-page">

      {isStudentView ? (
        <StudentNavbar active="browse" />
      ) : (
        <Navbar
          variant="public"
          activePage="projects"
        />
      )}

      <main className="project-details-main">

        <header className="project-details-heading">

          <h1>Project Details</h1>

          <p className="project-details-breadcrumb">

            <Link
              to={
                isStudentView
                  ? "/student/browse-projects"
                  : "/projects"
              }
            >
              Browse Projects
            </Link>

            <span>/</span>

            <span>{project.title}</span>

          </p>

        </header>

        <div className="project-details-grid">

          {/* PROJECT SUMMARY */}

          <section className="project-summary-card">

            <div className="project-summary-preview">
              PROJECT PREVIEW
            </div>

            <div className="project-summary-content">

              <h2>{project.title}</h2>

              <span className="project-detail-category">
                {project.category}
              </span>

              <p className="project-summary-description">
                {project.detailsDescription || project.description}
              </p>

              <p className="project-summary-technologies">
                {technologies.join(" · ")}
              </p>

            </div>

          </section>

          {/* PROJECT ACCESS */}

          <section className="project-detail-card project-access-card">

            <h2>Project Access</h2>

            {isStudentView ? (

              <>
                <p>
                  Access is controlled by administrator approval.
                </p>

                <button
                  type="button"
                  className="project-primary-button"
                  onClick={() =>
                    navigate(`/student/request-access/${project.id}`)
                  }
                >
                  Request Access
                </button>

                <span className="project-access-note">
                  Administrator approval required.
                </span>

              </>

            ) : (

              <>
                <p>
                  Create an account to request access to this project.
                </p>

                <button
                  type="button"
                  className="project-primary-button"
                  onClick={() => navigate("/signup")}
                >
                  Sign Up to Request Project
                </button>

                <span className="project-access-note">
                  Sign up is required before requesting access.
                </span>

              </>

            )}

          </section>

          {/* ABOUT THIS PROJECT */}

          <section className="project-detail-card project-about-card">

            <h2>About This Project</h2>

            <div className="project-about-section">

              <h3>Project Description</h3>

              <p>
                {project.detailsDescription || project.description}
              </p>

            </div>

            <div className="project-about-section">

              <h3>Objectives</h3>

              {objectives.length > 0 ? (

                <ul>
                  {objectives.map((objective) => (
                    <li key={objective}>
                      {objective}
                    </li>
                  ))}
                </ul>

              ) : (

                <p>
                  Project objectives have not been added yet.
                </p>

              )}

            </div>

            <div className="project-about-section">

              <h3>Key Features</h3>

              {keyFeatures.length > 0 ? (

                <ul className="project-feature-list">
                  {keyFeatures.map((feature) => (
                    <li key={feature}>
                      {feature}
                    </li>
                  ))}
                </ul>

              ) : (

                <p>
                  Project features have not been added yet.
                </p>

              )}

            </div>

          </section>

          {/* PROJECT INFORMATION */}

          <section className="project-detail-card project-information-card">

            <h2>Project Information</h2>

            <dl>

              <div>
                <dt>Category</dt>
                <dd>{project.category}</dd>
              </div>

              <div>
                <dt>Course</dt>
                <dd>{project.course}</dd>
              </div>

              <div>
                <dt>Level</dt>
                <dd>{project.level}</dd>
              </div>

              <div>
                <dt>Owner</dt>
                <dd>{project.owner}</dd>
              </div>

              <div>
                <dt>Contributors</dt>
                <dd>{project.contributors} students</dd>
              </div>

            </dl>

          </section>

          {/* TECH STACK */}

          <section className="project-detail-card project-tech-card">

            <h2>Tech Stack</h2>

            <div className="project-tech-tags">

              {technologies.map((technology) => (
                <span
                  className="project-tech-tag"
                  key={technology}
                >
                  {technology}
                </span>
              ))}

            </div>

          </section>

        </div>

        <button
          type="button"
          className="project-back-button"
          onClick={() =>
            navigate(
              isStudentView
                ? "/student/browse-projects"
                : "/projects"
            )
          }
        >
          Back to Browse Projects
        </button>

      </main>

    </div>
  );
}

export default ProjectDetails;
