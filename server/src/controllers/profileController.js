const { Profile } = require('../models/Profile');
const { matchFormFields } = require('../utils/matcher');

const PROFILE_FIELDS = [
  'name',
  'emailMode',
  'fullName',
  'firstName',
  'lastName',
  'email',
  'officialEmail',
  'phone',
  'company',
  'jobTitle',
  'website',
  'linkedin',
  'github',
  'address',
  'city',
  'state',
  'zip',
  'country',
  'customFields',
];

async function listProfiles(req, res, next) {
  try {
    const profiles = await Profile.find().sort({ createdAt: 1 }).lean();
    res.json({ profiles });
  } catch (err) {
    next(err);
  }
}

async function createProfile(req, res, next) {
  try {
    const payload = {};
    for (const key of PROFILE_FIELDS) {
      if (req.body[key] !== undefined) payload[key] = req.body[key];
    }
    const profile = await Profile.create(payload);
    res.status(201).json({ profile });
  } catch (err) {
    next(err);
  }
}

async function updateProfile(req, res, next) {
  try {
    const profile = await Profile.findById(req.params.id);
    if (!profile) {
      return res.status(404).json({ error: 'Profile not found' });
    }

    for (const key of PROFILE_FIELDS) {
      if (req.body[key] !== undefined) {
        profile[key] = req.body[key];
      }
    }

    await profile.save();
    res.json({ profile });
  } catch (err) {
    next(err);
  }
}

async function deleteProfile(req, res, next) {
  try {
    const deleted = await Profile.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Profile not found' });
    }
    res.json({ deletedId: deleted._id });
  } catch (err) {
    next(err);
  }
}

async function previewAutofill(req, res, next) {
  try {
    const { fields } = req.body;
    if (!Array.isArray(fields) || fields.length === 0) {
      return res.status(400).json({ error: 'fields array is required' });
    }

    const profile = await Profile.findById(req.params.id).lean();
    if (!profile) {
      return res.status(404).json({ error: 'Profile not found' });
    }

    const preview = matchFormFields(fields, profile);
    res.json({ profileName: profile.name, ...preview });
  } catch (err) {
    next(err);
  }
}

async function learnFields(req, res, next) {
  try {
    const { entries } = req.body;
    if (!Array.isArray(entries) || entries.length === 0) {
      return res.status(400).json({ error: 'entries array is required' });
    }

    const profile = await Profile.findById(req.params.id);
    if (!profile) {
      return res.status(404).json({ error: 'Profile not found' });
    }

    let added = 0;
    let updated = 0;

    for (const entry of entries) {
      const pattern = (entry.pattern || '').trim();
      const value = (entry.value || '').trim();
      if (!pattern || !value) continue;

      const existing = profile.customFields.find(
        (item) => item.pattern.toLowerCase() === pattern.toLowerCase()
      );
      if (existing) {
        existing.value = value;
        updated += 1;
      } else {
        profile.customFields.push({ pattern, value });
        added += 1;
      }
    }

    await profile.save();
    res.json({ profile, added, updated });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listProfiles,
  createProfile,
  updateProfile,
  deleteProfile,
  previewAutofill,
  learnFields,
};

