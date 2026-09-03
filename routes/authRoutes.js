const express = require("express");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const router = express.Router();

// Generate JWT token for a user
router.post("/jwt", (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).send({ message: "Email is required" });
  }
  const token = jwt.sign({ email }, process.env.JWT_SECRET || "secret", { expiresIn: "1h" });
  res.send({ token });
});

// Save or Update User in DB
router.post("/users", async (req, res) => {
  try {
    const { name, email, photoURL, role } = req.body;
    
    // Check if user already exists
    let user = await User.findOne({ email });
    
    if (user) {
      // User exists, maybe update photo or name if needed, but for now just return
      return res.send({ message: "User already exists", user });
    }
    
    // Create new user
    user = new User({
      name: name || email.split('@')[0], // Fallback to email prefix if no name
      email,
      photoURL: photoURL || "",
      role: role || "candidate"
    });
    
    await user.save();
    res.status(201).send({ message: "User created successfully", user });
  } catch (error) {
    res.status(500).send({ message: "Server Error", error: error.message });
  }
});

// Get user profile by email
router.get("/users/:email", async (req, res) => {
  try {
    const user = await User.findOne({ email: req.params.email }).populate("companyId");
    if (!user) return res.status(404).send({ message: "User not found" });
    res.send(user);
  } catch (error) {
    res.status(500).send({ message: "Server Error", error: error.message });
  }
});

module.exports = router;
