
import { useEffect, useMemo, useState } from "react";
import StudentNavbar from "../../components/layout/StudentNavbar";
import ProjectCard from "../../components/projects/ProjectCard";
import api, { normalizeProject } from "../../services/api";
import "./BrowseProjects.css";

const PAGE_SIZE = 6;

function BrowseProjects() {
  const [projects, setProjects] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [category, setCategory] = useState("All Categories");
  const [course, setCourse] = useState("All Courses");
  const [technology, setTechnology] = useState("Technology");
  const [sortOrder, setSortOrder] = useState("Newest First");
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    let active = true;
    api
      .get("/projects", { params: { limit: 50 } })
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
    () => [...new Set(projects.map((project) => project.category).filter(Boolean))],
    [projects]
  );

  const courses = useMemo(
    () => [...new Set(projects.map((project) => project.course).filter(Boolean))],
    [projects]
  );

  const technologies = useMemo(
    () =>
      [
        ...new Set(
          projects.flatMap((project) => project.technologies || [])
        ),
      ].sort(),
    [projects]
  );

  // Apply all active filters.
  const filteredProjects = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    const result = projects.filter((project) => {
      const searchableContent = [
        project.title,
        project.category,
        project.description,
        project.keywords,
        ...project.technologies,
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        !query || searchableContent.includes(query);

      const matchesCategory =
        category === "All Categories" ||
        project.category === category;

      const matchesCourse =
        course === "All Courses" ||
        project.course === course;

      const matchesTechnology =
        technology === "Technology" ||
        project.technologies.includes(technology);

      return (
        matchesSearch &&
        matchesCategory &&
        matchesCourse &&
        matchesTechnology
      );
    });

    if (sortOrder === "Oldest First") {
      result.reverse();
    }

    if (sortOrder === "A–Z") {
      result.sort((a, b) =>
        a.title.localeCompare(b.title)
      );
    }

    return result;
  }, [
    projects,
    searchTerm,
    category,
    course,
    technology,
    sortOrder,
  ]);

  // Calculate pagination from actual filtered results.
  const totalPages = Math.ceil(
    filteredProjects.length / PAGE_SIZE
  );

  // Prevent an invalid page if the result count changes.
  const safeCurrentPage = Math.min(
    currentPage,
    Math.max(totalPages, 1)
  );

  const pageProjects = filteredProjects.slice(
    (safeCurrentPage - 1) * PAGE_SIZE,
    safeCurrentPage * PAGE_SIZE
  );

  // Generate pagination numbers dynamically.
  const pageNumbers =
    totalPages <= 5
      ? Array.from(
          { length: totalPages },
          (_, index) => index + 1
        )
      : safeCurrentPage <= 3
        ? [1, 2, 3, "...", totalPages]
        : safeCurrentPage >= totalPages - 2
          ? [
              1,
              "...",
              totalPages - 2,
              totalPages - 1,
              totalPages,
            ]
          : [
              1,
              "...",
              safeCurrentPage - 1,
              safeCurrentPage,
              safeCurrentPage + 1,
              "...",
              totalPages,
            ];

  function updateFilter(setter, value) {
    setter(value);
    setCurrentPage(1);
  }

  return (
    <div className="student-catalogue-page">

      <StudentNavbar active="browse" />

      <main className="student-catalogue-main">

        {/* Heading */}
        <section className="catalogue-heading">

          <h1>Explore Projects</h1>

          <p>
            Discover projects built by students across
            courses and technologies.
          </p>

        </section>

        {/* Search and Filters */}
        <section
          className="student-catalogue-filters"
          aria-label="Search and filter projects"
        >

          <input
            type="search"
            value={searchTerm}
            onChange={(event) =>
              updateFilter(setSearchTerm, event.target.value)
            }
            placeholder="Search projects by title or keyword..."
            aria-label="Search projects by title or keyword"
          />

          <select
            value={category}
            onChange={(event) =>
              updateFilter(setCategory, event.target.value)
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
            value={course}
            onChange={(event) =>
              updateFilter(setCourse, event.target.value)
            }
            aria-label="Filter by course"
          >
            <option>All Courses</option>

            {courses.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <select
            value={technology}
            onChange={(event) =>
              updateFilter(setTechnology, event.target.value)
            }
            aria-label="Filter by technology"
          >
            <option>Technology</option>

            {technologies.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <select
            value={sortOrder}
            onChange={(event) =>
              updateFilter(setSortOrder, event.target.value)
            }
            aria-label="Sort projects"
          >
            <option value="Newest First">
              Newest First
            </option>

            <option value="Oldest First">
              Oldest First
            </option>

            <option value="A–Z">
              A–Z
            </option>
          </select>

        </section>

        {/* Project Cards */}
        <section
          className="student-project-grid"
          aria-label="Student projects"
        >

          {pageProjects.length > 0 ? (
            pageProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
              />
            ))
          ) : (
            <p className="student-catalogue-empty">
              No projects match your filters.
              Try changing your search or filters.
            </p>
          )}

        </section>

        {/* Dynamic Pagination */}
        {totalPages > 1 && (
          <nav
            className="catalogue-pagination"
            aria-label="Project catalogue pages"
          >

            <button
              type="button"
              onClick={() =>
                setCurrentPage((page) =>
                  Math.max(1, page - 1)
                )
              }
              disabled={safeCurrentPage === 1}
              aria-label="Previous page"
            >
              ‹
            </button>

            {pageNumbers.map((page, index) =>
              page === "..." ? (
                <span key={`ellipsis-${index}`}>
                  ...
                </span>
              ) : (
                <button
                  type="button"
                  key={page}
                  className={
                    safeCurrentPage === page ? "active" : ""
                  }
                  onClick={() => setCurrentPage(page)}
                  aria-current={
                    safeCurrentPage === page
                      ? "page"
                      : undefined
                  }
                >
                  {page}
                </button>
              )
            )}

            <button
              type="button"
              onClick={() =>
                setCurrentPage((page) =>
                  Math.min(totalPages, page + 1)
                )
              }
              disabled={safeCurrentPage === totalPages}
              aria-label="Next page"
            >
              ›
            </button>

          </nav>
        )}

      </main>

    </div>
  );
}

export default BrowseProjects;
