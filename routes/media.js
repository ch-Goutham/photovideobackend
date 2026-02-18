const express = require('express');
const multer = require('multer');
const Media = require('../models/Media');
const router = express.Router();

// Storage configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});

const upload = multer({ storage });

// Upload endpoint
router.post('/upload', upload.single('media'), async (req, res) => {
  try {
    const media = new Media({
      filename: req.file.originalname,
      path: req.file.filename,
      mimetype: req.file.mimetype
    });
    await media.save();
    res.json({ success: true, media });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Get all media
router.get('/', async (req, res) => {
  try {
    const media = await Media.find();
    res.json(media);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
