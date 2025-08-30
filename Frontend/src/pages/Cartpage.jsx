import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useAuth } from "../context/Authcontext";
import { Link } from "react-router-dom";

function Cartpage() {
  const [cartItems, setCartItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const { token } = useAuth();

  const fetchCart = useCallback(async () => {
    try {
      const response = await fetch("http://localhost:3000/Cart", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) {
        throw new Error("Failed to fetch Cart");
      }
      const data = await response.json();
      setCartItems(data.cartItems || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const handleUpdateQuantity = async (itemId, action) => {
    try {
      const response = await fetch(
        "http://localhost:3000/cart/update-quantity",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ itemId, action }),
        }
      );
      if (!response.ok) throw new Error("Failed to update quantity.");
      await fetchCart();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleRemoveItem = async (itemId) => {
    try {
      const response = await fetch(
        `http://localhost:3000/cart/remove/${itemId}`,
        {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      if (!response.ok) throw new Error("Failed to remove item.");
      // Refetch the cart to show the updated state
      await fetchCart();
    } catch (err) {
      setError(err.message);
    }
  };

  // useMemo will recalculate the subtotal only when cartItems changes
  const subtotal = useMemo(() => {
    return cartItems.reduce(
      (sum, item) => sum + parseFloat(item.price) * item.quantity,
      0
    );
  }, [cartItems]);

  const deliveryFee = 50.0;
  const total = subtotal + deliveryFee;

  if (isLoading)
    return <div className="text-center mt-10">Loading Your Cart...</div>;
  if (error)
    return <div className="text-center mt-10 text-red-500">{error}</div>;

  return (
    <main className="container mx-auto p-6 max-w-4xl">
      <h2 className="text-3xl font-semibold text-gray-800 mb-6">Your Cart</h2>
      {cartItems.length > 0 ? (
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Cart Items */}
          <div className="flex-1 space-y-4">
            {cartItems.map((item) => (
              <div
                key={item.itemId}
                className="bg-white p-4 rounded-lg shadow-md flex items-center justify-between"
              >
                <div className="flex items-center space-x-4">
                  <img
                    src={`http://localhost:3000/${item.image}`}
                    alt={item.name}
                    className="w-24 h-24 object-cover rounded-md"
                  />
                  <div>
                    <p className="font-semibold text-lg">{item.name}</p>
                    <p className="text-sm text-gray-600">
                      Price: ₹{item.price}
                    </p>
                    <button
                      onClick={() => handleRemoveItem(item.itemId)}
                      className="text-red-500 hover:underline text-sm font-semibold"
                    >
                      Remove
                    </button>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <button
                    onClick={() =>
                      handleUpdateQuantity(item.itemId, "decrease")
                    }
                    className="bg-gray-200 px-3 py-1 rounded-full"
                  >
                    -
                  </button>
                  <span className="font-medium">{item.quantity}</span>
                  <button
                    onClick={() =>
                      handleUpdateQuantity(item.itemId, "increase")
                    }
                    className="bg-gray-200 px-3 py-1 rounded-full"
                  >
                    +
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="lg:w-1/3">
            <div className="bg-white p-5 rounded-lg shadow-md sticky top-4">
              <h3 className="text-xl font-semibold mb-4">Order Summary</h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>₹{subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Delivery Fee</span>
                  <span>₹{deliveryFee.toFixed(2)}</span>
                </div>
                <div className="border-t pt-2 mt-2 flex justify-between font-bold text-lg">
                  <span>Total</span>
                  <span>₹{total.toFixed(2)}</span>
                </div>
              </div>
              <Link
                to="/checkout"
                className="block text-center bg-green-500 text-white w-full py-2 rounded mt-4 hover:bg-green-600"
              >
                Proceed to Checkout
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <div className="text-center py-12 bg-white rounded-lg shadow-md">
          <p className="text-gray-600 text-lg">Your cart is empty.</p>
          <Link
            to="/Orders"
            className="text-blue-500 hover:underline mt-2 inline-block"
          >
            Browse donations
          </Link>
        </div>
      )}
    </main>
  );
}

export default Cartpage