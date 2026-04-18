const mongoose = require('mongoose');

const scheduleItemSchema = new mongoose.Schema({
  timeSlot: String,
  subject: String,
  reason: String,
  completed: { type: Boolean, default: false }
});

const scheduleSchema = new mongoose.Schema({
  userId: { type: String, default: 'user_1' },
  items: [scheduleItemSchema],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Schedule', scheduleSchema);
