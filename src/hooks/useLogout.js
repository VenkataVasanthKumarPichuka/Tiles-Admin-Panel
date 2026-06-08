import { useNavigate } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";

const BASE_URL = "https://tiles-backend-ecommerce.onrender.com/api/admin";

export const useLogout = () => {
  const navigate = useNavigate();

  const logout = async () => {
    try {
      const token = localStorage.getItem("adminToken");
      if (token) {
        await axios.post(
          `${BASE_URL}/logout`,
          {},
          { headers: { Authorization: `Bearer ${token}` } }
        );
      }
    } catch (err) {
      // Even if the API call fails, still clear local storage and redirect
      console.warn("Logout API error:", err.message);
    } finally {
      localStorage.removeItem("adminToken");
      localStorage.removeItem("adminInfo");
      toast.success("Logged out successfully!");
      navigate("/login", { replace: true });
    }
  };

  return { logout };
};