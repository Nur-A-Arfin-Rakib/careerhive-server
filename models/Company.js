const mongoose = require("mongoose");

const companySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  website: {
    type: String,
    default: "",
  },
  logo: {
    type: String,
    default: "",
  },
  description: {
    type: String,
    default: "",
  },
  admin: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  subscriptionPlan: {
    type: String,
    enum: ["Free", "Pro", "Enterprise"],
    default: "Free"
  },
  credits: {
    type: Number,
    default: 0 // Pay per post credits
  }
}, { timestamps: true });

module.exports = mongoose.model("Company", companySchema);
