const mongoose = require('mongoose');

const passportAppSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  fullName: { type: String, required: true },
  dob: { type: String, required: true },
  gender: { type: String, required: true },
  address: { type: String, required: true },
  nationality: { type: String, required: true },
  aadhaarNumber: { type: String },
  panNumber: { type: String },
  passportType: { type: String },
  photo: { type: String },
  status: { type: String, enum: ['Pending','Approved','Rejected'], default: 'Pending' },
  trackingId: { type: String, unique: true },
  appliedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('PassportApplication', passportAppSchema);
