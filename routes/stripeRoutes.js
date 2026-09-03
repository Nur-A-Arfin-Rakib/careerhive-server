const express = require("express");
const Stripe = require("stripe");
const Company = require("../models/Company");
const router = express.Router();

// NOTE: In production, STRIPE_SECRET_KEY should be in .env
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "sk_test_fake_key_for_demo");

router.post("/create-checkout-session", async (req, res) => {
  try {
    const { companyId, plan } = req.body;
    
    // Determine price based on plan
    let unitAmount = 0;
    if (plan === "PayPerPost") unitAmount = 1500; // $15.00
    else if (plan === "Pro") unitAmount = 4900; // $49.00
    
    if (unitAmount === 0) return res.status(400).send({ message: "Invalid plan" });

    // Mock checkout for demo environment
    if (!process.env.STRIPE_SECRET_KEY) {
      // Simulate Stripe's redirect to our success URL
      return res.send({ 
        id: "mock_session_123", 
        url: `http://localhost:5173/dashboard?payment=success&mock=true` 
      });
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: `CareerHive ${plan} Plan`,
            },
            unit_amount: unitAmount,
          },
          quantity: 1,
        },
      ],
      mode: "payment", // or 'subscription'
      success_url: `http://localhost:5173/dashboard?payment=success`,
      cancel_url: `http://localhost:5173/dashboard/pricing?payment=cancelled`,
      metadata: {
        companyId,
        plan
      }
    });

    res.send({ id: session.id, url: session.url });
  } catch (error) {
    res.status(500).send({ message: "Server Error", error: error.message });
  }
});

// Webhook to verify payment (requires raw body, usually set up in index.js)
// For simplicity in this demo, we'll just mock a success endpoint
router.post("/webhook-mock", async (req, res) => {
  const { companyId, plan } = req.body;
  try {
    const update = plan === "PayPerPost" 
      ? { $inc: { credits: 1 } }
      : { subscriptionPlan: plan };
      
    await Company.findByIdAndUpdate(companyId, update);
    res.send({ message: "Payment successful (mock)" });
  } catch(error) {
    res.status(500).send({ message: "Server Error" });
  }
});

module.exports = router;
