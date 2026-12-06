
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Link,
  useLocation,
} from "react-router-dom";

import { useLayoutEffect } from "react";

import Landing from "./pages/Landing";
import Login from "./pages/auth/Login";
import Signup from "./pages/auth/Signup";
import AdminLogin from "./pages/admin/AdminLogin";

import StudentDashboard from "./pages/student/StudentDashboard";
import StudentBrowseProjects from "./pages/student/BrowseProjects";
import MyRequests from "./pages/student/MyRequests";
import MyProjects from "./pages/student/MyProjects";
import RequestDetails from "./pages/student/RequestDetails";
import RequestAccess from "./pages/student/RequestAccess";
import DownloadHistory from "./pages/student/DownloadHistory";
import AccessibleProjectDetails from "./pages/student/AccessibleProjectDetails";

import PublicBrowseProjects from "./pages/BrowseProjects";
import ProjectDetails from "./pages/ProjectDetails";

import InformationFooter from "./components/layout/InformationFooter";

// Reset scroll position whenever the route changes.
function ScrollToTop() {
  const { pathname } = useLocation();

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

// Protect student-only pages using the frontend demo session.
function StudentRoute({ children }) {
  const isStudentLoggedIn =
    localStorage.getItem("studentSession") === "active";

  return isStudentLoggedIn
    ? children
    : <Navigate to="/login" replace />;
}

// Temporary placeholder for pages not yet implemented.
function PlaceholderPage({ pageName }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center">

      <h1 className="text-3xl font-bold">
        {pageName}
      </h1>

      <p className="mt-3 text-sm">
        This page has not been implemented yet.
      </p>

      <Link
        to="/student/dashboard"
        className="mt-6 text-[#244B3D] underline"
      >
        Return to Dashboard
      </Link>

    </div>
  );
}

function App() {
  return (
    <BrowserRouter>

      <ScrollToTop />

      <Routes>

        {/* PUBLIC ROUTES */}

        <Route
          path="/"
          element={<Landing />}
        />

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/signup"
          element={<Signup />}
        />

        <Route
          path="/admin"
          element={<AdminLogin />}
        />

        <Route
          path="/projects"
          element={<PublicBrowseProjects />}
        />

        <Route
          path="/projects/:projectId"
          element={<ProjectDetails />}
        />

        {/* STUDENT DASHBOARD */}

        <Route
          path="/student/dashboard"
          element={
            <StudentRoute>
              <StudentDashboard />
            </StudentRoute>
          }
        />

        {/* STUDENT PROJECT BROWSING */}

        <Route
          path="/student/browse-projects"
          element={
            <StudentRoute>
              <StudentBrowseProjects />
            </StudentRoute>
          }
        />

        {/* REQUEST PROJECT ACCESS */}

        <Route
          path="/student/request-access/:projectId"
          element={
            <StudentRoute>
              <RequestAccess />
            </StudentRoute>
          }
        />

        {/* MY REQUESTS */}

        <Route
          path="/student/requests"
          element={
            <StudentRoute>
              <MyRequests />
            </StudentRoute>
          }
        />

        {/* REQUEST DETAILS */}

        <Route
          path="/student/requests/:requestId"
          element={
            <StudentRoute>
              <RequestDetails />
            </StudentRoute>
          }
        />

        {/* MY PROJECTS */}

        <Route
          path="/student/projects"
          element={
            <StudentRoute>
              <MyProjects />
            </StudentRoute>
          }
        />

        {/* ACCESSIBLE PROJECT DETAILS */}

        <Route
          path="/student/projects/:projectId"
          element={
            <StudentRoute>
              <AccessibleProjectDetails />
            </StudentRoute>
          }
        />

        {/* DOWNLOAD HISTORY */}

        <Route
          path="/student/download-history"
          element={
            <StudentRoute>
              <DownloadHistory />
            </StudentRoute>
          }
        />

        {/* NOTIFICATIONS */}

        <Route
          path="/student/notifications"
          element={
            <StudentRoute>
              <PlaceholderPage pageName="Notifications" />
            </StudentRoute>
          }
        />

        {/* INFORMATION ROUTES */}

        <Route
          path="/about"
          element={
            <PlaceholderPage pageName="About" />
          }
        />

        <Route
          path="/contact"
          element={
            <PlaceholderPage pageName="Contact" />
          }
        />

        {/* UNKNOWN ROUTES */}

        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />

      </Routes>

      {/* ONE CENTRALIZED FOOTER */}
      <InformationFooter />

    </BrowserRouter>
  );
}

export default App;
