import { useState } from "react";
import axios from "axios";
import API_URL from "../config/api";

function PaymentButton() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handlePayment = async () => {
    setLoading(true);
    setMessage("");

    try {
      if (!window.Razorpay) {
        throw new Error("Razorpay SDK failed to load");
      }

      // Step 1: Create order on backend
      const { data } = await axios.post(
        `${API_URL}/create-order`,
        {},
        { withCredentials: true },
      );

      const { order, key } = data;

      console.log(order);

      // Step 2: Configure Razorpay Checkout
      const options = {
        key: key,
        amount: order.amount,
        currency: order.currency,
        name: "My Store",
        description: "Product Purchase",
        order_id: order.id,

        // Step 3: Verify payment on backend
        handler: async function (response) {
          try {
            const { data } = await axios.post(
              `${API_URL}/verify-payment`,
              {
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              },
              { withCredentials: true },
            );

            if (data.success) {
              setMessage("Payment successful!");
            } else {
              setMessage(data.message);
            }
          } catch (error) {
            setMessage(
              "Unable to confirm payment. Check status before retrying.",
            );
          } finally {
            setLoading(false);
          }
        },

        prefill: {
          name: "Test User",
          email: "test@example.com",
          contact: "9999999999",
        },

        theme: {
          color: "#2563eb",
        },

        modal: {
          ondismiss: function () {
            setLoading(false);
            setMessage("Checkout closed.");
          },
        },
      };

      // Step 4: Open Razorpay Checkout
      const paymentObject = new window.Razorpay(options);

      // Step 5: Handle payment failure
      paymentObject.on("payment.failed", function (response) {
        setMessage(response.error.description || "Payment failed");
        setLoading(false);
      });

      paymentObject.open();
    } catch (error) {
      console.error(error);
      setMessage("Unable to initiate payment.");
      setLoading(false);
    }
  };

  
return (
  <div className="w-full">
    <button
      onClick={handlePayment}
      disabled={loading}
      className="group relative flex w-full items-center justify-center gap-3 overflow-hidden rounded-xl bg-black px-6 py-4 text-sm font-semibold tracking-wide text-white shadow-lg shadow-black/10 transition-all duration-300 hover:-translate-y-0.5 hover:bg-neutral-800 hover:shadow-xl active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
    >
      <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/10 to-transparent transition-transform duration-700 group-hover:translate-x-full" />

      <span className="relative flex items-center gap-2">
        {loading ? (
          <>
            <svg
              className="h-4 w-4 animate-spin"
              viewBox="0 0 24 24"
              fill="none"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
              />
            </svg>
            Processing...
          </>
        ) : (
          <>
            Proceed to Checkout
            <svg
              className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M5 12h14m-7-7 7 7-7 7"
              />
            </svg>
          </>
        )}
      </span>
    </button>

    {message && (
      <p className="mt-3 text-center text-sm text-neutral-600">{message}</p>
    )}
  </div>
);
}

export default PaymentButton;
