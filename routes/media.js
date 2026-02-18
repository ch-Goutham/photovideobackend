const express = require('express');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const cloudinary = require('cloudinary').v2;
const Media = require('../models/Media');

const router = express.Router();

// Cloudinary config
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// Ensure temp_uploads exists
const tempDir = path.join(__dirname, '../temp_uploads');
if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir);

// Multer setup
const storage = multer.diskStorage({
  destination: tempDir,
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage });

// Upload route
router.post('/upload', upload.single('media'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: "No file uploaded" });

    console.log("Uploading file:", req.file.originalname, req.file.mimetype, req.file.path);

    const result = await cloudinary.uploader.upload(req.file.path, {
      resource_type: "auto",
      folder: "photo-video-app" // uploaded files go here
    });

    const media = new Media({
      filename: req.file.originalname,
      path: result.secure_url,
      mimetype: req.file.mimetype
    });
    await media.save();

    fs.unlinkSync(req.file.path); // remove temp file

    res.json({ success: true, media });
  } catch (err) {
    console.error("Upload Error:", err.stack || err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// Get all media
router.get('/', async (req, res) => {
  try {
    const media = await Media.find().sort({ uploadedAt: -1 });
    res.json(media);
  } catch (err) {
    console.error("Get media error:", err.stack || err);
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
