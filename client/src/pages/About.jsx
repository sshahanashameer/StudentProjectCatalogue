import { Link } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import "./About.css";

function About() {
  return (
    <div className="about-page">
      <Navbar variant="public" activePage="about" />

      <main className="about-main">

        {/* PAGE INTRODUCTION */}

        <section className="about-hero">
          <h1>About Student Projects</h1>

          <p>
            A central place to discover, explore and access
            student-built projects.
          </p>
        </section>

        {/* OUR PURPOSE */}

        <section className="about-purpose">
          <h2>Our Purpose</h2>

          <p>
            We help students discover academic projects, understand
            the work behind them,
            <br className="about-desktop-break" />
            and request access to useful resources through a
            transparent approval process.
          </p>
        </section>

        {/* PLATFORM FEATURES */}

        <section className="about-features">

          <article className="about-feature-card">
            <h2>Discover</h2>

            <p>
              Explore projects across courses and technologies.
            </p>
          </article>

          <article className="about-feature-card">
            <h2>Request</h2>

            <p>
              Submit a clear request for project access.
            </p>
          </article>

          <article className="about-feature-card">
            <h2>Learn</h2>

            <p>
              Use approved resources to support your learning.
            </p>
          </article>

        </section>

        {/* EXPLORE PROJECTS */}

        <div className="about-explore">
          <Link to="/projects">
            Explore Projects
          </Link>
        </div>

      </main>
    </div>
  );
}

export default About;