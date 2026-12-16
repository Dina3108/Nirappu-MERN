const { Application, APPLICATION_STATUSES } = require('../models/Application');

async function listApplications(req, res, next) {
  try {
    const { status, search } = req.query;
    const filter = {};

    if (status && status !== 'all') {
      if (!APPLICATION_STATUSES.includes(status)) {
        return res.status(400).json({ error: `Invalid status filter: ${status}` });
      }
      filter.status = status;
    }

    if (search && search.trim()) {
      const pattern = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ company: pattern }, { role: pattern }, { notes: pattern }];
    }

    const [applications, counts] = await Promise.all([
      Application.find(filter).sort({ appliedAt: -1, createdAt: -1 }).lean(),
      Application.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    ]);

    const summary = { saved: 0, applied: 0, interview: 0, offer: 0, rejected: 0, total: 0 };
    for (const row of counts) {
      if (row._id in summary) {
        summary[row._id] = row.count;
        summary.total += row.count;
      }
    }

    res.json({ applications, summary });
  } catch (err) {
    next(err);
  }
}

async function createApplication(req, res, next) {
  try {
    const { company, role, url, profileName, status, notes, appliedAt } = req.body;
    const application = await Application.create({
      company,
      role,
      url,
      profileName,
      status,
      notes,
      appliedAt: appliedAt || undefined,
    });
    res.status(201).json({ application });
  } catch (err) {
    next(err);
  }
}

async function updateApplication(req, res, next) {
  try {
    const application = await Application.findById(req.params.id);
    if (!application) {
      return res.status(404).json({ error: 'Application not found' });
    }

    const allowed = ['company', 'role', 'url', 'profileName', 'status', 'notes'];
    for (const field of allowed) {
      if (req.body[field] !== undefined) {
        application[field] = req.body[field];
      }
    }

    await application.save();
    res.json({ application });
  } catch (err) {
    next(err);
  }
}

async function deleteApplication(req, res, next) {
  try {
    const deleted = await Application.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Application not found' });
    }
    res.json({ deletedId: deleted._id });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listApplications,
  createApplication,
  updateApplication,
  deleteApplication,
};

