const mongoose = require('mongoose');

const APPLICATION_STATUSES = ['saved', 'applied', 'interview', 'offer', 'rejected'];

const applicationSchema = new mongoose.Schema(
  {
    company: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      maxlength: [100, 'Company name cannot exceed 100 characters'],
    },
    role: {
      type: String,
      required: [true, 'Role is required'],
      trim: true,
      maxlength: [120, 'Role cannot exceed 120 characters'],
    },
    url: {
      type: String,
      trim: true,
      default: '',
      maxlength: [500, 'URL cannot exceed 500 characters'],
    },
    profileName: {
      type: String,
      trim: true,
      default: 'Default',
    },
    status: {
      type: String,
      enum: {
        values: APPLICATION_STATUSES,
        message: 'Status must be one of: saved, applied, interview, offer, rejected',
      },
      default: 'applied',
    },
    notes: {
      type: String,
      trim: true,
      default: '',
      maxlength: [1000, 'Notes cannot exceed 1000 characters'],
    },
    appliedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

applicationSchema.index({ status: 1, createdAt: -1 });

const Application = mongoose.model('Application', applicationSchema);

module.exports = { Application, APPLICATION_STATUSES };

