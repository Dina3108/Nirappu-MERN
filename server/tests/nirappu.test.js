const { describe, it, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');
const { createApp } = require('../src/app');
const { Profile } = require('../src/models/Profile');
const { Application } = require('../src/models/Application');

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
  await Promise.all([Profile.deleteMany({}), Application.deleteMany({})]);
});

describe('Nirappu API', () => {
  it('creates a profile and runs autofill preview with email routing & consent guard', async () => {
    const created = await request(app).post('/api/profiles').send({
      name: 'Internship',
      emailMode: 'personal',
      fullName: 'Dinakar S',
      email: 'dinakar@gmail.com',
      officialEmail: 'dinakar@college.edu',
      github: 'https://github.com/Dina3108',
      customFields: [{ pattern: 'CGPA', value: '8.7' }],
    });

    assert.equal(created.status, 201);
    const id = created.body.profile._id;

    const preview = await request(app)
      .post(`/api/profiles/${id}/autofill-preview`)
      .send({
        fields: [
          'Full Name',
          'Mail id (official) *',
          'Email Address',
          'Current CGPA',
          'I agree to the Terms and Conditions',
          'Expected Stipend',
        ],
      });

    assert.equal(preview.status, 200);
    assert.equal(preview.body.formType, 'Job / Internship');
    assert.equal(preview.body.matchedCount, 4);

    const byLabel = Object.fromEntries(preview.body.results.map((r) => [r.label, r]));
    assert.equal(byLabel['Full Name'].value, 'Dinakar S');
    assert.equal(byLabel['Mail id (official) *'].value, 'dinakar@college.edu');
    assert.equal(byLabel['Email Address'].value, 'dinakar@gmail.com');
    assert.equal(byLabel['Current CGPA'].value, '8.7');
    assert.equal(byLabel['I agree to the Terms and Conditions'].skippedReason, 'consent-guard');
    assert.equal(byLabel['Expected Stipend'].matched, false);
  });

  it('learns new custom fields into an existing profile', async () => {
    const profile = await Profile.create({ name: 'Work', fullName: 'Dinakar S' });

    const learn = await request(app)
      .post(`/api/profiles/${profile._id}/learn`)
      .send({
        entries: [
          { pattern: 'Notice Period', value: 'Immediate' },
          { pattern: 'Graduation Year', value: '2026' },
        ],
      });

    assert.equal(learn.status, 200);
    assert.equal(learn.body.added, 2);
    assert.equal(learn.body.profile.customFields.length, 2);
  });

  it('validates profile creation and malformed IDs', async () => {
    const badCreate = await request(app).post('/api/profiles').send({ name: 'A' });
    assert.equal(badCreate.status, 400);

    const badId = await request(app).patch('/api/profiles/not-valid').send({ name: 'Test' });
    assert.equal(badId.status, 400);
  });

  it('creates, filters, updates, and deletes tracked applications', async () => {
    const created = await request(app).post('/api/applications').send({
      company: 'Frigga Cloud Labs',
      role: 'Software Developer Intern',
      status: 'applied',
      profileName: 'Internship',
    });
    assert.equal(created.status, 201);
    const id = created.body.application._id;

    const list = await request(app).get('/api/applications?status=applied&search=frigga');
    assert.equal(list.status, 200);
    assert.equal(list.body.applications.length, 1);
    assert.equal(list.body.summary.applied, 1);

    const updated = await request(app)
      .patch(`/api/applications/${id}`)
      .send({ status: 'interview' });
    assert.equal(updated.status, 200);
    assert.equal(updated.body.application.status, 'interview');

    const deleted = await request(app).delete(`/api/applications/${id}`);
    assert.equal(deleted.status, 200);
  });
});

