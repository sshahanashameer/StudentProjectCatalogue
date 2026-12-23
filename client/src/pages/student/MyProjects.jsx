
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import StudentNavbar from "../../components/layout/StudentNavbar";
import api, { normalizeProject } from "../../services/api";

import "./StudentWorkspace.css";

function MyProjects() {
  const [accessibleProjectData, setAccessibleProjectData] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [category, setCategory] = useState("All Categories");
  const [technology, setTechnology] = useState("All Technologies");

  useEffect(() => {
    let active = true;
    api
      .get("/requests/mine", { params: { limit: 50 } })
      .then((res) => {
        if (!active) return;
        const approved = (res.data?.data?.requests || []).filter(
          (r) => r.status === "Approved" || r.status === "Delivered"
        );
        const mapped = approved
          .map((r) => {
            const proj = normalizeProject(r.projectId);
            if (!proj) return null;
            return {
              ...proj,
              projectId: proj.slug || proj._id,
              lastOpened: r.updatedAt
                ? new Date(r.updatedAt).toLocaleDateString("en-GB", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })
                : "—",
            };
          })
          .filter(Boolean);
        setAccessibleProjectData(mapped);
      })
      .catch(() => {
        if (active) setAccessibleProjectData([]);
      });
    return () => {
      active = false;
    };
  }, []);

  const categories = [
    ...new Set(accessibleProjectData.map((project) => project.category).filter(Boolean)),
  ];

  const technologies = [
    ...new Set(
      accessibleProjectData.flatMap(
        (project) => project.technologies || []
      )
    ),
  ].sort();

  const filteredProjects = useMemo(() => {
    return accessibleProjectData.filter((project) => {
      const query = searchTerm.trim().toLowerCase();

      const matchesSearch =
        !query ||
        project.title.toLowerCase().includes(query) ||
        project.description.toLowerCase().includes(query);

      const matchesCategory =
        category === "All Categories" ||
        project.category === category;

      const matchesTechnology =
        technology === "All Technologies" ||
        project.technologies.includes(technology);

      return (
        matchesSearch &&
        matchesCategory &&
        matchesTechnology
      );
    });
  }, [searchTerm, category, technology, accessibleProjectData]);

  return (
    <div className="student-workspace-page">
      <StudentNavbar active="projects" />

      <main className="student-workspace-main">

        <header className="workspace-heading">
          <h1>My Projects</h1>
          <p>
            Your collection of approved projects and learning resources.
          </p>
        </header>

        <section className="workspace-filter-panel">

          <input
            type="search"
            placeholder="Search accessible projects..."
            value={searchTerm}
            onChange={(event) =>
              setSearchTerm(event.target.value)
            }
            aria-label="Search accessible projects"
          />

          <select
            value={category}
            onChange={(event) =>
              setCategory(event.target.value)
            }
            aria-label="Filter by category"
          >
            <option>All Categories</option>
            {categories.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>

          <select
            value={technology}
            onChange={(event) =>
              setTechnology(event.target.value)
            }
            aria-label="Filter by technology"
          >
            <option>All Technologies</option>
            {technologies.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>

        </section>

        <section
          className="accessible-project-grid"
          aria-label="Accessible projects"
        >

          {filteredProjects.map((project) => (
            <article
              className="accessible-project-card"
              key={project.id}
            >

              <Link
                to={`/student/projects/${project.id}`}
                className="accessible-project-main"
              >
                <div className="workspace-project-preview">
                  PROJECT PREVIEW
                </div>

                <h2>{project.title}</h2>

                <span className="workspace-category">
                  {project.category}
                </span>

                <p className="accessible-project-description">
                  {project.publicDescription}
                </p>

                <p className="accessible-project-technologies">
                  {project.technologies.join(" · ")}
                </p>
              </Link>

              <Link
                to={`/student/projects/${project.id}`}
                className="workspace-outline-button"
              >
                Open Project
              </Link>

            </article>
          ))}

          {filteredProjects.length === 0 && (
            <p className="workspace-empty">
              No accessible projects match your filters.
            </p>
          )}

        </section>

        <section className="recently-accessed-panel">

          <h2>Recently Accessed</h2>

          <div className="recently-accessed-list">

            {accessibleProjectData
              .filter((project) => project.lastOpened)
              
              .slice(0, 2)
              .map((project) => (
                <Link
                  to={`/student/projects/${project.id}`}
                  className="recently-accessed-item"
                  key={project.id}
                >
                  <span>{project.title}</span>
                  <span>Last opened: {project.lastOpened}</span>
                </Link>
              ))}

          </div>

        </section>

      </main>
    </div>
  );
}

export default MyProjects;
