import { Navigate } from "react-router-dom";
import { getAuthToken, getStoredUser } from "../../services/api";

function AdminRoute({ children }) {
  const token = getAuthToken();
  const user = getStoredUser();
  const isAdminLoggedIn = Boolean(token && user?.role === "Admin");

  if (!isAdminLoggedIn) {
    return <Navigate to="/admin" replace />;
  }

  return children;
}

export default AdminRoute;
