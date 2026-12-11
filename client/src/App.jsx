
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


import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminRoute from "./components/admin/AdminRoute";
import ReviewAccessRequests from "./pages/admin/ReviewAccessRequests";
import AdminRequestDetails from "./pages/admin/RequestDetails";
import ManageProjects from "./pages/admin/ManageProjects";
import AddProject from "./pages/admin/AddProject";
import EditProject from "./pages/admin/EditProject";
import ManageStudents from "./pages/admin/ManageStudents";
import StudentDetails from "./pages/admin/StudentDetails";
import AdminNotifications from "./pages/admin/AdminNotifications";
import AdminSettings from "./pages/admin/AdminSettings";
import AdminProjectDetails from "./pages/admin/ProjectDetails";

import About from "./pages/About";
import Contact from "./pages/Contact";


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
  path="/admin/dashboard"
  element={
    <AdminRoute>
      <AdminDashboard />
    </AdminRoute>
  }
/>
<Route
  path="/admin/requests"
  element={
    <AdminRoute>
      <ReviewAccessRequests />
    </AdminRoute>
  }
/>
<Route
  path="/admin/projects"
  element={
    <AdminRoute>
      <ManageProjects />
    </AdminRoute>
  }
/>
<Route
  path="/admin/projects/add"
  element={
    <AdminRoute>
      <AddProject />
    </AdminRoute>
  }
/>

<Route
  path="/admin/projects/edit/:projectId"
  element={
    <AdminRoute>
      <EditProject />
    </AdminRoute>
  }
/>
<Route
  path="/admin/students"
  element={
    <AdminRoute>
      <ManageStudents />
    </AdminRoute>
  }
/>
<Route
  path="/admin/students/:studentId"
  element={
    <AdminRoute>
      <StudentDetails />
    </AdminRoute>
  }
/>
<Route
  path="/admin/notifications"
  element={
    <AdminRoute>
      <AdminNotifications />
    </AdminRoute>
  }
/>
<Route
  path="/admin/settings"
  element={
    <AdminRoute>
      <AdminSettings />
    </AdminRoute>
  }
/>
<Route
  path="/admin/projects/:projectId"
  element={
    <AdminRoute>
      <AdminProjectDetails />
    </AdminRoute>
  }
/>
<Route
  path="/admin/requests/:requestId"
  element={
    <AdminRoute>
      <AdminRequestDetails />
    </AdminRoute>
  }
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
  element={<About />}
/>

<Route
  path="/contact"
  element={<Contact />}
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
