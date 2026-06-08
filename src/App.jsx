import { Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import "./App.css";

import AdminLayout from "./Components/Adminlayout";
import AdminRoute from "./Components/AdminRoute";

import Dashboard from "./Pages/Dashboard/Dashboard";
import ProductsPage from "./Pages/Products";
import CategoriesPage from "./Pages/Category";
import SubcategoriesPage from "./Pages/Subcategory";
import OrdersPage from "./Pages/Orders";
import CustomersPage from "./Pages/Customer";
import AdminReviews from "./Pages/Review/AdminReview";
import CouponsPage from "./Pages/Dashboard/Couponspage";
import Login from "./Pages/Login";

function App() {
  const token = localStorage.getItem("adminToken");

  return (
    <>
      {/* ✅ Global Toaster (keep it) */}
      <Toaster position="top-right" />

      <Routes>
        {/* ✅ Login Route */}
        <Route path="/login" element={<Login />} />

        {/* ✅ Admin Protected Routes */}
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminLayout />
            </AdminRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="products" element={<ProductsPage />} />
          <Route path="categories" element={<CategoriesPage />} />
          <Route path="subcategories" element={<SubcategoriesPage />} />
          <Route path="orders" element={<OrdersPage />} />
          <Route path="customers" element={<CustomersPage />} />
          <Route path="reviews" element={<AdminReviews />} />
          <Route path="coupons" element={<CouponsPage />} />
        </Route>

        {/* ✅ Smart Root Redirect */}
        <Route
          path="/"
          element={
            token ? <Navigate to="/admin" replace /> : <Navigate to="/login" replace />
          }
        />

        {/* ✅ Optional: Catch all unknown routes */}
        <Route
          path="*"
          element={
            token ? <Navigate to="/admin" replace /> : <Navigate to="/login" replace />
          }
        />
      </Routes>
    </>
  );
}

export default App;