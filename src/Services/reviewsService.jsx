const BASE_URL = "https://tiles-backend-ecommerce.onrender.com/api";

export const getAllReviews = async (page = 1, token) => {
  try {
    console.log("🔍 Fetching reviews | page:", page, "| token:", token ? "present" : "MISSING");

    const response = await fetch(
      `${BASE_URL}/admin/reviews/admin/all?page=${page}&limit=20`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );

    console.log("📡 Response status:", response.status);

    const data = await response.json();
    console.log("📦 Response data:", data);

    if (!response.ok) {
      throw new Error(data.message || `Server error: ${response.status}`);
    }

    return data;
  } catch (error) {
    console.error("❌ getAllReviews error:", error.message);
    throw error;
  }
};

export const deleteReview = async (reviewId, token) => {
  try {
    console.log("🗑️ Deleting review:", reviewId);

    const response = await fetch(
      `${BASE_URL}/admin/reviews/${reviewId}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );

    const data = await response.json();
    console.log("📦 Delete response:", data);

    if (!response.ok) {
      throw new Error(data.message || `Server error: ${response.status}`);
    }

    return data;
  } catch (error) {
    console.error("❌ deleteReview error:", error.message);
    throw error;
  }
};