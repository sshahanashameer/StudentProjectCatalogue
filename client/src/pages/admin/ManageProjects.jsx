import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  Plus,
  Eye,
  Pencil,
  Trash2,
  ArrowUpRight,
  X,
  FolderKanban,
  ChevronDown,
} from "lucide-react";

import AdminNavbar from "../../components/layout/AdminNavbar";
import api, { extractErrorMessage, normalizeProject } from "../../services/api";
import "./ManageProjects.css";

function ManageProjects() {
  const [projects, setProjects] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] =
    useState("All Categories");
  const [publicationFilter, setPublicationFilter] =
    useState("All Statuses");
  const [selectedProject, setSelectedProject] = useState(null);

  useEffect(() => {
    let active = true;
    api
      .get("/projects", { params: { includeUnpublished: true, limit: 50 } })
      .then((res) => {
        if (active) {
          setProjects((res.data?.data?.projects || []).map(normalizeProject));
        }
      })
      .catch(() => {
        if (active) setProjects([]);
      });
    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(
    () =>
      [
        ...new Set(
          projects.map((project) => project.category).filter(Boolean)
        ),
      ].sort(),
    [projects]
  );

  const filteredProjects = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    return projects.filter((project) => {
      const searchableValues = [
        project.title,
        project.category,
        project.course,
        project.owner,
        project.description,
        ...(project.technologies || []),
      ];

      const matchesSearch = searchableValues
        .join(" ")
        .toLowerCase()
        .includes(query);

      const matchesCategory =
        selectedCategory === "All Categories" ||
        project.category === selectedCategory;

      const isPublished = project.published !== false;

      const matchesPublication =
        publicationFilter === "All Statuses" ||
        (publicationFilter === "Published" && isPublished) ||
        (publicationFilter === "Unpublished" && !isPublished);

      return matchesSearch && matchesCategory && matchesPublication;
    });
  }, [projects, searchTerm, selectedCategory, publicationFilter]);

  const publishedCount = projects.filter(
    (project) => project.published !== false
  ).length;

  const unpublishedCount = projects.length - publishedCount;

  async function togglePublication(projectId) {
    const target = projects.find((project) => project.id === projectId);
    if (!target) return;

    try {
      const nextPublished = target.published === false;
      const res = await api.patch(`/projects/${target._id || target.id}`, {
        published: nextPublished,
      });
      const updated = normalizeProject(res.data?.data?.project);
      const updatedProjects = projects.map((project) =>
        project.id === projectId ? updated : project
      );
      setProjects(updatedProjects);
      if (selectedProject?.id === projectId) {
        setSelectedProject(updated);
      }
    } catch (error) {
      window.alert(extractErrorMessage(error, "Could not update publication status."));
    }
  }

  async function deleteProject(project) {
    const confirmed = window.confirm(
      `Delete "${project.title}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      await api.delete(`/projects/${project._id || project.id}`);
      const updatedProjects = projects.filter(
        (item) => item.id !== project.id
      );
      setProjects(updatedProjects);

      if (selectedProject?.id === project.id) {
        setSelectedProject(null);
      }
    } catch (error) {
      window.alert(extractErrorMessage(error, "Could not delete project."));
    }
  }

  function clearFilters() {
    setSearchTerm("");
    setSelectedCategory("All Categories");
    setPublicationFilter("All Statuses");
  }

  return (
    <div className="admin-projects-page">
      <AdminNavbar active="projects" />

      <main className="admin-projects-layout">
        
        <div className="admin-projects-content">
          <header className="admin-projects-heading">
            <div>
              <p className="admin-projects-eyebrow">ADMIN WORKSPACE</p>
              <h1>Manage Projects</h1>
              <p>
                View, organise and manage projects in the student
                catalogue.
              </p>
            </div>

            <Link
              to="/admin/projects/add"
              className="admin-projects-add-button"
              aria-label="Add a new project"
            >
              <Plus size={17} />
              Add Project
            </Link>
          </header>

          <section className="admin-projects-summary">
            <article>
              <span>Total Projects</span>
              <strong>{projects.length}</strong>
              <small>In the catalogue</small>
            </article>

            <article>
              <span>Published</span>
              <strong>{publishedCount}</strong>
              <small>Visible to students</small>
            </article>

            <article>
              <span>Unpublished</span>
              <strong>{unpublishedCount}</strong>
              <small>Not visible to students</small>
            </article>
          </section>

          <section className="admin-projects-panel">
            <div className="admin-projects-panel-heading">
              <div>
                <h2>All Projects</h2>
                <p>
                  {filteredProjects.length} results
                  {searchTerm ? ` for "${searchTerm}"` : ""}
                </p>
              </div>
            </div>

            <div className="admin-projects-toolbar">
              <label className="admin-project-search">
                <Search size={17} />
                <input
                  type="search"
                  placeholder="Search by project, owner, course..."
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                />
              </label>

              <label className="admin-project-filter">
                <select
                  aria-label="Filter by category"
                  value={selectedCategory}
                  onChange={(event) =>
                    setSelectedCategory(event.target.value)
                  }
                >
                  <option>All Categories</option>
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
                <ChevronDown size={15} />
              </label>

              <label className="admin-project-filter">
                <select
                  aria-label="Filter by publication status"
                  value={publicationFilter}
                  onChange={(event) =>
                    setPublicationFilter(event.target.value)
                  }
                >
                  <option>All Statuses</option>
                  <option>Published</option>
                  <option>Unpublished</option>
                </select>
                <ChevronDown size={15} />
              </label>

              {(searchTerm ||
                selectedCategory !== "All Categories" ||
                publicationFilter !== "All Statuses") && (
                <button
                  type="button"
                  className="admin-project-clear-filters"
                  onClick={clearFilters}
                >
                  Clear filters
                </button>
              )}
            </div>

            {filteredProjects.length > 0 ? (
              <div className="admin-projects-table-wrap">
                <table className="admin-projects-table">
                  <thead>
                    <tr>
                      <th>PROJECT</th>
                      <th>CATEGORY</th>
                      <th>COURSE</th>
                      <th>LEVEL</th>
                      <th>STATUS</th>
                      <th>ACTIONS</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredProjects.map((project) => {
                      const isPublished = project.published !== false;

                      return (
                        <tr key={project.id}>
                          <td className="admin-project-title-cell">
                            <strong>{project.title}</strong>
                            <small>{project.owner || "Owner not specified"}</small>
                          </td>

                          <td>{project.category || "—"}</td>
                          <td>{project.course || "—"}</td>
                          <td>{project.level || "—"}</td>

                          <td>
                            <span
                              className={`admin-project-status ${
                                isPublished ? "published" : "unpublished"
                              }`}
                            >
                              <span />
                              {isPublished ? "Published" : "Unpublished"}
                            </span>
                          </td>

                          <td>
                            <div className="admin-project-actions">
                              <Link
                                to={`/admin/projects/${project.id}`}
                                title="View project details"
                                aria-label={`View ${project.title}`}
                              >
                                <Eye size={16} />
                              </Link>

                              <Link
                                to={`/admin/projects/edit/${project.id}`}
                                title="Edit project"
                                aria-label={`Edit ${project.title}`}
                              >
                                <Pencil size={16} />
                              </Link>

                              <button
                                type="button"
                                className="admin-project-toggle"
                                title={
                                  isPublished
                                    ? "Unpublish project"
                                    : "Publish project"
                                }
                                aria-label={
                                  isPublished
                                    ? `Unpublish ${project.title}`
                                    : `Publish ${project.title}`
                                }
                                onClick={() => togglePublication(project.id)}
                              >
                                {isPublished ? (
                                  <ArrowUpRight size={16} />
                                ) : (
                                  <FolderKanban size={16} />
                                )}
                              </button>

                              <button
                                type="button"
                                className="delete"
                                title="Delete project"
                                aria-label={`Delete ${project.title}`}
                                onClick={() => deleteProject(project)}
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="admin-projects-empty">
                <FolderKanban size={30} />
                <h3>No projects found</h3>
                <p>Try changing your search term or filters.</p>
                <button type="button" onClick={clearFilters}>
                  Clear filters
                </button>
              </div>
            )}
          </section>

          <p className="admin-projects-storage-note">
            Changes are saved in this browser only. This is temporary
            demo storage and is not shared with other users or devices.
          </p>
        </div>
      </main>

      {selectedProject && (
        <div
          className="admin-project-modal-backdrop"
          onClick={() => setSelectedProject(null)}
        >
          <section
            className="admin-project-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-project-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="admin-project-modal-heading">
              <div>
                <p>PROJECT DETAILS</p>
                <h2 id="admin-project-modal-title">
                  {selectedProject.title}
                </h2>
              </div>

              <button
                type="button"
                aria-label="Close project details"
                onClick={() => setSelectedProject(null)}
              >
                <X size={20} />
              </button>
            </div>

            <div className="admin-project-modal-content">
              <div>
                <span>Category</span>
                <strong>{selectedProject.category || "—"}</strong>
              </div>

              <div>
                <span>Course</span>
                <strong>{selectedProject.course || "—"}</strong>
              </div>

              <div>
                <span>Difficulty</span>
                <strong>{selectedProject.level || "—"}</strong>
              </div>

              <div>
                <span>Project Owner</span>
                <strong>{selectedProject.owner || "—"}</strong>
              </div>

              <div>
                <span>Contributors</span>
                <strong>{selectedProject.contributors ?? "—"}</strong>
              </div>

              <div>
                <span>Description</span>
                <p>
                  {selectedProject.detailsDescription ||
                    selectedProject.description ||
                    "No description available."}
                </p>
              </div>

              <div>
                <span>Objectives</span>
                {selectedProject.objectives?.length ? (
                  <ul>
                    {selectedProject.objectives.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                ) : (
                  <p>Not provided.</p>
                )}
              </div>

              <div>
                <span>Key Features</span>
                {selectedProject.keyFeatures?.length ? (
                  <ul>
                    {selectedProject.keyFeatures.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                ) : (
                  <p>Not provided.</p>
                )}
              </div>

              <div>
                <span>Technologies</span>
                <p>
                  {selectedProject.technologies?.join(", ") || "—"}
                </p>
              </div>
            </div>

            <div className="admin-project-modal-footer">
              <span
                className={`admin-project-status ${
                  selectedProject.published === false
                    ? "unpublished"
                    : "published"
                }`}
              >
                <span />
                {selectedProject.published === false
                  ? "Unpublished"
                  : "Published"}
              </span>

              <button
                type="button"
                onClick={() => setSelectedProject(null)}
              >
                Close
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

export default ManageProjects;