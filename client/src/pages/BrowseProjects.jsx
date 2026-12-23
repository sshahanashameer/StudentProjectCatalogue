
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import ProjectCard from "../components/projects/ProjectCard";
import api, { normalizeProject } from "../services/api";
import "./BrowseProjects.css";

function BrowseProjects() {
  const [projects, setProjects] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [category, setCategory] = useState("All Categories");
  const [sortOrder, setSortOrder] = useState(
    "Sort: Newest First"
  );

  useEffect(() => {
    let active = true;
    api
      .get("/projects", { params: { limit: 50 } })
      .then((res) => {
        if (active) {
          const list = (res.data?.data?.projects || []).map(normalizeProject);
          setProjects(list);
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
    () => [...new Set(projects.map((project) => project.category).filter(Boolean))],
    [projects]
  );

  const visibleProjects = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    const filtered = projects.filter((project) => {
      const searchableContent = [
        project.title,
        project.category,
        project.publicDescription,
        project.keywords,
        ...(project.technologies || []),
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        !query || searchableContent.includes(query);

      const matchesCategory =
        category === "All Categories" ||
        project.category === category;

      return matchesSearch && matchesCategory;
    });

    if (sortOrder === "A–Z") {
      filtered.sort((a, b) =>
        a.title.localeCompare(b.title)
      );
    }

    if (sortOrder === "Oldest First") {
      filtered.reverse();
    }

    return filtered;
  }, [projects, searchTerm, category, sortOrder]);

  return (
    <div className="public-catalogue-page">

      <Navbar
        variant="public"
        activePage="projects"
      />

      <main className="public-catalogue-main">

        {/* Heading */}
        <section className="catalogue-heading">

          <h1>Explore Student Projects</h1>

          <p>
            Discover projects built by students across
            courses and technologies.
          </p>

        </section>

        {/* Search and Filters */}
        <section
          className="public-catalogue-filters"
          aria-label="Search and filter projects"
        >

          <input
            type="search"
            value={searchTerm}
            onChange={(event) =>
              setSearchTerm(event.target.value)
            }
            placeholder="Search projects..."
            aria-label="Search projects"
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
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <select
            value={sortOrder}
            onChange={(event) =>
              setSortOrder(event.target.value)
            }
            aria-label="Sort projects"
          >
            <option>Sort: Newest First</option>
            <option>Oldest First</option>
            <option>A–Z</option>
          </select>

        </section>

        {/* Public Project Cards */}
        <section
          className="public-project-grid"
          aria-label="Published projects"
        >

          {visibleProjects.length > 0 ? (
            visibleProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                description={project.publicDescription}
                variant="public"
              />
            ))
          ) : (
            <p className="catalogue-empty-state">
              No projects match your search.
            </p>
          )}

        </section>

        {/* Signup CTA */}
        <section className="public-signup-cta">

          <p>
            Create an account to request access to
            published projects.
          </p>

          <Link to="/signup">
            Sign Up to Get Started
          </Link>

        </section>

      </main>

    </div>
  );
}

export default BrowseProjects;
