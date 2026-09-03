const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  photoURL: {
    type: String,
    default: "",
  },
  role: {
    type: String,
    enum: ["candidate", "employer", "admin"],
    default: "candidate",
  },
  companyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Company",
  },
}, { timestamps: true });

module.exports = mongoose.model("User", userSchema);
