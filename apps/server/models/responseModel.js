// Stealth/apps/server/models/responseModel.js
const mongoose = require('mongoose');

const responseSchema = new mongoose.Schema({
  emailId: {
    type: String,
    required: [true, 'Email ID is required'],
    unique: true // Ensures only one active draft per email
  },
  userId: {
    type: String,
    required: [true, 'User ID is required']
  },
  originalSubject: {
    type: String,
    required: [true, 'Original subject is required']
  },
  originalSender: String,
  generatedReply: {
    type: String,
    required: [true, 'Reply content is required']
  },
  status: {
    type: String,
    enum: ['draft', 'edited', 'sent'],
    default: 'draft'
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  }
});

const Response = mongoose.model('Response', responseSchema);
module.exports = Response;