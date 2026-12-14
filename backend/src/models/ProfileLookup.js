const mongoose = require('mongoose');

const ProfileLookupSchema = new mongoose.Schema({
  hashedPhone: {
    type: String,
    required: true,
    index: true,
  },
  profileId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Profile',
    required: true,
    index: true,
  },
  allowDiscovery: {
    type: Boolean,
    default: false,
    index: true,
  },
}, {
  timestamps: true,
});

// Compound unique index so multiple profiles can share one phone number while keeping independent lookup entries
ProfileLookupSchema.index({ hashedPhone: 1, profileId: 1 }, { unique: true });

module.exports = mongoose.model('ProfileLookup', ProfileLookupSchema);
