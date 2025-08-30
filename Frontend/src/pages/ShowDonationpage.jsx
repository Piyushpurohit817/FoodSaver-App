import React, { useState, useEffect } from "react";
import { useAuth } from "../context/Authcontext";

function ShowDonationpage() {
  const [showDonation, setShowDonation] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [notification, setNotification] = useState("");

  const { user, token } = useAuth();

  useEffect(() => {
    const fetchDonations = async () => {
      try {
        const response = await fetch("http://localhost:3000/Orders");
        if (!response.ok) {
          throw new Error("Failed to fetch donations");
        }
        const data = await response.json();
        setShowDonation(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };
    fetchDonations();
  }, []);

  const handleAddToCart = async (donationId) => {
    if (!user) {
      alert("Please login to add items to your cart");
      return
    }

    setNotification("");

    try {
      const response = await fetch(
        `http://localhost:3000/add-to-cart/${donationId}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Failed to add item to cart");
      }
      setNotification("Successfully added item to cart");
    } catch (err) {
      setNotification(`Error:${err.message}`);
    }
  };

  if (isLoading)
    return <div className="text-center mt-10">Loading donations...</div>;
  if (error)
    return <div className="text-center mt-10 text-red-500">{error}</div>;

  return (
    <div className="container mx-auto px-6 py-12">
      <h2 className="text-4xl font-bold text-green-800 mb-10 text-center">
        Available Food Donations
      </h2>

      {notification && (
        <div className="text-center p-3 mb-6 bg-blue-100 text-blue-800 rounded">
          {notification}
        </div>
      )}

      {showDonation.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {showDonation.map((donation) => (
            <div
              key={donation._id}
              className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition duration-300"
            >
              <img
                src={`http://localhost:3000/${
                  donation.foodDetails.images[0] || "images/default-food.jpg"
                }`}
                alt={donation.foodDetails.itemname}
                className="w-full h-48 object-cover"
              />
              <div className="p-4">
                <h3 className="text-xl font-semibold">
                  {donation.foodDetails.itemname || "Not specified"}
                </h3>
                <p className="text-gray-700">
                  Quantity: {donation.foodDetails.quantity}
                </p>
                <p className="text-gray-700">
                  Price: ₹{donation.foodDetails.price}
                </p>
                <p className="text-gray-700">
                  Expiry:{" "}
                  {new Date(donation.foodDetails.expirydate).toLocaleString()}
                </p>
                <p className="text-gray-700">Location: {donation.location}</p>
                <p className="text-gray-700">
                  Donor:{" "}
                  {donation.donorId ? donation.donorId.name : "Anonymous"}
                </p>

                {user && (
                  <button
                    onClick={() => handleAddToCart(donation._id)}
                    className="mt-4 w-full bg-gradient-to-r from-green-600 to-yellow-500 text-white px-6 py-3 rounded-lg font-semibold text-lg shadow-md hover:shadow-xl transition duration-300"
                  >
                    Add to Cart
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-center text-gray-700 text-xl">
          No donations available at the moment.
        </p>
      )}
    </div>
  );
}

export default ShowDonationpage;
