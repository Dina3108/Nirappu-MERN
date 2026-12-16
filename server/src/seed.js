require('dotenv').config();
const mongoose = require('mongoose');
const { connectDB } = require('./config/db');
const { Incident } = require('./models/Incident');

const sampleIncidents = [
  {
    title: 'Elevated 502 errors on checkout webhook',
    service: 'billing-api',
    severity: 'sev1',
    status: 'investigating',
    owner: 'Dinakar',
    summary: 'Stripe webhook handler timing out after recent worker pool resize.',
    timeline: [
      { author: 'Dinakar', message: 'Incident logged from alert #409', statusChange: 'open' },
      { author: 'Dinakar', message: 'Reverted worker concurrency from 32 to 16, checking error rate', statusChange: 'investigating' },
    ],
  },
  {
    title: 'Redis connection spike in session store',
    service: 'auth-gateway',
    severity: 'sev2',
    status: 'mitigated',
    owner: 'Priya',
    summary: 'Keepalive connections not being reused during token refresh bursts.',
    rootCause: 'Missing connection pooling flag in auth-gateway v2.4.1',
    timeline: [
      { author: 'Priya', message: 'Incident logged', statusChange: 'open' },
      { author: 'Priya', message: 'Enabled pool reuse and flushed idle sockets', statusChange: 'mitigated' },
    ],
  },
  {
    title: 'Delayed email digests for daily reports',
    service: 'notification-worker',
    severity: 'sev3',
    status: 'open',
    owner: 'Unassigned',
    summary: 'Morning cron queue backed up by ~25 minutes due to large CSV attachments.',
    timeline: [{ author: 'System', message: 'Incident logged', statusChange: 'open' }],
  },
  {
    title: 'Stale cache headers on static asset CDN',
    service: 'edge-proxy',
    severity: 'sev4',
    status: 'resolved',
    owner: 'Dinakar',
    summary: 'Old bundle hash served for 10 minutes after release deploy.',
    rootCause: 'Purge step skipped in deploy script when tag matched hotfix pattern.',
    resolvedAt: new Date(Date.now() - 1000 * 60 * 60 * 6),
    timeline: [
      { author: 'Dinakar', message: 'Incident logged', statusChange: 'open' },
      { author: 'Dinakar', message: 'Triggered manual cache purge and patched deploy script', statusChange: 'resolved' },
    ],
  },
];

async function runSeed() {
  await connectDB();
  await Incident.deleteMany({});
  await Incident.insertMany(sampleIncidents);
  console.log(`Seeded ${sampleIncidents.length} incidents.`);
  await mongoose.disconnect();
}

runSeed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});

