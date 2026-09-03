const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema({
  jobId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Job",
    required: true,
  },
  applicantEmail: {
    type: String,
    required: true,
  },
  applicantName: {
    type: String,
    required: true,
  },
  coverLetter: {
    type: String,
    default: "",
  },
  resumeLink: {
    type: String,
    default: "",
  },
  status: {
    type: String,
    enum: ["Pending", "Reviewed", "Interview", "Accepted", "Rejected"],
    default: "Pending",
  },
  matchScore: {
    type: Number,
    default: null,
  },
  aiFeedback: {
    type: String,
    default: "",
  }
}, { timestamps: true });

module.exports = mongoose.model("Application", applicationSchema);
