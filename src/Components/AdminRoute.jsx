import { Navigate, useLocation } from "react-router-dom";

const AdminRoute = ({ children }) => {
  const location = useLocation();
  const token = localStorage.getItem("adminToken");

  // ❌ If no token → go to login
  if (!token) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // ✅ If token exists → allow access
  return children;
};

export default AdminRoute;