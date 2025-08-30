import React, { useState, useEffect } from "react";
import { useAuth } from "../context/Authcontext";
import { useNavigate } from "react-router-dom";

function Donatepage() {
  const [formData, setFormData] = useState({
    itemname: "",
    quantity: "",
    expiryDate: "",
    expiryTime: "",
    price: "",
    address: "",
    info: "",
  });

  const [files, setFiles] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const { token } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    setFiles(e.target.files);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    setSuccess("");

    const data = new FormData();

    for (const key in formData) {
      data.append(key, formData[key]);
    }

    for (let i = 0; i < files.length; i++) {
      data.append("images", files[i]);
    }
    try {
      const response = await fetch("http://localhost:3000/Donate", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: data,
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Failed to submit donation");
      }
      setSuccess(result.message);
    } catch (error) {
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  };
  return (
    <div className="container mx-auto p-6 max-w-2xl">
      <h2 className="text-3xl font-bold text-green-800 mb-6 text-center">
        Donate Food
      </h2>
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-xl shadow-xl p-8 space-y-6"
      >
        {success && (
          <div className="p-3 bg-green-100 text-green-800 rounded text-center">
            {success}
          </div>
        )}
        {error && (
          <div className="p-3 bg-red-100 text-red-800 rounded text-center">
            {error}
          </div>
        )}

        <div>
          <label
            htmlFor="itemname"
            className="block text-xl font-semibold text-green-800 mb-2"
          >
            Food Name
          </label>
          <input
            type="text"
            id="itemname"
            name="itemname"
            onChange={handleChange}
            required
            className="w-full px-4 py-3 border-2 rounded-lg"
          />
        </div>

        <div>
          <label
            htmlFor="quantity"
            className="block text-xl font-semibold text-green-800 mb-2"
          >
            Quantity (e.g., servings or kg)
          </label>
          <input
            type="text"
            id="quantity"
            name="quantity"
            onChange={handleChange}
            required
            className="w-full px-4 py-3 border-2 rounded-lg"
          />
        </div>

        <div>
          <label className="block text-xl font-semibold text-green-800 mb-2">
            Food Image(s)
          </label>
          <input
            type="file"
            name="images"
            onChange={handleFileChange}
            multiple
            className="w-full file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-green-50 file:text-green-700 hover:file:bg-green-100"
          />
        </div>

        <div className="flex space-x-4">
          <div className="w-1/2">
            <label
              htmlFor="expiryDate"
              className="block text-xl font-semibold text-green-800 mb-2"
            >
              Expiry Date
            </label>
            <input
              type="date"
              id="expiryDate"
              name="expiryDate"
              onChange={handleChange}
              required
              className="w-full px-4 py-3 border-2 rounded-lg"
            />
          </div>
          <div className="w-1/2">
            <label
              htmlFor="expiryTime"
              className="block text-xl font-semibold text-green-800 mb-2"
            >
              Expiry Time
            </label>
            <input
              type="time"
              id="expiryTime"
              name="expiryTime"
              onChange={handleChange}
              required
              className="w-full px-4 py-3 border-2 rounded-lg"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="price"
            className="block text-xl font-semibold text-green-800 mb-2"
          >
            Price (₹)
          </label>
          <input
            type="number"
            id="price"
            name="price"
            onChange={handleChange}
            required
            className="w-full px-4 py-3 border-2 rounded-lg"
          />
        </div>

        <div>
          <label
            htmlFor="address"
            className="block text-xl font-semibold text-green-800 mb-2"
          >
            Pickup Address
          </label>
          <input
            type="text"
            id="address"
            name="address"
            onChange={handleChange}
            required
            className="w-full px-4 py-3 border-2 rounded-lg"
          />
        </div>

        <div>
          <label
            htmlFor="info"
            className="block text-xl font-semibold text-green-800 mb-2"
          >
            Details / Info
          </label>
          <textarea
            id="info"
            name="info"
            onChange={handleChange}
            required
            className="w-full px-4 py-3 border-2 rounded-lg h-24"
          ></textarea>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-gradient-to-r from-green-600 to-yellow-500 text-white px-6 py-4 rounded-lg font-bold text-xl shadow-lg hover:shadow-xl transition duration-300 disabled:opacity-50"
        >
          {isLoading ? "Submitting..." : "Submit Donation"}
        </button>
      </form>
    </div>
  );
}

export default Donatepage;
