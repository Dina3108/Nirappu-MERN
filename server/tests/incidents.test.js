const { describe, it, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');
const { createApp } = require('../src/app');
const { Incident } = require('../src/models/Incident');

let mongo;
let app;

before(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  app = createApp();
});

after(async () => {
  await mongoose.disconnect();
  if (mongo) await mongo.stop();
});

beforeEach(async () => {
  await Incident.deleteMany({});
});

describe('OpsLog API', () => {
  it('returns health status', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.ok, true);
  });

  it('creates an incident and seeds initial timeline entry', async () => {
    const res = await request(app).post('/api/incidents').send({
      title: 'Checkout timeouts in eu-west',
      service: 'checkout-api',
      severity: 'sev1',
      owner: 'Dinakar',
      summary: 'Requests timing out after 15s on payment confirmation.',
    });

    assert.equal(res.status, 201);
    assert.equal(res.body.incident.status, 'open');
    assert.equal(res.body.incident.timeline.length, 1);
    assert.equal(res.body.incident.timeline[0].author, 'Dinakar');
  });

  it('rejects invalid payload with 400 validation error', async () => {
    const res = await request(app).post('/api/incidents').send({
      title: 'ab',
      service: 'auth',
      summary: 'short',
    });

    assert.equal(res.status, 400);
    assert.ok(res.body.error);
  });

  it('filters incidents by status, severity, and search', async () => {
    await Incident.create([
      {
        title: 'Redis latency spike',
        service: 'cache-cluster',
        severity: 'sev2',
        status: 'open',
        owner: 'Priya',
        summary: 'P99 read latency jumped above 120ms.',
      },
      {
        title: 'Webhook retry queue backed up',
        service: 'billing-api',
        severity: 'sev3',
        status: 'resolved',
        owner: 'Dinakar',
        summary: 'Queue cleared after scaling worker pods.',
        resolvedAt: new Date(),
      },
    ]);

    const filtered = await request(app).get('/api/incidents?status=open&search=redis');
    assert.equal(filtered.status, 200);
    assert.equal(filtered.body.incidents.length, 1);
    assert.equal(filtered.body.incidents[0].service, 'cache-cluster');
    assert.equal(filtered.body.summary.open, 1);
    assert.equal(filtered.body.summary.resolved, 1);
  });

  it('updates status to resolved and sets resolvedAt', async () => {
    const created = await Incident.create({
      title: 'DNS resolution flapping',
      service: 'edge-proxy',
      severity: 'sev2',
      summary: 'Intermittent NXDOMAIN responses from internal resolver.',
    });

    const res = await request(app)
      .patch(`/api/incidents/${created._id}`)
      .send({ status: 'resolved', rootCause: 'Stale corefile config' });

    assert.equal(res.status, 200);
    assert.equal(res.body.incident.status, 'resolved');
    assert.ok(res.body.incident.resolvedAt);
    assert.equal(res.body.incident.rootCause, 'Stale corefile config');
  });

  it('appends timeline note and optionally transitions status', async () => {
    const created = await Incident.create({
      title: 'Worker OOM kills',
      service: 'pdf-renderer',
      severity: 'sev2',
      summary: 'Containers restarting every 10 minutes on large exports.',
    });

    const res = await request(app)
      .post(`/api/incidents/${created._id}/notes`)
      .send({
        author: 'Dinakar',
        message: 'Bumped memory limit to 2GiB and restarted deployment.',
        status: 'mitigated',
      });

    assert.equal(res.status, 201);
    assert.equal(res.body.incident.status, 'mitigated');
    assert.equal(res.body.incident.timeline.length, 1);
  });

  it('returns 400 on malformed id and 404 on missing incident', async () => {
    const badId = await request(app).get('/api/incidents/not-an-id');
    assert.equal(badId.status, 400);

    const missing = await request(app).get(`/api/incidents/${new mongoose.Types.ObjectId()}`);
    assert.equal(missing.status, 404);
  });

  it('deletes an incident', async () => {
    const created = await Incident.create({
      title: 'Test incident to delete',
      service: 'test-svc',
      severity: 'sev4',
      summary: 'Temporary incident record for deletion check.',
    });

    const res = await request(app).delete(`/api/incidents/${created._id}`);
    assert.equal(res.status, 200);
    assert.equal(res.body.deletedId, String(created._id));
  });
});

