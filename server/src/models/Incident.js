const mongoose = require('mongoose');

const SEVERITIES = ['sev1', 'sev2', 'sev3', 'sev4'];
const STATUSES = ['open', 'investigating', 'mitigated', 'resolved'];

const timelineEntrySchema = new mongoose.Schema(
  {
    author: {
      type: String,
      required: [true, 'Author name is required'],
      trim: true,
      maxlength: [60, 'Author name cannot exceed 60 characters'],
    },
    message: {
      type: String,
      required: [true, 'Update message is required'],
      trim: true,
      maxlength: [600, 'Update message cannot exceed 600 characters'],
    },
    statusChange: {
      type: String,
      enum: [...STATUSES, null],
      default: null,
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

const incidentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Incident title is required'],
      trim: true,
      minlength: [4, 'Title must be at least 4 characters'],
      maxlength: [140, 'Title cannot exceed 140 characters'],
    },
    service: {
      type: String,
      required: [true, 'Affected service is required'],
      trim: true,
      maxlength: [80, 'Service name cannot exceed 80 characters'],
    },
    severity: {
      type: String,
      enum: {
        values: SEVERITIES,
        message: 'Severity must be one of: sev1, sev2, sev3, sev4',
      },
      default: 'sev3',
    },
    status: {
      type: String,
      enum: {
        values: STATUSES,
        message: 'Status must be one of: open, investigating, mitigated, resolved',
      },
      default: 'open',
    },
    owner: {
      type: String,
      trim: true,
      default: 'Unassigned',
      maxlength: [60, 'Owner name cannot exceed 60 characters'],
    },
    summary: {
      type: String,
      required: [true, 'Summary is required'],
      trim: true,
      minlength: [10, 'Summary must be at least 10 characters'],
      maxlength: [2000, 'Summary cannot exceed 2000 characters'],
    },
    rootCause: {
      type: String,
      trim: true,
      default: '',
      maxlength: [2000, 'Root cause cannot exceed 2000 characters'],
    },
    timeline: [timelineEntrySchema],
    resolvedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

incidentSchema.index({ status: 1, severity: 1, createdAt: -1 });

const Incident = mongoose.model('Incident', incidentSchema);

module.exports = { Incident, SEVERITIES, STATUSES };

