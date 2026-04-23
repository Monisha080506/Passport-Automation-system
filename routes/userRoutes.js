const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const multer = require('multer');
const path = require('path');

// simple multer setup for photo uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, '..', 'public', 'uploads'));
  },
  filename: function (req, file, cb) {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, unique + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

router.post('/register', userController.register);
router.post('/login', userController.login);
router.post('/apply', protect, upload.single('photo'), userController.applyPassport);
router.get('/applications', protect, userController.getApplications);
router.get('/status/:trackingId', userController.getStatus);

module.exports = router;
