
import { Link } from "react-router-dom";
import "./ProjectCard.css";

function ProjectCard({
  project,
  description,
  variant = "student",
  source = variant === "public" ? "public" : "student",
}) {
  const cardDescription = description || project.description;

  const navigationState = { source };

  return (
    <article className={`catalogue-project-card ${variant}`}>

      <Link
        to={`/projects/${project.id}`}
        state={navigationState}
        className="catalogue-card-main-link"
        aria-label={`View details for ${project.title}`}
      >
        <div className="catalogue-project-preview">
          <span>PROJECT PREVIEW</span>
        </div>

        <h2>{project.title}</h2>

        <span className="catalogue-category-badge">
          {project.category}
        </span>

        <p className="catalogue-project-description">
          {cardDescription}
        </p>

        <p className="catalogue-project-technologies">
          {project.technologies.join(" · ")}
        </p>
      </Link>

      <Link
        to={`/projects/${project.id}`}
        state={navigationState}
        className="catalogue-view-details"
        aria-label={`View details for ${project.title}`}
      >
        View Details
      </Link>

    </article>
  );
}

export default ProjectCard;
