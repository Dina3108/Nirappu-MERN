const { Incident, SEVERITIES, STATUSES } = require('../models/Incident');

async function listIncidents(req, res, next) {
  try {
    const { status, severity, search } = req.query;
    const filter = {};

    if (status && status !== 'all') {
      if (!STATUSES.includes(status)) {
        return res.status(400).json({ error: `Invalid status filter: ${status}` });
      }
      filter.status = status;
    }

    if (severity && severity !== 'all') {
      if (!SEVERITIES.includes(severity)) {
        return res.status(400).json({ error: `Invalid severity filter: ${severity}` });
      }
      filter.severity = severity;
    }

    if (search && search.trim()) {
      const pattern = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ title: pattern }, { service: pattern }, { owner: pattern }];
    }

    const [incidents, counts] = await Promise.all([
      Incident.find(filter).sort({ createdAt: -1 }).lean(),
      Incident.aggregate([
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
          },
        },
      ]),
    ]);

    const summary = { open: 0, investigating: 0, mitigated: 0, resolved: 0, total: 0 };
    for (const row of counts) {
      if (row._id in summary) {
        summary[row._id] = row.count;
        summary.total += row.count;
      }
    }

    res.json({ incidents, summary });
  } catch (err) {
    next(err);
  }
}

async function getIncident(req, res, next) {
  try {
    const incident = await Incident.findById(req.params.id).lean();
    if (!incident) {
      return res.status(404).json({ error: 'Incident not found' });
    }
    res.json({ incident });
  } catch (err) {
    next(err);
  }
}

async function createIncident(req, res, next) {
  try {
    const { title, service, severity, owner, summary } = req.body;

    const initialNote = {
      author: owner && owner.trim() ? owner.trim() : 'System',
      message: 'Incident logged',
      statusChange: 'open',
    };

    const incident = await Incident.create({
      title,
      service,
      severity,
      owner: owner && owner.trim() ? owner.trim() : 'Unassigned',
      summary,
      timeline: [initialNote],
    });

    res.status(201).json({ incident });
  } catch (err) {
    next(err);
  }
}

async function updateIncident(req, res, next) {
  try {
    const incident = await Incident.findById(req.params.id);
    if (!incident) {
      return res.status(404).json({ error: 'Incident not found' });
    }

    const allowed = ['title', 'service', 'severity', 'status', 'owner', 'summary', 'rootCause'];
    const prevStatus = incident.status;

    for (const field of allowed) {
      if (req.body[field] !== undefined) {
        incident[field] = req.body[field];
      }
    }

    if (incident.status !== prevStatus) {
      if (incident.status === 'resolved') {
        incident.resolvedAt = new Date();
      } else if (prevStatus === 'resolved') {
        incident.resolvedAt = null;
      }

      const actor = req.body.updatedBy && req.body.updatedBy.trim() ? req.body.updatedBy.trim() : incident.owner;
      incident.timeline.push({
        author: actor || 'Unassigned',
        message: `Status changed from ${prevStatus} to ${incident.status}`,
        statusChange: incident.status,
      });
    }

    await incident.save();
    res.json({ incident });
  } catch (err) {
    next(err);
  }
}

async function addTimelineNote(req, res, next) {
  try {
    const { author, message, status } = req.body;
    const incident = await Incident.findById(req.params.id);
    if (!incident) {
      return res.status(404).json({ error: 'Incident not found' });
    }

    if (!message || !message.trim()) {
      return res.status(400).json({ error: 'Update message is required' });
    }

    let statusChange = null;
    if (status && status !== incident.status) {
      if (!STATUSES.includes(status)) {
        return res.status(400).json({ error: `Invalid status: ${status}` });
      }
      incident.status = status;
      statusChange = status;
      if (status === 'resolved') {
        incident.resolvedAt = new Date();
      } else {
        incident.resolvedAt = null;
      }
    }

    incident.timeline.push({
      author: author && author.trim() ? author.trim() : 'On-call',
      message: message.trim(),
      statusChange,
    });

    await incident.save();
    res.status(201).json({ incident });
  } catch (err) {
    next(err);
  }
}

async function deleteIncident(req, res, next) {
  try {
    const deleted = await Incident.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Incident not found' });
    }
    res.json({ deletedId: deleted._id });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listIncidents,
  getIncident,
  createIncident,
  updateIncident,
  addTimelineNote,
  deleteIncident,
};

