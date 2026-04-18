const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema({
  userId: { 
    type: String, 
    required: true,
    default: 'user_1' // Default mock user
  },
  subject: { 
    type: String, 
    required: true 
  },
  duration: { 
    type: Number, 
    required: true 
  }, // in minutes
  startTime: { 
    type: Date, 
    required: true 
  },
  focusScore: { 
    type: Number, 
    required: true, 
    min: 1, 
    max: 10 
  },
  distractionCount: {
    type: Number,
    default: 0
  },
  breakDuration: {
    type: Number,
    default: 0
  },
  sessionType: {
    type: String,
    enum: ['deep work', 'revision', 'casual'],
    default: 'deep work'
  },
  createdAt: { 
    type: Date, 
    default: Date.now 
  }
});

module.exports = mongoose.model('Session', sessionSchema);
