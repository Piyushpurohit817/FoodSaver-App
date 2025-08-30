import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";

function HomePage() {
  const [deals, setDeals] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDeals = async () => {
      try {
        const response = await fetch("http://localhost:3000/api/deals");
        const data = await response.json();
        setDeals(data);
      } catch (error) {
        console.error("Failed to fetch deals:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchDeals();
  }, []);

  const handleContactSubmit = (e) => {
    e.preventDefault();
    alert("Thank you for your message!");
    e.target.reset();
  };

  return (
    <main className="container mx-auto px-6 py-12">
      {/* Hero Section */}
      <section className="text-center mb-16">
        <h2 className="text-5xl font-bold text-green-800 mb-4">
          Save Food, Savor Deals
        </h2>
        <p className="text-xl text-gray-700 mb-6">
          Discover delicious meals at unbeatable prices with FoodSaver. Order
          now and reduce food waste!
        </p>
        <Link
          to="/Orders"
          className="inline-block bg-gradient-to-r from-green-600 to-yellow-500 text-white px-8 py-3 rounded-lg font-semibold text-xl shadow-lg hover:shadow-xl transition duration-300"
        >
          Explore Menu
        </Link>
      </section>

      {/* About Section */}
      <section className="mb-16">
        <h2 className="text-4xl font-bold text-green-800 mb-6 text-center">
          About FoodSaver
        </h2>
        <div className="bg-white rounded-xl shadow-xl p-8 max-w-3xl mx-auto">
          <p className="text-lg text-gray-700">
            FoodSaver connects you with surplus food from local restaurants at
            discounted prices, helping reduce waste while you can donate or
            enjoy tasty meals.
          </p>
        </div>
      </section>

      {/* Today's Deals Section */}
      <section className="mb-16">
        <h2 className="text-4xl font-bold text-green-800 mb-6 text-center">
          Today's Deals
        </h2>
        {isLoading ? (
          <p className="text-center">Loading deals...</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {deals.map((deal) => (
              <div
                key={deal._id}
                className="bg-white rounded-xl shadow-md p-4 hover:shadow-lg transition duration-300"
              >
                <img
                  src={deal.image}
                  alt={deal.name}
                  className="w-full h-40 object-cover rounded-t-xl"
                />
                <h3 className="text-xl font-semibold text-green-800 mt-2">
                  {deal.name}
                </h3>
                <p className="text-gray-600">{deal.description}</p>
                <p className="text-xl font-bold text-yellow-600 mt-2">
                  ₹{deal.price}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Contact Section */}
      <section className="mb-12">
        <h2 className="text-4xl font-bold text-green-800 mb-6 text-center">
          Get in Touch
        </h2>
        <div className="bg-white rounded-xl shadow-xl p-8 max-w-3xl mx-auto">
          <form onSubmit={handleContactSubmit} className="space-y-4">
            <input
              type="text"
              name="name"
              placeholder="Your Name"
              required
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            />
            <input
              type="email"
              name="email"
              placeholder="Your Email"
              required
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            />
            <textarea
              name="message"
              placeholder="Your Message"
              required
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 h-24"
            ></textarea>
            <button
              type="submit"
              className="w-full bg-gradient-to-r from-green-600 to-yellow-500 text-white px-6 py-3 rounded-lg font-semibold text-xl shadow-lg hover:shadow-xl transition duration-300"
            >
              Send Message
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}

export default HomePage;
