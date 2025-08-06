import React, { useState } from 'react';
import { CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import './form.css';

const CheckoutForm = ({ clientSecret }) => {
  const [error, setError] = useState(null);
  const [processing, setProcessing] = useState(false);
  const stripe = useStripe();
  const elements = useElements();

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!stripe || !elements) {
      // Stripe.js has not yet loaded.
      return;
    }

    setProcessing(true);

    try {
      const { error, paymentIntent } = await stripe.confirmCardPayment(
        clientSecret,
        {
          payment_method: {
            card: elements.getElement(CardElement),
          },
        }
      );

      if (error) {
        setError(error.message);
        setProcessing(false);
      } else if (paymentIntent.status === 'succeeded') {
        alert('Payment Successful!');
        // You can redirect or update the UI here
      }
    } catch (error) {
      setError('An error occurred while processing payment.');
      setProcessing(false);
    }
  };

  return (
    <div className="checkout-container">
      <form onSubmit={handleSubmit} className="checkout-form">
        <h2 className="checkout-title">Checkout</h2>
        
        <div className="card-container">
          <label className="card-label">
            Card Details
            <CardElement className="card-element" />
          </label>
        </div>

        {error && <div className="error-message">{error}</div>}

        <button type="submit" className="pay-button" disabled={processing}>
          {processing ? (
            <span className="loading-spinner">Done</span>
          ) : (
            'Pay Now'
          )}
        </button>
      </form>
    </div>
  );
};

export default CheckoutForm;
