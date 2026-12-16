require('dotenv').config();
const mongoose = require('mongoose');
const { connectDB } = require('./config/db');
const { Profile } = require('./models/Profile');
const { Application } = require('./models/Application');

async function runSeed() {
  await connectDB();

  await Promise.all([Profile.deleteMany({}), Application.deleteMany({})]);

  await Profile.create([
    {
      name: 'Internship & Job',
      emailMode: 'personal',
      fullName: 'Dinakar S',
      firstName: 'Dinakar',
      lastName: 'S',
      email: 'dinakarsri111@gmail.com',
      officialEmail: 'dinakar.s@college.edu',
      phone: '+91 98765 43210',
      company: 'Frigga Cloud Labs (Applicant)',
      jobTitle: 'Software Developer Intern',
      github: 'https://github.com/Dina3108',
      linkedin: 'https://linkedin.com/in/dinakar-s',
      city: 'Chennai',
      state: 'Tamil Nadu',
      country: 'India',
      customFields: [
        { pattern: 'CGPA', value: '8.7' },
        { pattern: 'Graduation Year', value: '2026' },
        { pattern: 'Notice Period', value: 'Immediate' },
      ],
    },
    {
      name: 'College / Hackathons',
      emailMode: 'official',
      fullName: 'Dinakar S',
      firstName: 'Dinakar',
      lastName: 'S',
      email: 'dinakarsri111@gmail.com',
      officialEmail: 'dinakar.s@college.edu',
      phone: '+91 98765 43210',
      github: 'https://github.com/Dina3108',
      city: 'Chennai',
      country: 'India',
      customFields: [
        { pattern: 'Department', value: 'Computer Science and Engineering' },
        { pattern: 'T-Shirt Size', value: 'L' },
      ],
    },
  ]);

  await Application.create([
    {
      company: 'Frigga Cloud Labs',
      role: 'Software Developer Intern',
      url: 'https://frigga.cloud/careers',
      profileName: 'Internship & Job',
      status: 'interview',
      notes: 'Completed MERN technical assessment with Code0 workflow.',
    },
    {
      company: 'Acme Systems',
      role: 'Backend Intern',
      url: 'https://acme.example/jobs/backend',
      profileName: 'Internship & Job',
      status: 'applied',
      notes: 'Submitted form via Nirappu profile.',
    },
  ]);

  console.log('Seeded Nirappu sample profiles and applications.');
  await mongoose.disconnect();
}

runSeed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});

