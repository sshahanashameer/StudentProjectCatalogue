// ==========================================
// 1. IMPORTS
// ==========================================
import { useParams, Navigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

import ProjectForm from "./ProjectForm";
import api, { normalizeProject } from "../../services/api";

// ==========================================
// 2. MAIN COMPONENT
// ==========================================
function EditProject() {
  const { projectId } = useParams();

  const { data: project = null, isLoading } = useQuery({
    queryKey: ["admin-project", projectId],
    queryFn: async () => {
      const res = await api.get(`/projects/${projectId}`);
      return normalizeProject(res.data?.data?.project);
    },
    enabled: Boolean(projectId),
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#EBE6DB] text-[#244B3D]">
        Loading project details...
      </div>
    );
  }

  if (!project) {
    return <Navigate to="/admin/projects" replace />;
  }

  return <ProjectForm mode="edit" project={project} />;
}

// ==========================================
// 3. EXPORTS
// ==========================================
export default EditProject;
