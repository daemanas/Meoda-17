document.addEventListener("DOMContentLoaded", function () {
  const form = document.getElementById("add-money-form");
  const paymentStatus = document.getElementById("payment-status");

  form.addEventListener("submit", async function (e) {
    e.preventDefault();
    const amount = parseInt(document.getElementById("amount").value);

    if (amount < 30) {
      paymentStatus.innerText = "⚠ Minimum amount must be ₹30";
      paymentStatus.style.color = "red";
      return;
    }

    try {
      // Step 1: Create order on backend
      const response = await fetch("http://localhost:5000/api/payment/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount }),
      });

      const order = await response.json();

      if (!order.id) throw new Error("Order creation failed");

      // Step 2: Open Razorpay Checkout
      const options = {
        key: "RAZORPAY_KEY", // 👉 Replace with actual Razorpay Key
        amount: order.amount,
        currency: "INR",
        name: "MEODA-17",
        description: "Wallet Recharge",
        order_id: order.id,
        handler: async function (response) {
          // Step 3: Verify payment on backend
          const verifyRes = await fetch("http://localhost:5000/api/payment/verify-payment", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(response),
          });

          const result = await verifyRes.json();

          if (result.success) {
            paymentStatus.innerText = "✅ Payment Successful!";
            paymentStatus.style.color = "green";
          } else {
            paymentStatus.innerText = "❌ Payment Failed!";
            paymentStatus.style.color = "red";
          }
        },
        theme: {
          color: "#3399cc",
        },
      };

      const razorpay = new Razorpay(options);
      razorpay.open();
    } catch (error) {
      console.error("Payment error:", error);
      paymentStatus.innerText = "❌ Something went wrong. Please try again.";
      paymentStatus.style.color = "red";
    }
  });
});