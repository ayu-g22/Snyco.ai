const mongoose = require('mongoose');

const integrationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: [true, 'Integration must belong to a user']
  },
  provider: {
    type: String,
    enum: ['gmail', 'outlook', 'whatsapp'],
    required: [true, 'Integration must have a provider']
  },
  email: {
    type: String,
    required: [true, 'Integration must have an associated email']
  },
  accessToken: {
    type: String,
    required: [true, 'Access token is required']
  },
  refreshToken: String,
  expiresAt: Date,
  lastSync: {
    type: Date,
    default: Date.now
  }
});

// Ensure a user can't have multiple integrations for the same email on the same provider
integrationSchema.index({ userId: 1, provider: 1, email: 1 }, { unique: true });

const Integration = mongoose.model('Integration', integrationSchema);

module.exports = Integration;
