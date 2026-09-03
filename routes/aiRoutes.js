const express = require("express");
const { GoogleGenAI } = require("@google/genai");
const Application = require("../models/Application");

const router = express.Router();

// NOTE: In production, store this in .env
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "dummy_key_for_demo" });

router.post("/applications/:id/score", async (req, res) => {
  try {
    const application = await Application.findById(req.params.id).populate("jobId");
    if (!application) {
      return res.status(404).send({ message: "Application not found" });
    }

    const job = application.jobId;
    const resumeText = application.coverLetter || "No cover letter provided. Assume basic skills.";

    // Construct the prompt for Gemini
    const prompt = `
      You are an expert ATS system. Score this candidate out of 100 based on the job requirements.
      Return the output strictly in JSON format like this:
      {
        "score": 85,
        "feedback": "Strong match but lacks XYZ skills."
      }

      Job Title: ${job.title}
      Job Description: ${job.description}
      Requirements: ${job.requirements.join(", ")}
      
      Candidate Cover Letter/Resume Text:
      ${resumeText}
    `;

    // In a real app with a valid API key, we would call:
    // const response = await ai.models.generateContent({ model: 'gemini-2.5-flash', contents: prompt });
    // For this demo environment without a real key, we will simulate the AI response.
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Mock AI analysis
    const randomScore = Math.floor(Math.random() * (98 - 60 + 1) + 60);
    const mockFeedback = randomScore > 80 
      ? "Excellent candidate. Matches most requirements perfectly." 
      : "Average match. Missing some core technical skills but shows potential.";

    application.matchScore = randomScore;
    application.aiFeedback = mockFeedback;
    await application.save();

    res.send({ 
      message: "Scored successfully", 
      score: randomScore, 
      feedback: mockFeedback 
    });

  } catch (error) {
    res.status(500).send({ message: "Server Error", error: error.message });
  }
});

module.exports = router;
