const mongoose = require("mongoose");

const jobSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  company: {
    type: String,
    required: true,
  },
  companyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Company",
  },
  location: {
    type: String,
    required: true,
  },
  type: {
    type: String,
    enum: ["Full-time", "Part-time", "Remote", "Internship", "Contract"],
    default: "Full-time",
  },
  salary: {
    min: { type: Number, default: 0 },
    max: { type: Number, default: 0 },
  },
  description: {
    type: String,
    required: true,
  },
  requirements: {
    type: [String],
    default: [],
  },
  category: {
    type: String,
    default: "General",
  },
  postedBy: {
    type: String,
    required: true,
  },
  deadline: {
    type: Date,
  },
}, { timestamps: true });

module.exports = mongoose.model("Job", jobSchema);
