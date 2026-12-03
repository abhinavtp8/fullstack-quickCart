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
              { withCredentials: true },
              {
                razorpay_order_id: response.razorpay_order_id,

                razorpay_payment_id: response.razorpay_payment_id,

                razorpay_signature: response.razorpay_signature,
              },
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
    <div className=" p-5">
      <button
        onClick={handlePayment}
        disabled={loading}
        style={{
          backgroundColor: "#2563eb",
          color: "white",
          padding: "12px 24px",
          border: "none",
          borderRadius: "6px",
          cursor: loading ? "not-allowed" : "pointer",
        }}
      >
        {loading ? "Processing..." : "Pay"}
      </button>

      {message && <p>{message}</p>}
    </div>
  );
}

export default PaymentButton;
