const User = require('../models/User');
const PassportApplication = require('../models/PassportApplication');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Register new user
exports.register = async (req, res) => {
  try {
    const { fullName, email, phone, password } = req.body;
    if (!fullName || !email || !phone || !password) {
      return res.status(400).json({ message: 'Please provide all fields' });
    }
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ message: 'Email already registered' });
    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash(password, salt);
    const user = await User.create({ fullName, email, phone, password: hashed });
    return res.json({ message: 'User registered', userId: user._id });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// Login user
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: 'Invalid credentials' });
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });
    const token = jwt.sign({ id: user._id, isAdmin: false }, process.env.JWT_SECRET || 'secretkey', { expiresIn: '7d' });
    res.json({ token, message: 'Login successful' });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// Apply for passport
exports.applyPassport = async (req, res) => {
  try {
    const userId = req.user.id;
    const { fullName, dob, gender, address, nationality, aadhaarNumber, panNumber, passportType } = req.body;
    // basic validation
    if (!fullName || !dob || !gender || !address) {
      return res.status(400).json({ message: 'Please provide required fields' });
    }
    // generate tracking id
    const trackingId = 'PS' + Date.now().toString(36) + Math.random().toString(36).substring(2,8).toUpperCase();
    const app = await PassportApplication.create({
      userId,
      fullName,
      dob,
      gender,
      address,
      nationality,
      aadhaarNumber,
      panNumber,
      passportType,
      photo: req.file ? req.file.filename : '',
      trackingId
    });
    res.json({ message: 'Application submitted', trackingId: app.trackingId });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get user's applications
exports.getApplications = async (req, res) => {
  try {
    const userId = req.user.id;
    const apps = await PassportApplication.find({ userId }).sort({ appliedAt: -1 });
    res.json(apps);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get application status by tracking id
exports.getStatus = async (req, res) => {
  try {
    const { trackingId } = req.params;
    const app = await PassportApplication.findOne({ trackingId });
    if (!app) return res.status(404).json({ message: 'Application not found' });
    res.json({ trackingId: app.trackingId, status: app.status });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server error' });
  }
};
