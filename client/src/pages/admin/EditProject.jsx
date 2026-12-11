
import { useMemo } from "react";
import { useParams, Navigate } from "react-router-dom";

import ProjectForm from "./ProjectForm";
import seedProjects from "../../data/Projects";

const STORAGE_KEY = "adminManagedProjects";

function getProjects() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved !== null) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (error) {
    console.error("Could not load projects:", error);
  }

  return seedProjects.map((project) => ({
    ...project,
    published: project.published !== false,
  }));
}

function EditProject() {
  const { projectId } = useParams();

  const project = useMemo(
    () => getProjects().find((item) => item.id === projectId),
    [projectId]
  );

  if (!project) {
    return <Navigate to="/admin/projects" replace />;
  }

  return <ProjectForm mode="edit" project={project} />;
}

export default EditProject;
