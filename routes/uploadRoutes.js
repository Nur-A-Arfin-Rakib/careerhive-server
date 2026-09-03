const express = require("express");
const multer = require("multer");
const cloudinary = require("../utils/cloudinary");
const streamifier = require("streamifier");

const router = express.Router();

// Memory storage for multer (buffer)
const storage = multer.memoryStorage();
const upload = multer({ 
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
});

router.post("/", upload.single("file"), (req, res) => {
  if (!req.file) {
    return res.status(400).send({ message: "No file uploaded" });
  }

  // Determine folder based on file type
  const folder = req.file.mimetype.includes("image") ? "careerhive/images" : "careerhive/resumes";

  const uploadStream = cloudinary.uploader.upload_stream(
    { folder, resource_type: "auto" },
    (error, result) => {
      if (error) {
        return res.status(500).send({ message: "Upload failed", error: error.message });
      }
      res.send({ 
        message: "File uploaded successfully", 
        url: result.secure_url 
      });
    }
  );

  streamifier.createReadStream(req.file.buffer).pipe(uploadStream);
});

module.exports = router;
