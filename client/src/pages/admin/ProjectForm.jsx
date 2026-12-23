import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Save,
  FileText,
  ListChecks,
  Image as ImageIcon,
} from "lucide-react";

import AdminNavbar from "../../components/layout/AdminNavbar";
import api, { extractErrorMessage } from "../../services/api";
import "./ProjectForm.css";

const sections = [
  { id: "basic-information", label: "Basic Information" },
  { id: "project-details", label: "Project Details" },
  { id: "media-uploads", label: "Media & Uploads" },
];

function toList(value) {
  return Array.isArray(value) ? value.join("\n") : "";
}

function parseList(value) {
  return value
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);
}

function createInitialForm(project, mode) {
  return {
    title: project?.title || "",
    category: project?.category || "",
    course: project?.course || "",
    level: project?.level || "",
    owner: project?.owner || "",
    contributors: project?.contributors ?? 1,

    description: project?.description || "",
    publicDescription: project?.publicDescription || "",
    detailsDescription: project?.detailsDescription || "",

    objectives: toList(project?.objectives),
    keyFeatures: toList(project?.keyFeatures),
    technologies: toList(project?.technologies),

    keywords: Array.isArray(project?.keywords)
      ? project.keywords.join(", ")
      : project?.keywords || "",

    thumbnailName: project?.thumbnailName || "",
    resourceName: project?.resourceName || "",

    published:
      mode === "edit" ? project?.published !== false : false,
  };
}

function ProjectForm({ mode, project }) {
  const navigate = useNavigate();
  const isEdit = mode === "edit";

  const [form, setForm] = useState(() =>
    createInitialForm(project, mode)
  );

  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [thumbnailFile, setThumbnailFile] = useState(null);
  const [resourceFile, setResourceFile] = useState(null);

  function updateField(event) {
    const { name, value, type, checked } = event.target;

    setForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  function updateFile(event) {
    const { name, files } = event.target;

    if (files && files.length > 0) {
      if (name === "thumbnailName") {
        setThumbnailFile(files[0]);
      } else if (name === "resourceName") {
        setResourceFile(files[0]);
      }
      setForm((current) => ({
        ...current,
        [name]: files[0].name,
      }));
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!form.title.trim()) {
      setError("Project title is required.");
      return;
    }

    if (!form.category.trim()) {
      setError("Category is required.");
      return;
    }

    if (!form.course.trim()) {
      setError("Course is required.");
      return;
    }

    if (!form.level) {
      setError("Please select a difficulty level.");
      return;
    }

    if (!form.owner.trim()) {
      setError("Project owner is required.");
      return;
    }

    if (!form.description.trim()) {
      setError("Short project description is required.");
      return;
    }

    const contributorCount = Number(form.contributors);

    if (
      !Number.isInteger(contributorCount) ||
      contributorCount < 1
    ) {
      setError("Contributor count must be at least 1.");
      return;
    }

    setSaving(true);

    try {
      const formData = new FormData();
      formData.append("title", form.title.trim());
      formData.append("category", form.category.trim());
      formData.append("course", form.course.trim());
      formData.append("level", form.level);
      formData.append("owner", form.owner.trim());
      formData.append("contributors", String(contributorCount));
      formData.append("description", form.description.trim());
      formData.append(
        "publicDescription",
        form.publicDescription.trim() || form.description.trim()
      );
      formData.append(
        "detailsDescription",
        form.detailsDescription.trim() || form.description.trim()
      );
      formData.append("objectives", JSON.stringify(parseList(form.objectives)));
      formData.append("keyFeatures", JSON.stringify(parseList(form.keyFeatures)));
      formData.append("techStack", JSON.stringify(parseList(form.technologies)));
      formData.append("keywords", form.keywords.trim());
      formData.append("published", String(Boolean(form.published)));

      if (thumbnailFile) {
        formData.append("images", thumbnailFile);
      }
      if (resourceFile) {
        formData.append("resources", resourceFile);
      }

      if (isEdit) {
        await api.patch(`/projects/${project._id || project.id}`, formData);
      } else {
        await api.post("/projects", formData);
      }

      navigate("/admin/projects", {
        replace: true,
        state: {
          message: isEdit
            ? "Project updated successfully."
            : "Project added successfully.",
        },
      });
    } catch (saveError) {
      console.error("Project save error:", saveError);

      setError(
        extractErrorMessage(saveError, "Unable to save the project.")
      );

      setSaving(false);
    }
  }

  return (
    <div className="admin-project-form-page">
      <AdminNavbar active="projects" />

      <main className="admin-project-form-layout">

        {/* LEFT PROJECT SECTIONS SIDEBAR */}

        <aside className="admin-project-form-sidebar">
          <h3>Project Sections</h3>

          <nav>
            {sections.map((section) => (
              <a
                key={section.id}
                href={`#${section.id}`}
              >
                {section.label}
              </a>
            ))}
          </nav>
        </aside>

        {/* MAIN FORM */}

        <div className="admin-project-form-content">

          <div className="admin-project-form-heading">
            <h1>{isEdit ? "Edit Project" : "Add Project"}</h1>
          </div>

          <form
            className="admin-project-form"
            onSubmit={handleSubmit}
          >

            {/* BASIC INFORMATION */}

            <section
              id="basic-information"
              className="admin-project-form-section"
            >
              <div className="admin-project-form-section-heading">
                <FileText size={19} />
                <h2>Basic Information</h2>
              </div>

              <div className="admin-project-form-grid">

                <label className="admin-project-field">
                  Project Title *
                  <input
                    name="title"
                    value={form.title}
                    onChange={updateField}
                    placeholder="Enter project title"
                    maxLength={100}
                    required
                  />
                </label>

                <label className="admin-project-field">
                  Category *
                  <input
                    name="category"
                    value={form.category}
                    onChange={updateField}
                    placeholder="e.g. Web Development"
                    required
                  />
                </label>

                <label className="admin-project-field">
                  Course *
                  <input
                    name="course"
                    value={form.course}
                    onChange={updateField}
                    placeholder="e.g. Computer Science"
                    required
                  />
                </label>

                <label className="admin-project-field">
                  Difficulty Level *
                  <select
                    name="level"
                    value={form.level}
                    onChange={updateField}
                    required
                  >
                    <option value="">Select difficulty</option>
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </label>

                <label className="admin-project-field">
                  Project Owner *
                  <input
                    name="owner"
                    value={form.owner}
                    onChange={updateField}
                    placeholder="Enter team or owner name"
                    required
                  />
                </label>

                <label className="admin-project-field">
                  Number of Contributors *
                  <input
                    type="number"
                    name="contributors"
                    min="1"
                    step="1"
                    value={form.contributors}
                    onChange={updateField}
                    required
                  />
                </label>

              </div>
            </section>

            {/* PROJECT DETAILS */}

            <section
              id="project-details"
              className="admin-project-form-section"
            >
              <div className="admin-project-form-section-heading">
                <ListChecks size={19} />
                <h2>Project Details</h2>
              </div>

              <div className="admin-project-form-grid">

                <label className="admin-project-field full">
                  Short Description *
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={updateField}
                    placeholder="Write a concise project description"
                    rows={3}
                    required
                  />
                </label>

                <label className="admin-project-field full">
                  Public Description
                  <textarea
                    name="publicDescription"
                    value={form.publicDescription}
                    onChange={updateField}
                    placeholder="Description displayed in public project listings"
                    rows={3}
                  />
                </label>

                <label className="admin-project-field full">
                  Full Project Description
                  <textarea
                    name="detailsDescription"
                    value={form.detailsDescription}
                    onChange={updateField}
                    placeholder="Provide the full project description"
                    rows={5}
                  />
                </label>

                <label className="admin-project-field">
                  Project Objectives
                  <textarea
                    name="objectives"
                    value={form.objectives}
                    onChange={updateField}
                    placeholder={"Enter each objective on a new line"}
                    rows={5}
                  />
                </label>

                <label className="admin-project-field">
                  Key Features
                  <textarea
                    name="keyFeatures"
                    value={form.keyFeatures}
                    onChange={updateField}
                    placeholder={"Enter each feature on a new line"}
                    rows={5}
                  />
                </label>

                <label className="admin-project-field full">
                  Technologies Used
                  <textarea
                    name="technologies"
                    value={form.technologies}
                    onChange={updateField}
                    placeholder={"React\nNode.js\nMongoDB"}
                    rows={3}
                  />
                  <small>
                    Enter each technology on a separate line.
                  </small>
                </label>

                <label className="admin-project-field full">
                  Keywords
                  <input
                    name="keywords"
                    value={form.keywords}
                    onChange={updateField}
                    placeholder="Enter keywords separated by commas"
                  />
                </label>

              </div>
            </section>

            {/* MEDIA AND UPLOADS */}

            <section
              id="media-uploads"
              className="admin-project-form-section"
            >
              <div className="admin-project-form-section-heading">
                <ImageIcon size={19} />
                <h2>Media & Uploads</h2>
              </div>

              <div className="admin-project-form-grid">

                <label className="admin-project-field full">
                  Project Thumbnail
                  <input
                    type="file"
                    name="thumbnailName"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={updateFile}
                  />

                  {form.thumbnailName && (
                    <small>
                      Selected: {form.thumbnailName}
                    </small>
                  )}
                </label>

                <label className="admin-project-field full">
                  Project File / Downloadable Resource
                  <input
                    type="file"
                    name="resourceName"
                    accept=".zip,.pdf,.doc,.docx,.ppt,.pptx"
                    onChange={updateFile}
                  />

                  {form.resourceName && (
                    <small>
                      Selected: {form.resourceName}
                    </small>
                  )}
                </label>

              </div>

              <div className="admin-project-publication">
                <h3>Publication Settings</h3>

                <label className="admin-project-publish-option">
                  <input
                    type="checkbox"
                    name="published"
                    checked={form.published}
                    onChange={updateField}
                  />

                  <span>
                    <strong>Publish Project</strong>
                    <small>
                      Published projects are visible in the
                      student-facing catalogue.
                    </small>
                  </span>
                </label>
              </div>
            </section>

            {error && (
              <p
                className="admin-project-form-error"
                role="alert"
              >
                {error}
              </p>
            )}

            {/* FORM ACTIONS */}

            <div className="admin-project-form-actions">

              <Link to="/admin/projects">
                Cancel
              </Link>

              <button
                type="submit"
                disabled={saving}
              >
                <Save size={17} />
                {saving
                  ? "Saving..."
                  : isEdit
                    ? "Save Changes"
                    : "Create Project"}
              </button>

            </div>

          </form>
        </div>
      </main>
    </div>
  );
}

export default ProjectForm;