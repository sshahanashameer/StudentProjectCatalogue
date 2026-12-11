
import { Navigate } from "react-router-dom";

function AdminRoute({ children }) {
  const isAdminLoggedIn =
    localStorage.getItem("adminSession") === "active";

  if (!isAdminLoggedIn) {
    return <Navigate to="/admin" replace />;
  }

  return children;
}

export default AdminRoute;
