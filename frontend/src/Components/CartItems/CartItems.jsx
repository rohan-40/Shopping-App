import React, { useContext, useState } from "react";
import "./CartItems.css";
import cross_icon from "../Assets/cart_cross_icon.png";
import { ShopContext } from "../../Context/ShopContext";
import { loadStripe } from "@stripe/stripe-js";
import { Elements } from "@stripe/react-stripe-js";
import CheckoutForm from "../CheckoutForm";

const CartItems = () => {
  const {
    products,
    cartItems,
    removeFromCart,
    getTotalCartAmount,
  } = useContext(ShopContext);

  const [promoCode, setPromoCode] = useState("");
  const [clientSecret, setClientSecret] = useState(null);
  const [loading, setLoading] = useState(false);
  const [rerenderTrigger, setRerenderTrigger] = useState(false); // ✅ added trigger

  const currency = "₹";

  const stripePromise = loadStripe(
    "pk_test_51REOtCPxvvPFnLdX03DofneCMl8Dw7ek9adPNulFLldKIaeO7Rg0VgqWjvFzOhGaxKowUtnws6WpTaMlnzrozMeB00uVhlmmEf"
  );

  const handleCheckout = async () => {
    const totalAmount = getTotalCartAmount();

    try {
      setLoading(true);

      const response = await fetch("http://localhost:4000/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: totalAmount * 100 }),
      });

      const orderData = await response.json();

      if (orderData.clientSecret) {
        setClientSecret(orderData.clientSecret);
      } else {
        throw new Error("Client secret not found");
      }
    } catch (error) {
      console.error("Payment Error:", error);
      alert("Something went wrong. Please try again.");
      setLoading(false);
    }
  };

  const handlePromoSubmit = () => {
    console.log(`Promo code submitted: ${promoCode}`);
  };

  return (
    <div className="cartitems">
      <div className="cartitems-format-main header-row">
        <p>Products</p>
        <p>Title</p>
        <p>Size</p>
        <p>Price</p>
        <p>Quantity</p>
        <p>Total</p>
        <p>Remove</p>
      </div>
      <hr />

      {Object.entries(cartItems).map(([key, quantity]) => {
        if (quantity > 0) {
          const parts = key.split("_");
          const id = parts[0];
          const size = parts[1] || "N/A";

          const product = products.find((p) => p.id === Number(id));
          if (!product) return null;

          return (
            <div key={key}>
              <div className="cartitems-format-main cartitems-format">
                <img
                  className="cartitems-product-icon"
                  src={`http://localhost:4000${product.image}`}
                  alt={product.name}
                />
                <p className="cartitems-product-title">{product.name}</p>
                <p className="cartitems-size-tag">{size}</p>
                <p>
                  {currency}
                  {product.new_price}
                </p>
                <button className="cartitems-quantity">{quantity}</button>
                <p>
                  {currency}
                  {product.new_price * quantity}
                </p>
                <img
                  onClick={() => {
                    removeFromCart(product.id, size);
                    setRerenderTrigger((prev) => !prev); // ✅ force re-render
                  }}
                  className="cartitems-remove-icon"
                  src={cross_icon}
                  alt="Remove"
                />
              </div>
              <hr />
            </div>
          );
        }
        return null;
      })}

      <div className="cartitems-down">
        <div className="cartitems-total">
          <h1>Cart Totals</h1>
          <div>
            <div className="cartitems-total-item">
              <p>Subtotal</p>
              <p>
                {currency}
                {getTotalCartAmount()}
              </p>
            </div>
            <hr />
            <div className="cartitems-total-item">
              <p>Shipping Fee</p>
              <p>Free</p>
            </div>
            <hr />
            <div className="cartitems-total-item">
              <h3>Total</h3>
              <h3>
                {currency}
                {getTotalCartAmount()}
              </h3>
            </div>
          </div>

          <button onClick={handleCheckout} disabled={loading}>
            {loading ? "Processing..." : "PROCEED TO CHECKOUT"}
          </button>

          {clientSecret && (
            <Elements stripe={stripePromise} options={{ clientSecret }}>
              <CheckoutForm clientSecret={clientSecret} />
            </Elements>
          )}
        </div>

        <div className="cartitems-promocode">
          <p>If you have a promo code, enter it here</p>
          <div className="cartitems-promobox">
            <input
              type="text"
              placeholder="promo code"
              value={promoCode}
              onChange={(e) => setPromoCode(e.target.value)}
            />
            <button onClick={handlePromoSubmit}>Submit</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartItems;
