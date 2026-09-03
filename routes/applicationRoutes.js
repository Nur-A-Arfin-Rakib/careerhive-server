const express = require("express");
const Application = require("../models/Application");

const router = express.Router();

// POST apply to a job
router.post("/", async (req, res) => {
  try {
    const { jobId, applicantEmail } = req.body;

    // Check if already applied
    const existing = await Application.findOne({ jobId, applicantEmail });
    if (existing) {
      return res.status(400).send({ message: "You have already applied to this job" });
    }

    const application = new Application(req.body);
    await application.save();
    res.status(201).send({ message: "Application submitted successfully", application });
  } catch (error) {
    res.status(500).send({ message: "Server Error", error: error.message });
  }
});

// GET applications by user email
router.get("/user/:email", async (req, res) => {
  try {
    const applications = await Application.find({ applicantEmail: req.params.email })
      .populate("jobId")
      .sort({ createdAt: -1 });
    res.send(applications);
  } catch (error) {
    res.status(500).send({ message: "Server Error", error: error.message });
  }
});

// GET applications for a specific job
router.get("/job/:jobId", async (req, res) => {
  try {
    const applications = await Application.find({ jobId: req.params.jobId })
      .sort({ createdAt: -1 });
    res.send(applications);
  } catch (error) {
    res.status(500).send({ message: "Server Error", error: error.message });
  }
});

// PUT update application status
router.put("/:id/status", async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ["Pending", "Reviewed", "Interview", "Accepted", "Rejected"];
    if (!validStatuses.includes(status)) {
      return res.status(400).send({ message: "Invalid status" });
    }

    const application = await Application.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    
    if (!application) return res.status(404).send({ message: "Application not found" });
    res.send({ message: "Status updated successfully", application });
  } catch (error) {
    res.status(500).send({ message: "Server Error", error: error.message });
  }
});

module.exports = router;
