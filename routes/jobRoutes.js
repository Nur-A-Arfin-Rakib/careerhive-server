const express = require("express");
const Job = require("../models/Job");

const router = express.Router();

// GET all jobs
router.get("/", async (req, res) => {
  try {
    const { search, category, type, companyId } = req.query;
    let query = {};

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { company: { $regex: search, $options: "i" } },
        { location: { $regex: search, $options: "i" } },
      ];
    }
    if (category && category !== "All") {
      query.category = category;
    }
    if (type && type !== "All") {
      query.type = type;
    }
    if (companyId) {
      query.companyId = companyId;
    }

    const jobs = await Job.find(query).sort({ createdAt: -1 });
    res.send(jobs);
  } catch (error) {
    res.status(500).send({ message: "Server Error", error: error.message });
  }
});

// GET single job by ID
router.get("/:id", async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).send({ message: "Job not found" });
    res.send(job);
  } catch (error) {
    res.status(500).send({ message: "Server Error", error: error.message });
  }
});

// POST create a new job
router.post("/", async (req, res) => {
  try {
    const job = new Job(req.body);
    await job.save();
    res.status(201).send({ message: "Job created successfully", job });
  } catch (error) {
    res.status(500).send({ message: "Server Error", error: error.message });
  }
});

// DELETE a job
router.delete("/:id", async (req, res) => {
  try {
    const job = await Job.findByIdAndDelete(req.params.id);
    if (!job) return res.status(404).send({ message: "Job not found" });
    res.send({ message: "Job deleted successfully" });
  } catch (error) {
    res.status(500).send({ message: "Server Error", error: error.message });
  }
});

module.exports = router;
