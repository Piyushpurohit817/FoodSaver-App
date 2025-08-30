import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/Authcontext";

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    logout();
    navigate("/Login");
  };

  return (
    <header className="bg-gradient-to-r from-green-600 to-yellow-500 text-white py-4 shadow-lg">
      <div className="container mx-auto px-6 flex justify-between items-center">
        <Link to="/" className="text-3xl font-bold tracking-wide">
          FoodSaver
        </Link>
        <nav className="flex items-center space-x-6">
          <Link to="/" className="text-lg font-medium hover:text-yellow-200">
            Home
          </Link>
          <Link
            to="/Donate"
            className="text-lg font-medium hover:text-yellow-200"
          >
            Donate
          </Link>
          <Link
            to="/Orders"
            className="text-lg font-medium hover:text-yellow-200"
          >
            Order
          </Link>

          {user ? (
            // If user is logged in, show these links
            <>
              <span className="text-lg font-semibold">
                Welcome, {user.name}
              </span>
              <Link
                to="/Profile"
                className="px-4 py-2 bg-white text-green-600 rounded-full font-medium hover:bg-yellow-100"
              >
                Profile
              </Link>
              <button
                onClick={handleLogout}
                className="px-4 py-2 bg-white text-green-600 rounded-full font-medium hover:bg-yellow-100"
              >
                Logout
              </button>
            </>
          ) : (
            // If user is not logged in, show these links
            <>
              <Link
                to="/Login"
                className="px-4 py-2 bg-white text-green-600 rounded-full font-medium hover:bg-yellow-100"
              >
                Login
              </Link>
              <Link
                to="/Register"
                className="px-4 py-2 bg-white text-green-600 rounded-full font-medium hover:bg-yellow-100"
              >
                Register
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
