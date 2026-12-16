const mongoose = require('mongoose');

const customFieldSchema = new mongoose.Schema(
  {
    pattern: {
      type: String,
      required: [true, 'Field label/pattern is required'],
      trim: true,
      maxlength: [100, 'Pattern cannot exceed 100 characters'],
    },
    value: {
      type: String,
      default: '',
      trim: true,
      maxlength: [500, 'Value cannot exceed 500 characters'],
    },
  },
  { _id: true }
);

const profileSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Profile name is required'],
      trim: true,
      minlength: [2, 'Profile name must be at least 2 characters'],
      maxlength: [60, 'Profile name cannot exceed 60 characters'],
    },
    emailMode: {
      type: String,
      enum: {
        values: ['personal', 'official'],
        message: 'emailMode must be personal or official',
      },
      default: 'personal',
    },
    fullName: { type: String, trim: true, default: '' },
    firstName: { type: String, trim: true, default: '' },
    lastName: { type: String, trim: true, default: '' },
    email: { type: String, trim: true, default: '' },
    officialEmail: { type: String, trim: true, default: '' },
    phone: { type: String, trim: true, default: '' },
    company: { type: String, trim: true, default: '' },
    jobTitle: { type: String, trim: true, default: '' },
    website: { type: String, trim: true, default: '' },
    linkedin: { type: String, trim: true, default: '' },
    github: { type: String, trim: true, default: '' },
    address: { type: String, trim: true, default: '' },
    city: { type: String, trim: true, default: '' },
    state: { type: String, trim: true, default: '' },
    zip: { type: String, trim: true, default: '' },
    country: { type: String, trim: true, default: '' },
    customFields: [customFieldSchema],
  },
  { timestamps: true }
);

const Profile = mongoose.model('Profile', profileSchema);

module.exports = { Profile };

