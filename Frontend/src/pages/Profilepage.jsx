import React, { useState, useEffect } from "react";
import { useAuth } from "../context/Authcontext";

function ProfilePage() {
  const [profileData, setProfileData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const { token } = useAuth();
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await fetch("http://localhost:3000/Profile", {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error("Failed to fetch profile data");
        }

        const data = await response.json();
        setProfileData(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };
    fetchProfile();
  }, [token]);

  if (isLoading) {
    return <div className="text-center mt-10">Loading...</div>;
  }
  if (error) {
    return <div className="text-center mt-10 text-red-500">{error}</div>;
  }
  if (!profileData) {
    return <div className="text-center mt-10">No profile data found</div>;
  }

  const { user, stats, recentOrders } = profileData;
  return (
    <div className="container mx-auto p-6">
      <h1 className="text-3xl font-bold text-green-800 mb-6">
        Welcome, {user.name}!
      </h1>

      {/* Stats Section */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold text-gray-800">
            Saved Food Items
          </h3>
          <p className="text-2xl font-bold text-green-700 mt-2">
            {stats.savedFoodItems}
          </p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold text-gray-800">Total Orders</h3>
          <p className="text-2xl font-bold text-green-700 mt-2">
            {stats.totalOrders}
          </p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold text-gray-800">
            Active Deliveries
          </h3>
          <p className="text-2xl font-bold text-green-700 mt-2">
            {stats.activeDeliveries}
          </p>
        </div>
      </div>

      {/* Recent Orders Section */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-xl font-semibold text-gray-800 mb-4">
          Recent Orders
        </h3>
        <div>
          {recentOrders.map((order, index) => (
            <div
              key={index}
              className="flex justify-between text-gray-600 mb-2"
            >
              <span>{order.itemname}</span>
              <span>{new Date(order.date).toLocaleDateString()}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default ProfilePage;
