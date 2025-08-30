import React, { useState, useEffect, useCallback } from "react";
import { useAuth } from "../context/Authcontext";
import { useNavigate } from "react-router-dom";

function Checkoutpage() {
  const [orderDetails, setOrderDetails] = useState(null);
  const [formData, setFormData] = useState({
    address: "",
    paymentMethod: "card",
  });
  const [couponCode, setCouponCode] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const { token } = useAuth();
  const navigate = useNavigate();

  const fetchCheckoutDetails = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await fetch("http://localhost:3000/checkout", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.message || "Failed to fetch checkout details.");
      }
      const data = await response.json();
      setOrderDetails(data);
      setCouponCode(data.couponCode || "");
    } catch (err) {
      setError(err.message);
      // If cart is empty, redirect
      if (err.message.includes("Cart is empty")) {
        setTimeout(() => navigate("/Orders"), 2000);
      }
    } finally {
      setIsLoading(false);
    }
  }, [token, navigate]);

  useEffect(() => {
    fetchCheckoutDetails();
  }, [fetchCheckoutDetails]);

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(
        "http://localhost:3000/checkout/apply-coupon",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ coupon: couponCode }),
        }
      );
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      setOrderDetails((prevdetails) => ({ ...prevdetails, ...data }));
      alert(data.message);
    } catch (err) {
      alert(`Error: ${err.message}`);
    }
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setIsPlacingOrder(true);
    setError("");
    setSuccess("");
    try {
      const response = await fetch("http://localhost:3000/checkout/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      setSuccess(`Order placed successfully! Order ID: ${data.orderId}`);
      setTimeout(() => navigate("/"), 3000);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsPlacingOrder(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  if (isLoading)
    return <div className="text-center mt-10">Loading Checkout...</div>;
  if (error)
    return (
      <div className="text-center mt-10 p-4 bg-red-100 text-red-700 rounded">
        {error}
      </div>
    );
  if (success)
    return (
      <div className="text-center mt-10 p-4 bg-green-100 text-green-700 rounded">
        {success}
      </div>
    );
  if (!orderDetails) return null;

  return (
    <div className="min-h-screen bg-gray-100 py-10 px-4">
      <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg flex flex-col md:flex-row">
        {/* Order Summary */}
        <div className="w-full md:w-1/2 p-6 border-b md:border-b-0 md:border-r">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">
            Order Summary
          </h2>
          {orderDetails.cartItems.map((item) => (
            <div
              key={item.donationId._id}
              className="flex justify-between mb-2"
            >
              <span>
                {item.donationId.foodDetails.itemname} x {item.quantity}
              </span>
              <span>
                ₹
                {(
                  parseFloat(item.donationId.foodDetails.price) * item.quantity
                ).toFixed(2)}
              </span>
            </div>
          ))}
          <div className="border-t pt-4 mt-4 space-y-2">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>₹{orderDetails.subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Delivery Fee</span>
              <span>₹{orderDetails.deliveryFee.toFixed(2)}</span>
            </div>
            {orderDetails.discount > 0 && (
              <div className="flex justify-between text-green-600">
                <span>Discount ({orderDetails.couponCode})</span>
                <span>-₹{orderDetails.discount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between font-bold text-lg mt-2">
              <span>Total</span>
              <span>₹{orderDetails.total.toFixed(2)}</span>
            </div>
          </div>
          <form onSubmit={handleApplyCoupon} className="mt-6">
            <input
              type="text"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              placeholder="Enter Coupon Code"
              className="w-full p-2 border rounded-md mb-2"
            />
            <button
              type="submit"
              className="w-full bg-green-500 text-white py-2 rounded-md hover:bg-green-600"
            >
              Apply Coupon
            </button>
          </form>
        </div>

        {/* Payment and Delivery Form */}
        <div className="w-full md:w-1/2 p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">
            Complete Your Order
          </h2>
          <form onSubmit={handlePlaceOrder}>
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-700 mb-2">
                Delivery Address
              </h3>
              <input
                type="text"
                name="address"
                value={formData.address}
                onChange={handleChange}
                placeholder="Enter your full delivery address"
                required
                className="w-full p-2 border rounded-md"
              />
            </div>
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-700 mb-2">
                Payment Method
              </h3>
              <div className="space-y-2">
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="card"
                    checked={formData.paymentMethod === "card"}
                    onChange={handleChange}
                    className="mr-2"
                  />
                  Credit/Debit Card
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="upi"
                    checked={formData.paymentMethod === "upi"}
                    onChange={handleChange}
                    className="mr-2"
                  />
                  UPI
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="cod"
                    checked={formData.paymentMethod === "cod"}
                    onChange={handleChange}
                    className="mr-2"
                  />
                  Cash on Delivery
                </label>
              </div>
            </div>
            <button
              type="submit"
              disabled={isPlacingOrder}
              className="w-full bg-yellow-500 text-white py-3 rounded-md hover:bg-yellow-600 font-semibold disabled:opacity-50"
            >
              {isPlacingOrder
                ? "Placing Order..."
                : `Place Order (₹${orderDetails.total.toFixed(2)})`}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Checkoutpage;
