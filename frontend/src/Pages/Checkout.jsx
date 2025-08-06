import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { loadStripe } from '@stripe/stripe-js';
import { Elements } from '@stripe/react-stripe-js';
import CheckoutForm from '../Components/CheckoutForm';
import { ShopContext } from '../Context/ShopContext';
import { useContext } from 'react';

const Checkout = () => {
  const { getTotalCartAmount } = useContext(ShopContext);
  const [clientSecret, setClientSecret] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Make sure to replace with your actual public Stripe key
  const stripePromise = loadStripe('pk_test_51REOtCPxvvPFnLdXtm0Bz4PIv0oi8GWyY3y8bG8x1k0aPPBVlR78iWHck8qtEk68UPlu2LlS8AI7NinRs3punG7700JqpLKtCT');  // Replace with your actual public Stripe key

  // Get total amount and fetch the clientSecret on page load
  useEffect(() => {
    const fetchPaymentIntent = async () => {
      const totalAmount = getTotalCartAmount();
      setLoading(true);

      try {
        const response = await fetch('http://localhost:4000/create-payment-intent', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ amount: totalAmount * 100 }),  // Convert amount to paise (100 paise = 1 INR)
        });

        if (!response.ok) {
          throw new Error('Failed to create payment intent.');
        }

        const data = await response.json();
        setClientSecret(data.clientSecret);
      } catch (error) {
        console.error("Error fetching payment intent:", error);
        alert("Failed to create payment. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchPaymentIntent();
  }, [getTotalCartAmount]);

  return (
    <div className="checkout">
      <h1>Checkout</h1>
      {loading ? (
        <p>Loading...</p>
      ) : (
        <div>
          {clientSecret ? (
            <Elements stripe={stripePromise} options={{ clientSecret }}>
              {/* Passing clientSecret as a prop to CheckoutForm */}
              <CheckoutForm clientSecret={clientSecret} />
            </Elements>
          ) : (
            <p>Failed to load payment details. Please try again later.</p>
          )}
        </div>
      )}
    </div>
  );
};

export default Checkout;
