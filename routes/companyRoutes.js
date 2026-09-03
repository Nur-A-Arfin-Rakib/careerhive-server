const express = require("express");
const { z } = require("zod");
const Company = require("../models/Company");
const User = require("../models/User");

const router = express.Router();

// Zod validation schemas
const createCompanySchema = z.object({
  name: z.string().min(2, "Company name must be at least 2 characters"),
  website: z.string().url("Invalid URL").optional().or(z.literal("")),
  logo: z.string().url("Invalid Logo URL").optional().or(z.literal("")),
  description: z.string().optional(),
  admin: z.string().min(1, "Admin user ID is required") // Should ideally check if valid ObjectId
});

// GET all companies
router.get("/", async (req, res) => {
  try {
    const companies = await Company.find().populate("admin", "name email");
    res.send(companies);
  } catch (error) {
    res.status(500).send({ message: "Server Error", error: error.message });
  }
});

// GET single company
router.get("/:id", async (req, res) => {
  try {
    const company = await Company.findById(req.params.id).populate("admin", "name email");
    if (!company) return res.status(404).send({ message: "Company not found" });
    res.send(company);
  } catch (error) {
    res.status(500).send({ message: "Server Error", error: error.message });
  }
});

// POST create a company
router.post("/", async (req, res) => {
  try {
    // Validate request body using Zod
    const validatedData = createCompanySchema.parse(req.body);

    const company = new Company(validatedData);
    await company.save();

    // Link company to user
    await User.findByIdAndUpdate(validatedData.admin, {
      companyId: company._id,
      role: "employer"
    });

    res.status(201).send({ message: "Company created successfully", company });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).send({ message: "Validation Error", errors: error.errors });
    }
    res.status(500).send({ message: "Server Error", error: error.message });
  }
});

module.exports = router;
