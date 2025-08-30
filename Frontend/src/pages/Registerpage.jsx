import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

function RegisterPage() {
  const [formData, setFormData] = useState({
    usertype: "individual",
    name: "",
    businessname: "",
    businessaddress: "",
    email: "",
    password: "",
    confirmpass: "",
  });

  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (formData.password != formData.confirmpass) {
      setError("Passwords do not match");
      return;
    }
    setIsLoading(true);

    try {
      const response = await fetch("http://localhost:3000/auth/Register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await response.json();
      setIsLoading(false);
      if (!response.ok) {
        throw new Error(data.message || "Failed to register");
      }
      setMessage(data.message);
      setTimeout(() => {
        navigate("/Login");
      }, 2000);
    } catch (error) {
      setIsLoading(false);
      setError(error.message);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-red-50">
      <div className="bg-white rounded-xl shadow-2xl p-8 w-full max-w-md">
        <h2 className="text-2xl font-bold text-green-800 text-center mb-6">
          Become a FoodSaver
        </h2>

        {/* Display Messages */}
        {message && (
          <div className="text-center p-3 mb-4 bg-green-100 text-green-800 rounded">
            {message}
          </div>
        )}
        {error && (
          <div className="text-center p-3 mb-4 bg-red-100 text-red-800 rounded">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Account Type Dropdown */}
          <div>
            <label
              htmlFor="usertype"
              className="block text-lg font-semibold text-green-800 mb-2"
            >
              Account Type
            </label>
            <select
              id="usertype"
              name="usertype"
              value={formData.usertype}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 border-2 border-green-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <option value="individual">Individual</option>
              <option value="business">Hotel/Cafe/Restaurant</option>
            </select>
          </div>

          {/* Conditional Fields for Business Type */}
          {formData.usertype === "business" && (
            <>
              <div>
                <label
                  htmlFor="businessname"
                  className="block text-lg font-semibold text-green-800 mb-2"
                >
                  Restaurant Name
                </label>
                <input
                  type="text"
                  id="businessname"
                  name="businessname"
                  value={formData.businessname}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border-2 border-green-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>
              <div>
                <label
                  htmlFor="businessaddress"
                  className="block text-lg font-semibold text-green-800 mb-2"
                >
                  Restaurant Address
                </label>
                <input
                  type="text"
                  id="businessaddress"
                  name="businessaddress"
                  value={formData.businessaddress}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border-2 border-green-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>
            </>
          )}

          {/* Standard Fields */}
          <div>
            <label
              htmlFor="name"
              className="block text-lg font-semibold text-green-800 mb-2"
            >
              Full Name
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 border-2 border-green-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>
          <div>
            <label
              htmlFor="email"
              className="block text-lg font-semibold text-green-800 mb-2"
            >
              Email Address
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 border-2 border-green-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>
          <div>
            <label
              htmlFor="password"
              className="block text-lg font-semibold text-green-800 mb-2"
            >
              Password
            </label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 border-2 border-green-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>
          <div>
            <label
              htmlFor="confirmpass"
              className="block text-lg font-semibold text-green-800 mb-2"
            >
              Confirm Password
            </label>
            <input
              type="password"
              id="confirmpass"
              name="confirmpass"
              value={formData.confirmpass}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 border-2 border-green-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-gradient-to-r from-green-600 to-yellow-500 text-white px-6 py-3 rounded-lg font-semibold text-xl shadow-lg hover:shadow-xl transition duration-300 disabled:opacity-50"
          >
            {isLoading ? "Registering..." : "Register"}
          </button>
        </form>
      </div>
    </div>
  );
}
export default RegisterPage;
