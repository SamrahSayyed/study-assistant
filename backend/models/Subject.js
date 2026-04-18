const mongoose = require('mongoose');

const subjectSchema = new mongoose.Schema({
  userId: { 
    type: String, 
    required: true,
    default: 'user_1' 
  },
  name: { 
    type: String, 
    required: true,
    unique: true 
  },
  createdAt: { 
    type: Date, 
    default: Date.now 
  }
});

module.exports = mongoose.model('Subject', subjectSchema);
