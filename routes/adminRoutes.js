const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { protect, protectAdmin } = require('../middleware/authMiddleware');

router.post('/login', adminController.login);
router.get('/applications', protect, protectAdmin, adminController.getAllApplications);
router.put('/applications/:id/status', protect, protectAdmin, adminController.updateStatus);
router.get('/users', protect, protectAdmin, adminController.getUsers);

module.exports = router;
